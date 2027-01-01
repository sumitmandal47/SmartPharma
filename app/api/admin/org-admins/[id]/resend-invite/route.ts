import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiSuperAdmin } from "@/lib/auth/guards";
import { findAuthUserById } from "@/lib/auth/user-store";
import { issueInvitation } from "@/lib/invitations";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { Organization } from "@/models/Organization";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireApiSuperAdmin(request);
    const ip = getClientIp(request);
    const rl = checkRateLimit(
      `org-admin:invite:${session.user.id}:${ip}`,
      15,
      60_000
    );
    if (!rl.allowed) return rateLimitResponse(rl.resetAt);

    const { id } = await context.params;
    const target = await findAuthUserById(id);

    if (!target || target.role !== "ORGANIZATION_ADMIN") {
      return Response.json(
        { error: "Organisation Admin account not found." },
        { status: 404 }
      );
    }

    if (target.status === "ACTIVE" && target.emailVerified) {
      return Response.json(
        { error: "This Organisation Admin has already completed setup." },
        { status: 409 }
      );
    }

    if (target.status === "SUSPENDED") {
      return Response.json(
        { error: "Unblock this account before sending an invitation." },
        { status: 409 }
      );
    }

    await connectToDatabase();
    let orgName: string | undefined;
    if (
      target.organizationId &&
      mongoose.Types.ObjectId.isValid(target.organizationId)
    ) {
      const org = await Organization.findById(target.organizationId).lean();
      orgName = org?.companyName;
    }

    const invite = await issueInvitation({
      userId: target.id,
      email: target.email,
      fullName: target.name,
      role: "ORGANIZATION_ADMIN",
      type: "ORG_ADMIN_INVITE",
      organizationId: target.organizationId,
      organizationName: orgName,
      invitedByUserId: session.user.id,
      invitedByEmail: session.user.email,
    });

    const meta = extractRequestMeta(request);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: "ORG_INVITATION_RESENT",
      targetType: "INVITATION",
      targetId: invite.invitationId,
      organizationId: target.organizationId,
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        ownerEmail: target.email,
        targetAdminId: target.id,
        emailSent: invite.emailResult.sent,
      },
    });

    return Response.json({
      invitation: {
        id: invite.invitationId,
        expiresAt: invite.expiresAt.toISOString(),
        emailSent: invite.emailResult.sent,
        emailProvider: invite.emailResult.provider,
        emailError: invite.emailResult.error,
        devSetupUrl: invite.devSetupUrl,
      },
    });
  } catch (error) {
    return handleGuardError(error);
  }
}
