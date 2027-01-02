import { connectToDatabase } from "@/lib/db/mongoose";
import {
  handleGuardError,
  requireApiOrgAdmin,
  requireApiTenantUser,
} from "@/lib/auth/guards";
import {
  getOrgObjectIdOrThrow,
  resolveScopedBranchFilter,
} from "@/lib/validations/pharmacy";
import { createBranchSchema } from "@/lib/validations/branch";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { Branch, type BranchStatus } from "@/models/Branch";
import { Subscription } from "@/models/Subscription";

const ALLOWED_BRANCH_STATUSES: readonly BranchStatus[] = ["ACTIVE", "INACTIVE"];

/**
 * Returns branches strictly scoped to session.user.organizationId
 * and (for non-ORGANIZATION_ADMIN roles) session.user.branchIds.
 * Empty branchIds for staff roles strictly returns zero records.
 */
export async function GET(request: Request) {
  try {
    const session = await requireApiTenantUser(request);
    const orgObjectId = getOrgObjectIdOrThrow(session);

    const { searchParams } = new URL(request.url);
    const rawStatus = (searchParams.get("status") ?? "").trim().toUpperCase();

    const branchScope = resolveScopedBranchFilter(session);
    const query: Record<string, unknown> = { organizationId: orgObjectId };

    if (rawStatus) {
      if (!(ALLOWED_BRANCH_STATUSES as readonly string[]).includes(rawStatus)) {
        return Response.json(
          {
            error: `Invalid status filter. Allowed values: ${ALLOWED_BRANCH_STATUSES.join(", ")}.`,
          },
          { status: 400 }
        );
      }
      query.status = rawStatus as BranchStatus;
    }

    if (branchScope.kind === "LIST") {
      if (branchScope.branchObjectIds.length === 0) {
        return Response.json({ branches: [] });
      }
      query._id = { $in: branchScope.branchObjectIds };
    }

    await connectToDatabase();

    const [branches, subscription] = await Promise.all([
      Branch.find(query).sort({ isMainBranch: -1, createdAt: 1 }).lean(),
      Subscription.findOne({ organizationId: orgObjectId }).lean(),
    ]);

    return Response.json({
      branches: branches.map((b) => ({
        id: String(b._id),
        organizationId: String(b.organizationId),
        name: b.name,
        code: b.code,
        phone: b.phone,
        email: b.email ?? null,
        drugLicenseNumber: b.drugLicenseNumber ?? null,
        address: b.address,
        isMainBranch: b.isMainBranch,
        status: b.status,
        createdAt: b.createdAt,
        updatedAt: b.updatedAt,
      })),
      subscription: subscription
        ? {
            plan: subscription.plan,
            maxBranches: subscription.maxBranches,
          }
        : null,
    });
  } catch (error) {
    return handleGuardError(error);
  }
}

/**
 * Creates a new branch under the authenticated Organisation Admin's organisation.
 * Strictly enforces organisation isolation, unique branch code per org, and subscription maxBranches quota.
 */
export async function POST(request: Request) {
  try {
    const session = await requireApiOrgAdmin(request);
    const orgObjectId = getOrgObjectIdOrThrow(session);

    const ip = getClientIp(request);
    const rl = checkRateLimit(
      `branch:create:${session.user.id}:${ip}`,
      20,
      60_000
    );
    if (!rl.allowed) return rateLimitResponse(rl.resetAt);

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = createBranchSchema.safeParse(rawBody);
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

    const data = parsed.data;

    await connectToDatabase();

    const [currentCount, subscription, existingCode] = await Promise.all([
      Branch.countDocuments({ organizationId: orgObjectId }),
      Subscription.findOne({ organizationId: orgObjectId }).lean(),
      Branch.findOne({
        organizationId: orgObjectId,
        code: data.code,
      }).lean(),
    ]);

    if (subscription && currentCount >= subscription.maxBranches) {
      return Response.json(
        {
          error: `Branch limit reached (${currentCount}/${subscription.maxBranches}) under your ${subscription.plan} plan. Please upgrade your plan to add more branches.`,
        },
        { status: 403 }
      );
    }

    if (existingCode) {
      return Response.json(
        {
          error: `Branch code "${data.code}" is already used in your organisation.`,
        },
        { status: 409 }
      );
    }

    const branch = await Branch.create({
      organizationId: orgObjectId,
      name: data.name,
      code: data.code,
      phone: data.phone,
      email: data.email || undefined,
      drugLicenseNumber: data.drugLicenseNumber
        ? data.drugLicenseNumber.toUpperCase()
        : undefined,
      address: data.address,
      isMainBranch: currentCount === 0,
      status: "ACTIVE",
      createdByUserId: session.user.id,
    });

    const meta = extractRequestMeta(request);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: "BRANCH_CREATED",
      targetType: "BRANCH",
      targetId: String(branch._id),
      organizationId: String(orgObjectId),
      branchId: String(branch._id),
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        name: branch.name,
        code: branch.code,
        city: branch.address.city,
        state: branch.address.state,
      },
    });

    return Response.json(
      {
        branch: {
          id: String(branch._id),
          organizationId: String(branch.organizationId),
          name: branch.name,
          code: branch.code,
          phone: branch.phone,
          email: branch.email ?? null,
          drugLicenseNumber: branch.drugLicenseNumber ?? null,
          address: branch.address,
          isMainBranch: branch.isMainBranch,
          status: branch.status,
          createdAt: branch.createdAt,
          updatedAt: branch.updatedAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      return Response.json(
        { error: "A branch with this code already exists in your organisation." },
        { status: 409 }
      );
    }
    return handleGuardError(error);
  }
}
