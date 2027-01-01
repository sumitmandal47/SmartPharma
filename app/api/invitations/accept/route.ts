import { connectToDatabase } from "@/lib/db/mongoose";
import { hashToken } from "@/lib/security/tokens";
import { acceptInvitationSchema } from "@/lib/validations/auth";
import { setAuthUserPasswordAndActivate } from "@/lib/auth/user-store";
import { isSuperAdmin } from "@/lib/auth/roles";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { Invitation } from "@/models/Invitation";
import { Organization } from "@/models/Organization";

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

    // Atomically consume the invitation to prevent replay/race conditions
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

    if (!invitation) {
      return Response.json(
        { error: "This invitation link is invalid, already used, or expired." },
        { status: 410 }
      );
    }

    try {
      await setAuthUserPasswordAndActivate(invitation.userId, parsed.data.password);
    } catch (passwordError) {
      // Revert invitation state if password update fails unexpectedly
      await Invitation.updateOne(
        { _id: invitation._id },
        { $set: { status: "PENDING" }, $unset: { acceptedAt: 1 } }
      );
      throw passwordError;
    }

    // Activate organization once the Organization Admin completes onboarding
    if (invitation.type === "ORG_ADMIN_INVITE" && invitation.organizationId) {
      await Organization.updateOne(
        { _id: invitation.organizationId, status: "PENDING_SETUP" },
        { $set: { status: "ACTIVE" } }
      );
    }

    const meta = extractRequestMeta(request);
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
