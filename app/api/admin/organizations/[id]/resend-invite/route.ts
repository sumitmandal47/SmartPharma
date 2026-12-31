import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiPermission } from "@/lib/auth/guards";
import { findAuthUserByEmail } from "@/lib/auth/user-store";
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
    const session = await requireApiPermission(request, "organizations:update");
    const ip = getClientIp(request);
    const rl = checkRateLimit(`org:invite:${session.user.id}:${ip}`, 15, 60_000);
    if (!rl.allowed) return rateLimitResponse(rl.resetAt);

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: "Invalid organization ID." }, { status: 400 });
    }

    await connectToDatabase();
    const org = await Organization.findById(id).lean();
    if (!org) {
      return Response.json({ error: "Organization not found." }, { status: 404 });
    }

    const ownerUser = await findAuthUserByEmail(org.owner.email);
    if (!ownerUser) {
      return Response.json(
        { error: "Organization admin account was not found." },
        { status: 404 }
      );
    }

    if (ownerUser.status === "ACTIVE" && ownerUser.emailVerified) {
      return Response.json(
        { error: "The Organization Admin has already completed setup." },
        { status: 409 }
      );
    }

    const invite = await issueInvitation({
      userId: ownerUser.id,
      email: ownerUser.email,
      fullName: ownerUser.name,
      role: "ORGANIZATION_ADMIN",
      type: "ORG_ADMIN_INVITE",
      organizationId: String(org._id),
      organizationName: org.companyName,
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
      organizationId: String(org._id),
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        ownerEmail: ownerUser.email,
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
