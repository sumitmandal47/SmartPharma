import {
  handleGuardError,
  requireApiSuperAdmin,
} from "@/lib/auth/guards";
import { findAuthUserById, updateAuthUserFields } from "@/lib/auth/user-store";
import { issueInvitation } from "@/lib/invitations";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireApiSuperAdmin(request);
    const ip = getClientIp(request);
    const rl = checkRateLimit(`admin:invite:${session.user.id}:${ip}`, 15, 60_000);
    if (!rl.allowed) return rateLimitResponse(rl.resetAt);

    const { id } = await context.params;
    const target = await findAuthUserById(id);

    if (!target || target.role !== "ADMIN") {
      return Response.json({ error: "Admin account not found." }, { status: 404 });
    }

    if (target.status === "ACTIVE" && target.emailVerified) {
      return Response.json(
        { error: "This Admin account is already active and verified." },
        { status: 409 }
      );
    }

    if (target.status === "SUSPENDED") {
      await updateAuthUserFields(target.id, { status: "PENDING_INVITATION" });
    }

    const invite = await issueInvitation({
      userId: target.id,
      email: target.email,
      fullName: target.name,
      role: "ADMIN",
      type: "ADMIN_INVITE",
      invitedByUserId: session.user.id,
      invitedByEmail: session.user.email,
    });

    const meta = extractRequestMeta(request);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: "ADMIN_INVITATION_RESENT",
      targetType: "INVITATION",
      targetId: invite.invitationId,
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        email: target.email,
        targetUserId: target.id,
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
