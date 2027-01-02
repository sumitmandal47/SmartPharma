import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiTenantUser } from "@/lib/auth/guards";
import { Organization } from "@/models/Organization";
import { Branch } from "@/models/Branch";
import { Subscription } from "@/models/Subscription";

/**
 * Returns the authenticated tenant user's workspace context.
 * Strictly isolated by session.user.organizationId — NEVER accepts orgId from client.
 */
export async function GET(request: Request) {
  try {
    const session = await requireApiTenantUser(request);
    const orgId = session.user.organizationId;

    if (!mongoose.Types.ObjectId.isValid(orgId)) {
      return Response.json(
        { error: "Invalid organization assignment." },
        { status: 403 }
      );
    }

    await connectToDatabase();
    const orgObjectId = new mongoose.Types.ObjectId(orgId);

    const branchQuery: Record<string, unknown> = { organizationId: orgObjectId };
    if (session.user.role !== "ORGANIZATION_ADMIN") {
      // Strictly scope BRANCH_MANAGER and STAFF to their explicitly assigned branches.
      // Empty branchIds MUST return zero branches rather than leaking all org branches.
      const validIds = session.user.branchIds
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
        .map((id) => new mongoose.Types.ObjectId(id));
      branchQuery._id = { $in: validIds };
    }

    const [organization, branches, subscription] = await Promise.all([
      Organization.findById(orgObjectId).lean(),
      Branch.find(branchQuery).sort({ isMainBranch: -1, createdAt: 1 }).lean(),
      Subscription.findOne({ organizationId: orgObjectId }).lean(),
    ]);

    if (!organization) {
      return Response.json({ error: "Organization not found." }, { status: 404 });
    }

    if (organization.status === "SUSPENDED") {
      return Response.json(
        { error: "Your organization account is currently suspended." },
        { status: 403 }
      );
    }

    return Response.json({
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        phone: session.user.phone ?? null,
        role: session.user.role,
        status: session.user.status,
        branchId: session.user.branchId ?? null,
        permissions: session.user.permissions,
      },
      organization: {
        id: String(organization._id),
        companyName: organization.companyName,
        businessEmail: organization.businessEmail,
        phone: organization.phone,
        gstNumber: organization.gstNumber ?? null,
        address: organization.address,
        status: organization.status,
      },
      branches: branches.map((b) => ({
        id: String(b._id),
        name: b.name,
        code: b.code,
        phone: b.phone,
        city: b.address.city,
        state: b.address.state,
        isMainBranch: b.isMainBranch,
        status: b.status,
      })),
      subscription: subscription
        ? {
            plan: subscription.plan,
            status: subscription.status,
            billingCycle: subscription.billingCycle,
            maxBranches: subscription.maxBranches,
            maxUsers: subscription.maxUsers,
            currentPeriodEnd: subscription.currentPeriodEnd,
          }
        : null,
    });
  } catch (error) {
    return handleGuardError(error);
  }
}
