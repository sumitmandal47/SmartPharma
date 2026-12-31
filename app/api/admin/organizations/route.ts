import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiPermission } from "@/lib/auth/guards";
import {
  createAuthUserWithRole,
  deleteAuthUserRecord,
  findAuthUserByEmail,
} from "@/lib/auth/user-store";
import { createOrganizationSchema } from "@/lib/validations/organization";
import { buildSlug } from "@/lib/security/tokens";
import { issueInvitation } from "@/lib/invitations";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { Organization } from "@/models/Organization";
import { Branch } from "@/models/Branch";
import { Subscription } from "@/models/Subscription";
import { Invitation } from "@/models/Invitation";

const PLAN_DEFAULTS = {
  TRIAL: { maxBranches: 2, maxUsers: 10, days: 14, status: "TRIALING" as const },
  STARTER: { maxBranches: 2, maxUsers: 15, days: 30, status: "ACTIVE" as const },
  GROWTH: { maxBranches: 10, maxUsers: 50, days: 30, status: "ACTIVE" as const },
  ENTERPRISE: { maxBranches: 100, maxUsers: 500, days: 365, status: "ACTIVE" as const },
};

export async function GET(request: Request) {
  try {
    await requireApiPermission(request, "organizations:read");
    await connectToDatabase();

    const organizations = await Organization.find()
      .sort({ createdAt: -1 })
      .lean();

    const orgIds = organizations.map((o) => o._id);

    const [branches, subscriptions, pendingInvites] = await Promise.all([
      Branch.find({ organizationId: { $in: orgIds } }).lean(),
      Subscription.find({ organizationId: { $in: orgIds } }).lean(),
      Invitation.find({
        organizationId: { $in: orgIds },
        type: "ORG_ADMIN_INVITE",
        status: "PENDING",
      })
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    const branchMap = new Map<string, typeof branches>();
    for (const b of branches) {
      const key = String(b.organizationId);
      const list = branchMap.get(key) ?? [];
      list.push(b);
      branchMap.set(key, list);
    }

    const subMap = new Map(
      subscriptions.map((s) => [String(s.organizationId), s])
    );
    const inviteMap = new Map<string, (typeof pendingInvites)[number]>();
    for (const inv of pendingInvites) {
      const key = String(inv.organizationId);
      if (!inviteMap.has(key)) inviteMap.set(key, inv);
    }

    return Response.json({
      organizations: organizations.map((org) => {
        const key = String(org._id);
        const orgBranches = branchMap.get(key) ?? [];
        const sub = subMap.get(key);
        const inv = inviteMap.get(key);
        return {
          id: key,
          companyName: org.companyName,
          slug: org.slug,
          businessEmail: org.businessEmail,
          phone: org.phone,
          gstNumber: org.gstNumber ?? null,
          address: org.address,
          owner: org.owner,
          status: org.status,
          branchCount: orgBranches.length,
          branches: orgBranches.map((b) => ({
            id: String(b._id),
            name: b.name,
            code: b.code,
            city: b.address.city,
            state: b.address.state,
            isMainBranch: b.isMainBranch,
            status: b.status,
          })),
          subscription: sub
            ? {
                id: String(sub._id),
                plan: sub.plan,
                status: sub.status,
                billingCycle: sub.billingCycle,
                maxBranches: sub.maxBranches,
                maxUsers: sub.maxUsers,
              }
            : null,
          pendingInvitation: inv
            ? {
                id: String(inv._id),
                email: inv.email,
                expiresAt: inv.expiresAt,
              }
            : null,
          createdByEmail: org.createdByEmail,
          createdAt: org.createdAt,
        };
      }),
    });
  } catch (error) {
    return handleGuardError(error);
  }
}

export async function POST(request: Request) {
  let createdOrgId: mongoose.Types.ObjectId | null = null;
  let createdBranchId: mongoose.Types.ObjectId | null = null;
  let createdSubscriptionId: mongoose.Types.ObjectId | null = null;
  let createdOwnerUserId: string | null = null;

  try {
    const session = await requireApiPermission(request, "organizations:create");
    const ip = getClientIp(request);
    const rl = checkRateLimit(`org:create:${session.user.id}:${ip}`, 15, 60_000);
    if (!rl.allowed) return rateLimitResponse(rl.resetAt);

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = createOrganizationSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        {
          error: "Validation failed.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const data = parsed.data;

    // Prevent duplicate owner accounts
    const existingOwner = await findAuthUserByEmail(data.owner.email);
    if (existingOwner) {
      return Response.json(
        {
          error:
            "A user account with the owner email address already exists.",
        },
        { status: 409 }
      );
    }

    // Prevent duplicate GST numbers if provided
    const gstNormalized = data.gstNumber ? data.gstNumber.trim().toUpperCase() : "";
    if (gstNormalized) {
      const existingGst = await Organization.findOne({ gstNumber: gstNormalized }).lean();
      if (existingGst) {
        return Response.json(
          { error: "An organization with this GST number is already registered." },
          { status: 409 }
        );
      }
    }

    // Generate unique organization slug
    const baseSlug = buildSlug(data.companyName) || "pharmacy";
    let slug = baseSlug;
    let suffix = 1;
    while (await Organization.exists({ slug })) {
      suffix += 1;
      slug = `${baseSlug}-${suffix}`;
    }

    // 1. Create Organization
    const org = await Organization.create({
      companyName: data.companyName,
      slug,
      businessEmail: data.businessEmail,
      phone: data.phone,
      address: data.address,
      ...(gstNormalized ? { gstNumber: gstNormalized } : {}),
      owner: {
        fullName: data.owner.fullName,
        email: data.owner.email,
        phone: data.owner.phone,
      },
      status: "PENDING_SETUP",
      createdByUserId: session.user.id,
      createdByEmail: session.user.email,
    });
    createdOrgId = org._id;

    // 2. Create First Branch
    const branch = await Branch.create({
      organizationId: org._id,
      name: data.initialBranch.name,
      code: data.initialBranch.code,
      phone: data.initialBranch.phone,
      email: data.initialBranch.email || undefined,
      drugLicenseNumber: data.initialBranch.drugLicenseNumber?.toUpperCase() || undefined,
      address: data.initialBranch.address,
      isMainBranch: true,
      status: "ACTIVE",
      createdByUserId: session.user.id,
    });
    createdBranchId = branch._id;

    // 3. Create Initial Subscription
    const planKey = data.subscription?.plan ?? "TRIAL";
    const planDefaults = PLAN_DEFAULTS[planKey];
    const billingCycle = data.subscription?.billingCycle ?? "MONTHLY";
    const periodStart = new Date();
    const periodDays =
      planKey === "TRIAL"
        ? planDefaults.days
        : billingCycle === "YEARLY"
          ? 365
          : 30;
    const periodEnd = new Date(Date.now() + periodDays * 24 * 60 * 60 * 1000);

    const subscription = await Subscription.create({
      organizationId: org._id,
      plan: planKey,
      status: planDefaults.status,
      billingCycle,
      maxBranches: data.subscription?.maxBranches ?? planDefaults.maxBranches,
      maxUsers: data.subscription?.maxUsers ?? planDefaults.maxUsers,
      trialEndsAt: planKey === "TRIAL" ? periodEnd : undefined,
      currentPeriodStart: periodStart,
      currentPeriodEnd: periodEnd,
      updatedByUserId: session.user.id,
    });
    createdSubscriptionId = subscription._id;

    // 4. Create Organization Admin User (via Better Auth, no known password)
    const ownerUser = await createAuthUserWithRole({
      name: data.owner.fullName,
      email: data.owner.email,
      emailVerified: false,
      role: "ORGANIZATION_ADMIN",
      status: "PENDING_INVITATION",
      phone: data.owner.phone,
      organizationId: String(org._id),
      branchIds: [String(branch._id)],
      permissions: [],
      createdBy: session.user.id,
    });
    createdOwnerUserId = ownerUser.id;

    // Link owner userId back onto organization record
    await Organization.updateOne(
      { _id: org._id },
      { $set: { "owner.userId": ownerUser.id } }
    );

    // 5. Generate 24h hashed invitation and send password setup email
    const invite = await issueInvitation({
      userId: ownerUser.id,
      email: ownerUser.email,
      fullName: ownerUser.name,
      role: "ORGANIZATION_ADMIN",
      type: "ORG_ADMIN_INVITE",
      organizationId: String(org._id),
      organizationName: org.companyName,
      invitedByUserId: session.user.id,
      invitedByEmail: session.user.email,
    });

    const meta = extractRequestMeta(request);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: "ORGANIZATION_CREATED",
      targetType: "ORGANIZATION",
      targetId: String(org._id),
      organizationId: String(org._id),
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        companyName: org.companyName,
        ownerEmail: ownerUser.email,
        branchCode: branch.code,
        plan: planKey,
        emailSent: invite.emailResult.sent,
      },
    });

    return Response.json(
      {
        organization: {
          id: String(org._id),
          companyName: org.companyName,
          slug: org.slug,
          status: org.status,
          gstNumber: org.gstNumber ?? null,
        },
        branch: {
          id: String(branch._id),
          name: branch.name,
          code: branch.code,
        },
        subscription: {
          id: String(subscription._id),
          plan: subscription.plan,
          status: subscription.status,
        },
        ownerUser: {
          id: ownerUser.id,
          email: ownerUser.email,
          role: ownerUser.role,
          status: ownerUser.status,
        },
        invitation: {
          id: invite.invitationId,
          expiresAt: invite.expiresAt.toISOString(),
          emailSent: invite.emailResult.sent,
          emailProvider: invite.emailResult.provider,
          emailError: invite.emailResult.error,
          devSetupUrl: invite.devSetupUrl,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    // Compensating rollback for standalone MongoDB deployments without transactions
    try {
      if (createdOwnerUserId) await deleteAuthUserRecord(createdOwnerUserId);
      if (createdSubscriptionId)
        await Subscription.deleteOne({ _id: createdSubscriptionId });
      if (createdBranchId) await Branch.deleteOne({ _id: createdBranchId });
      if (createdOrgId) {
        await Invitation.deleteMany({ organizationId: createdOrgId });
        await Organization.deleteOne({ _id: createdOrgId });
      }
    } catch (rollbackError) {
      console.error(
        "[org:create] Rollback warning:",
        rollbackError instanceof Error ? rollbackError.message : "unknown"
      );
    }

    return handleGuardError(error);
  }
}
