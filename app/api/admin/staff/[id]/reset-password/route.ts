import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiOrgAdmin } from "@/lib/auth/guards";
import { findAuthUserById } from "@/lib/auth/user-store";
import { issueStaffInvitation } from "@/lib/staff/invitations";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { STAFF_ROLES, type StaffRole } from "@/lib/auth/roles";
import { Organization } from "@/models/Organization";
import { OrganisationMembership } from "@/models/OrganisationMembership";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireApiOrgAdmin(request);
    const ip = getClientIp(request);
    const rl = checkRateLimit(
      `staff:reset-pw:${session.user.id}:${ip}`,
      20,
      60_000
    );
    if (!rl.allowed) return rateLimitResponse(rl.resetAt);

    const { id } = await context.params;
    const orgId = session.user.organizationId;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json(
        { error: "Invalid staff identifier." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const orgObjectId = new mongoose.Types.ObjectId(orgId);

    const [membership, org] = await Promise.all([
      OrganisationMembership.findOne({
        _id: new mongoose.Types.ObjectId(id),
        organisationId: orgObjectId,
        role: { $in: STAFF_ROLES },
      }),
      Organization.findById(orgObjectId).lean(),
    ]);

    if (!membership || !org) {
      return Response.json(
        { error: "Staff member not found in your organisation." },
        { status: 404 }
      );
    }

    if (membership.status === "BLOCKED") {
      return Response.json(
        { error: "Cannot reset password for a blocked staff member." },
        { status: 400 }
      );
    }

    const user = await findAuthUserById(membership.userId);
    if (!user) {
      return Response.json(
        { error: "Staff user account not found." },
        { status: 404 }
      );
    }

    const resetLink = await issueStaffInvitation({
      userId: user.id,
      membershipId: membership._id,
      organisationId: orgObjectId,
      branchId: membership.branchId,
      email: user.email,
      fullName: user.name,
      role: membership.role as StaffRole,
      purpose: "PASSWORD_RESET",
      organizationName: org.companyName,
      invitedByUserId: session.user.id,
      invitedByEmail: session.user.email,
    });

    const meta = extractRequestMeta(request);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: "STAFF_PASSWORD_RESET_SENT",
      targetType: "STAFF_MEMBERSHIP",
      targetId: String(membership._id),
      organizationId: orgId,
      branchId: String(membership.branchId),
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        staffEmail: user.email,
        emailSent: resetLink.emailResult.sent,
      },
    });

    return Response.json({
      success: true,
      message: resetLink.emailResult.sent
        ? `Password reset link sent to ${user.email}.`
        : "Password reset link generated (SMTP not configured in this environment).",
      invitation: {
        id: resetLink.invitationId,
        expiresAt: resetLink.expiresAt.toISOString(),
        emailSent: resetLink.emailResult.sent,
        emailProvider: resetLink.emailResult.provider,
        devSetupUrl: resetLink.devSetupUrl,
      },
    });
  } catch (error) {
    return handleGuardError(error);
  }
}
