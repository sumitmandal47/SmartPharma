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
      `staff:resend:${session.user.id}:${ip}`,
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
        { error: "Unblock this staff member before resending an invitation." },
        { status: 400 }
      );
    }

    if (membership.status === "ACTIVE") {
      return Response.json(
        {
          error:
            "This staff member is already active. Use Reset Password instead.",
        },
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

    const invite = await issueStaffInvitation({
      userId: user.id,
      membershipId: membership._id,
      organisationId: orgObjectId,
      branchId: membership.branchId,
      email: user.email,
      fullName: user.name,
      role: membership.role as StaffRole,
      purpose: "INVITATION",
      organizationName: org.companyName,
      invitedByUserId: session.user.id,
      invitedByEmail: session.user.email,
    });

    const meta = extractRequestMeta(request);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: "STAFF_INVITATION_RESENT",
      targetType: "STAFF_MEMBERSHIP",
      targetId: String(membership._id),
      organizationId: orgId,
      branchId: String(membership.branchId),
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        staffEmail: user.email,
        emailSent: invite.emailResult.sent,
      },
    });

    return Response.json({
      success: true,
      message: invite.emailResult.sent
        ? `Invitation resent to ${user.email}.`
        : "New invitation link generated (SMTP not configured in this environment).",
      invitation: {
        id: invite.invitationId,
        expiresAt: invite.expiresAt.toISOString(),
        emailSent: invite.emailResult.sent,
        emailProvider: invite.emailResult.provider,
        devSetupUrl: invite.devSetupUrl,
      },
    });
  } catch (error) {
    return handleGuardError(error);
  }
}
