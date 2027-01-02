import mongoose from "mongoose";
import { ObjectId } from "mongodb";
import { connectToDatabase, getMongoDb } from "@/lib/db/mongoose";
import { handleGuardError, requireApiOrgAdmin } from "@/lib/auth/guards";
import {
  createAuthUserWithRole,
  deleteAuthUserRecord,
  findAuthUserByEmail,
} from "@/lib/auth/user-store";
import { createStaffSchema } from "@/lib/validations/staff";
import {
  DEFAULT_ROLE_PERMISSIONS,
  sanitizeStaffPermissions,
  STAFF_PERMISSION_CATALOG,
} from "@/lib/staff/permissions";
import { calculateStaffUsage } from "@/lib/staff/pricing";
import {
  ensureStaffPermissionCatalog,
  issueStaffInvitation,
} from "@/lib/staff/invitations";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { STAFF_ROLES, type StaffRole } from "@/lib/auth/roles";
import { Branch } from "@/models/Branch";
import { Organization } from "@/models/Organization";
import {
  OrganisationMembership,
  type MembershipStatus,
} from "@/models/OrganisationMembership";
import { StaffInvitation } from "@/models/StaffInvitation";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildObjectIdCandidates(userIds: string[]): ObjectId[] {
  return userIds
    .filter((id) => ObjectId.isValid(id))
    .map((id) => new ObjectId(id));
}

export async function GET(request: Request) {
  try {
    const session = await requireApiOrgAdmin(request);
    const orgId = session.user.organizationId;
    const orgObjectId = new mongoose.Types.ObjectId(orgId);

    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") ?? "").trim();
    const roleFilter = (searchParams.get("role") ?? "").trim().toUpperCase();
    const statusFilter = (searchParams.get("status") ?? "").trim().toUpperCase();
    const branchFilter = (searchParams.get("branchId") ?? "").trim();

    await connectToDatabase();
    await ensureStaffPermissionCatalog();
    const { db } = await getMongoDb();

    // Always scope strictly to session.user.organizationId
    const [allMemberships, branches] = await Promise.all([
      OrganisationMembership.find({
        organisationId: orgObjectId,
        role: { $in: STAFF_ROLES },
      })
        .sort({ createdAt: -1 })
        .lean(),
      Branch.find({ organizationId: orgObjectId })
        .sort({ isMainBranch: -1, createdAt: 1 })
        .lean(),
    ]);

    const counts = {
      totalStaff: allMemberships.length,
      activeStaff: allMemberships.filter((m) => m.status === "ACTIVE").length,
      invitedStaff: allMemberships.filter((m) => m.status === "INVITED").length,
      inactiveStaff: allMemberships.filter((m) => m.status === "INACTIVE")
        .length,
      blockedStaff: allMemberships.filter((m) => m.status === "BLOCKED").length,
    };
    const usage = calculateStaffUsage(counts);

    const branchMap = new Map(
      branches.map((b) => [
        String(b._id),
        {
          id: String(b._id),
          name: b.name,
          code: b.code,
          status: b.status,
          city: b.address?.city ?? "",
          state: b.address?.state ?? "",
          isMainBranch: b.isMainBranch,
        },
      ])
    );

    const userIds = allMemberships.map((m) => m.userId);
    const userObjectIds = buildObjectIdCandidates(userIds);
    const userDocs =
      userIds.length > 0
        ? await db
            .collection("user")
            .find(
              userObjectIds.length > 0
                ? {
                    $or: [
                      { id: { $in: userIds } },
                      { _id: { $in: userObjectIds } },
                    ],
                  }
                : { id: { $in: userIds } },
              {
                projection: {
                  _id: 1,
                  id: 1,
                  name: 1,
                  email: 1,
                  phone: 1,
                  emailVerified: 1,
                  status: 1,
                  role: 1,
                  createdAt: 1,
                },
              }
            )
            .toArray()
        : [];

    const userMap = new Map<string, Record<string, unknown>>();
    for (const u of userDocs) {
      if (typeof u.id === "string" && u.id) userMap.set(u.id, u);
      if (u._id) userMap.set(String(u._id), u);
    }

    const membershipIds = allMemberships.map((m) => m._id);
    const pendingInvites =
      membershipIds.length > 0
        ? await StaffInvitation.find({
            organisationId: orgObjectId,
            membershipId: { $in: membershipIds },
            purpose: "INVITATION",
            status: "PENDING",
          })
            .sort({ createdAt: -1 })
            .lean()
        : [];
    const inviteMap = new Map<string, (typeof pendingInvites)[number]>();
    for (const inv of pendingInvites) {
      const key = String(inv.membershipId);
      if (!inviteMap.has(key)) inviteMap.set(key, inv);
    }

    let staff = allMemberships.map((m) => {
      const u = userMap.get(m.userId);
      const branch = branchMap.get(String(m.branchId)) ?? null;
      const invite = inviteMap.get(String(m._id)) ?? null;

      return {
        id: String(m._id),
        userId: m.userId,
        fullName: typeof u?.name === "string" ? u.name : "",
        email: typeof u?.email === "string" ? u.email : "",
        phone: typeof u?.phone === "string" ? u.phone : "",
        emailVerified: Boolean(u?.emailVerified),
        role: m.role as StaffRole,
        status: m.status as MembershipStatus,
        branchId: String(m.branchId),
        branch,
        permissions: m.permissions ?? [],
        blockReason: m.blockReason ?? null,
        blockedAt: m.blockedAt ?? null,
        blockedByEmail: m.blockedByEmail ?? null,
        deactivatedAt: m.deactivatedAt ?? null,
        invitedAt: m.invitedAt ?? m.createdAt,
        joinedAt: m.joinedAt ?? null,
        pendingInvitation: invite
          ? {
              id: String(invite._id),
              expiresAt: invite.expiresAt,
              status: invite.status,
            }
          : null,
        createdAt: m.createdAt,
        updatedAt: m.updatedAt,
      };
    });

    if (roleFilter && (STAFF_ROLES as readonly string[]).includes(roleFilter)) {
      staff = staff.filter((s) => s.role === roleFilter);
    }
    if (
      statusFilter &&
      ["INVITED", "ACTIVE", "INACTIVE", "BLOCKED"].includes(statusFilter)
    ) {
      staff = staff.filter((s) => s.status === statusFilter);
    }
    if (branchFilter && mongoose.Types.ObjectId.isValid(branchFilter)) {
      staff = staff.filter((s) => s.branchId === branchFilter);
    }
    if (q) {
      const re = new RegExp(escapeRegex(q), "i");
      staff = staff.filter(
        (s) =>
          re.test(s.fullName) ||
          re.test(s.email) ||
          re.test(s.phone) ||
          (s.branch ? re.test(s.branch.name) || re.test(s.branch.code) : false)
      );
    }

    return Response.json({
      staff,
      usage,
      branches: Array.from(branchMap.values()),
      permissionCatalog: STAFF_PERMISSION_CATALOG,
      defaultRolePermissions: DEFAULT_ROLE_PERMISSIONS,
    });
  } catch (error) {
    return handleGuardError(error);
  }
}

