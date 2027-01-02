import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiStaffUser } from "@/lib/auth/guards";
import { Branch } from "@/models/Branch";
import { Organization } from "@/models/Organization";
import { OrganisationMembership } from "@/models/OrganisationMembership";
import { STAFF_ROLE_LABELS } from "@/lib/auth/roles";

export async function GET(request: Request) {
  try {
    const session = await requireApiStaffUser(request);
    const orgObjectId = new mongoose.Types.ObjectId(session.user.organizationId);

    await connectToDatabase();

    const [organization, membership] = await Promise.all([
      Organization.findById(orgObjectId).lean(),
      OrganisationMembership.findOne({
        userId: session.user.id,
        organisationId: orgObjectId,
      }).lean(),
    ]);

    if (!organization) {
      return Response.json(
        { error: "Organisation not found." },
        { status: 404 }
      );
    }

    const branchId = membership?.branchId ?? (session.user.branchId && mongoose.Types.ObjectId.isValid(session.user.branchId) ? new mongoose.Types.ObjectId(session.user.branchId) : null);

    const branch = branchId
      ? await Branch.findOne({
          _id: branchId,
          organizationId: orgObjectId,
        }).lean()
      : null;

    const role = (membership?.role ?? session.user.role) as keyof typeof STAFF_ROLE_LABELS;

    return Response.json({
      profile: {
        id: session.user.id,
        membershipId: membership ? String(membership._id) : null,
        fullName: session.user.name,
        email: session.user.email,
        phone: session.user.phone ?? "",
        role: membership?.role ?? session.user.role,
        roleLabel: STAFF_ROLE_LABELS[role] ?? session.user.role,
        status: membership?.status ?? session.user.status,
        permissions: membership?.permissions ?? session.user.permissions,
        joinedAt: membership?.joinedAt ?? null,
        invitedAt: membership?.invitedAt ?? null,
        organization: {
          id: String(organization._id),
          companyName: organization.companyName,
          businessEmail: organization.businessEmail,
          phone: organization.phone,
          city: organization.address?.city ?? "",
          state: organization.address?.state ?? "",
        },
        branch: branch
          ? {
              id: String(branch._id),
              name: branch.name,
              code: branch.code,
              phone: branch.phone,
              address: branch.address,
              status: branch.status,
              isMainBranch: branch.isMainBranch,
            }
          : null,
      },
    });
  } catch (error) {
    return handleGuardError(error);
  }
}
