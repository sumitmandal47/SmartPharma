import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiTenantUser } from "@/lib/auth/guards";
import {
  getOrgObjectIdOrThrow,
  resolveScopedBranchFilter,
} from "@/lib/validations/pharmacy";
import { Branch, type BranchStatus } from "@/models/Branch";

const ALLOWED_BRANCH_STATUSES: readonly BranchStatus[] = ["ACTIVE", "INACTIVE"];

/**
 * Returns branches strictly scoped to session.user.organizationId
 * and (for non-ORGANIZATION_ADMIN roles) session.user.branchIds.
 * Empty branchIds for BRANCH_MANAGER / STAFF strictly returns zero records.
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

    const branches = await Branch.find(query)
      .sort({ isMainBranch: -1, createdAt: 1 })
      .lean();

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
    });
  } catch (error) {
    return handleGuardError(error);
  }
}