export async function POST(request: Request) {
  let createdUserId: string | null = null;
  let createdMembershipId: mongoose.Types.ObjectId | null = null;

  try {
    const session = await requireApiOrgAdmin(request);
    const ip = getClientIp(request);
    const rl = checkRateLimit(
      `staff:create:${session.user.id}:${ip}`,
      30,
      60_000
    );
    if (!rl.allowed) return rateLimitResponse(rl.resetAt);

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    // Never accept organisationId from client — always taken from authenticated Admin session
    const parsed = createStaffSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstError = Object.values(
        parsed.error.flatten().fieldErrors
      ).flat()[0];
      return Response.json(
        {
          error: firstError || "Please fix the validation errors.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { fullName, email, phone, role, branchId } = parsed.data;
    const orgId = session.user.organizationId;
    const orgObjectId = new mongoose.Types.ObjectId(orgId);

    if (!mongoose.Types.ObjectId.isValid(branchId)) {
      return Response.json(
        { error: "Please select a valid branch." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    await ensureStaffPermissionCatalog();

    const [organization, branch] = await Promise.all([
      Organization.findById(orgObjectId).lean(),
      Branch.findOne({
        _id: new mongoose.Types.ObjectId(branchId),
        organizationId: orgObjectId,
      }).lean(),
    ]);

    if (!organization) {
      return Response.json(
        { error: "Organisation not found." },
        { status: 404 }
      );
    }

    if (!branch) {
      return Response.json(
        { error: "Selected branch does not belong to your organisation." },
        { status: 404 }
      );
    }

    if (branch.status !== "ACTIVE") {
      return Response.json(
        { error: "Cannot assign new staff to an inactive branch." },
        { status: 400 }
      );
    }

    // Enforce unique email globally in Better Auth
    const existingUser = await findAuthUserByEmail(email);
    if (existingUser) {
      return Response.json(
        { error: "An account with this email address already exists." },
        { status: 409 }
      );
    }

    const resolvedPermissions =
      parsed.data.permissions && parsed.data.permissions.length > 0
        ? sanitizeStaffPermissions(parsed.data.permissions)
        : [...DEFAULT_ROLE_PERMISSIONS[role]];

    // Check current usage for audit/info (Phase 1: NEVER blocks creation!)
    const currentMemberships = await OrganisationMembership.find(
      { organisationId: orgObjectId, role: { $in: STAFF_ROLES } },
      { status: 1 }
    ).lean();
    const occupiedSeatsBefore = currentMemberships.filter(
      (m) => m.status === "ACTIVE" || m.status === "INVITED"
    ).length;

    // 1. Create Better Auth user with high-entropy random secret (never exposed)
    const user = await createAuthUserWithRole({
      name: fullName,
      email,
      emailVerified: false,
      role,
      status: "INVITED",
      phone,
      organizationId: orgId,
      branchIds: [String(branch._id)],
      permissions: resolvedPermissions,
      createdBy: session.user.id,
    });
    createdUserId = user.id;

    // 2. Create OrganisationMembership record
    const now = new Date();
    const membership = await OrganisationMembership.create({
      userId: user.id,
      organisationId: orgObjectId,
      branchId: branch._id,
      role,
      status: "INVITED",
      permissions: resolvedPermissions,
      invitedByUserId: session.user.id,
      invitedByEmail: session.user.email,
      invitedAt: now,
    });
    createdMembershipId = membership._id;

    // 3. Issue 24-hour SHA-256 hashed invitation link & send email
    const invite = await issueStaffInvitation({
      userId: user.id,
      membershipId: membership._id,
      organisationId: orgObjectId,
      branchId: branch._id,
      email: user.email,
      fullName: user.name,
      role,
      purpose: "INVITATION",
      organizationName: organization.companyName,
      invitedByUserId: session.user.id,
      invitedByEmail: session.user.email,
    });

    const meta = extractRequestMeta(request);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: "STAFF_CREATED",
      targetType: "STAFF_MEMBERSHIP",
      targetId: String(membership._id),
      organizationId: orgId,
      branchId: String(branch._id),
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        staffUserId: user.id,
        staffEmail: user.email,
        staffName: user.name,
        role,
        branchName: branch.name,
        branchCode: branch.code,
        permissions: resolvedPermissions,
        occupiedSeatsBefore,
        aboveFreeLimit: occupiedSeatsBefore >= 3,
        emailSent: invite.emailResult.sent,
      },
    });

    return Response.json(
      {
        staff: {
          id: String(membership._id),
          userId: user.id,
          fullName: user.name,
          email: user.email,
          phone: user.phone ?? "",
          role,
          status: membership.status,
          branchId: String(branch._id),
          branch: {
            id: String(branch._id),
            name: branch.name,
            code: branch.code,
            status: branch.status,
          },
          permissions: resolvedPermissions,
          invitedAt: now.toISOString(),
          joinedAt: null,
          createdAt: membership.createdAt,
        },
        invitation: {
          id: invite.invitationId,
          expiresAt: invite.expiresAt.toISOString(),
          emailSent: invite.emailResult.sent,
          emailProvider: invite.emailResult.provider,
          emailError: invite.emailResult.error,
          devSetupUrl: invite.devSetupUrl,
        },
        aboveFreeLimit: occupiedSeatsBefore >= 3,
      },
      { status: 201 }
    );
  } catch (error) {
    // Compensating cleanup if anything fails after user creation
    try {
      if (createdMembershipId) {
        await StaffInvitation.deleteMany({ membershipId: createdMembershipId });
        await OrganisationMembership.deleteOne({ _id: createdMembershipId });
      }
      if (createdUserId) {
        await deleteAuthUserRecord(createdUserId);
      }
    } catch (rollbackErr) {
      console.error(
        "[staff:create] Rollback warning:",
        rollbackErr instanceof Error ? rollbackErr.message : "unknown"
      );
    }

    return handleGuardError(error);
  }
}
