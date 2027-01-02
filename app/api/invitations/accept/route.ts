import { connectToDatabase } from "@/lib/db/mongoose";
import { hashToken } from "@/lib/security/tokens";
import { acceptInvitationSchema } from "@/lib/validations/auth";
import {
  revokeUserSessions,
  setAuthUserPasswordAndActivate,
} from "@/lib/auth/user-store";
import { isSuperAdmin } from "@/lib/auth/roles";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { Invitation } from "@/models/Invitation";
import { Organization } from "@/models/Organization";
import { OrganisationMembership } from "@/models/OrganisationMembership";
import { StaffInvitation } from "@/models/StaffInvitation";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`invite:accept:${ip}`, 10, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = acceptInvitationSchema.safeParse(rawBody);
  if (!parsed.success) {
    return Response.json(
      {
        error: "Please fix the validation errors.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    await connectToDatabase();
    const tokenHash = hashToken(parsed.data.token);
    const now = new Date();
    const meta = extractRequestMeta(request);

    // 1. Try existing platform/org-admin Invitation atomically
    const invitation = await Invitation.findOneAndUpdate(
      {
        tokenHash,
        status: "PENDING",
        expiresAt: { $gt: now },
      },
      {
        $set: {
          status: "ACCEPTED",
          acceptedAt: now,
        },
      },
      { new: true }
    );

    if (invitation) {
      try {
        await setAuthUserPasswordAndActivate(
          invitation.userId,
          parsed.data.password
        );
      } catch (passwordError) {
        await Invitation.updateOne(
          { _id: invitation._id },
          { $set: { status: "PENDING" }, $unset: { acceptedAt: 1 } }
        );
        throw passwordError;
      }

      if (invitation.type === "ORG_ADMIN_INVITE" && invitation.organizationId) {
        await Organization.updateOne(
          { _id: invitation.organizationId, status: "PENDING_SETUP" },
          { $set: { status: "ACTIVE" } }
        );
      }

      await recordAuditLog({
        actorId: invitation.userId,
        actorEmail: invitation.email,
        actorRole: invitation.role,
        action: "INVITATION_ACCEPTED",
        targetType: "INVITATION",
        targetId: String(invitation._id),
        organizationId: invitation.organizationId
          ? String(invitation.organizationId)
          : undefined,
        outcome: "SUCCESS",
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: {
          type: invitation.type,
          role: invitation.role,
        },
      });

      const loginPath = isSuperAdmin(invitation.role)
        ? "/super-admin/login"
        : "/login";

      return Response.json({
        success: true,
        role: invitation.role,
        loginPath,
        message: "Password set successfully. You can now sign in.",
      });
    }

    // 2. Try StaffInvitation atomically (handles both initial INVITATION & PASSWORD_RESET)
    const staffInvite = await StaffInvitation.findOneAndUpdate(
      {
        tokenHash,
        status: "PENDING",
        expiresAt: { $gt: now },
      },
      {
        $set: {
          status: "ACCEPTED",
          acceptedAt: now,
        },
      },
      { new: true }
    );

    if (!staffInvite) {
      return Response.json(
        { error: "This invitation link is invalid, already used, or expired." },
        { status: 410 }
      );
    }

    // Guard: prevent blocked staff from self-reactivating via old reset links
    const membership = await OrganisationMembership.findById(
      staffInvite.membershipId
    ).lean();
    if (!membership) {
      return Response.json(
        { error: "Associated staff membership was not found." },
        { status: 404 }
      );
    }
    if (membership.status === "BLOCKED") {
      return Response.json(
        {
          error:
            "This staff account is blocked. Contact your Organisation Admin.",
        },
        { status: 403 }
      );
    }

    try {
      await setAuthUserPasswordAndActivate(
        staffInvite.userId,
        parsed.data.password
      );
      await revokeUserSessions(staffInvite.userId);
    } catch (passwordError) {
      await StaffInvitation.updateOne(
        { _id: staffInvite._id },
        { $set: { status: "PENDING" }, $unset: { acceptedAt: 1 } }
      );
      throw passwordError;
    }

    if (
      staffInvite.purpose === "INVITATION" ||
      membership.status === "INVITED"
    ) {
      await OrganisationMembership.updateOne(
        { _id: staffInvite.membershipId },
        {
          $set: {
            status: "ACTIVE",
            joinedAt: membership.joinedAt ?? now,
          },
        }
      );
    }

    await recordAuditLog({
      actorId: staffInvite.userId,
      actorEmail: staffInvite.email,
      actorRole: staffInvite.role,
      action:
        staffInvite.purpose === "PASSWORD_RESET"
          ? "STAFF_PASSWORD_RESET_COMPLETED"
          : "STAFF_INVITATION_ACCEPTED",
      targetType: "STAFF_MEMBERSHIP",
      targetId: String(staffInvite.membershipId),
      organizationId: String(staffInvite.organisationId),
      branchId: String(staffInvite.branchId),
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        purpose: staffInvite.purpose,
        role: staffInvite.role,
      },
    });

    return Response.json({
      success: true,
      role: staffInvite.role,
      loginPath: "/login",
      message:
        staffInvite.purpose === "PASSWORD_RESET"
          ? "Your password has been updated. Please sign in with your new password."
          : "Password set successfully! Your account is now active.",
    });
  } catch (error) {
    console.error(
      "[api/invitations/accept] Error:",
      error instanceof Error ? error.message : "unknown error"
    );
    return Response.json(
      { error: "Failed to complete account setup." },
      { status: 500 }
    );
  }
}
