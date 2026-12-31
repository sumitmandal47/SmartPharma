import {
  handleGuardError,
  requireApiSuperAdmin,
} from "@/lib/auth/guards";
import {
  createAuthUserWithRole,
  findAuthUserByEmail,
  listPlatformUsers,
} from "@/lib/auth/user-store";
import { sanitizeAssignablePermissions } from "@/lib/auth/roles";
import { createAdminSchema } from "@/lib/validations/admin";
import { issueInvitation } from "@/lib/invitations";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

export async function GET(request: Request) {
  try {
    await requireApiSuperAdmin(request);
    const users = await listPlatformUsers();
    return Response.json({ users });
  } catch (error) {
    return handleGuardError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireApiSuperAdmin(request);
    const ip = getClientIp(request);
    const rl = checkRateLimit(`admin:create:${session.user.id}:${ip}`, 20, 60_000);
    if (!rl.allowed) return rateLimitResponse(rl.resetAt);

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = createAdminSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        {
          error: "Validation failed.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { fullName, email, phone, status } = parsed.data;
    // Double-enforce allowlist so `admins:manage` can never be assigned to ADMIN
    const permissions = sanitizeAssignablePermissions(parsed.data.permissions);
    if (permissions.length === 0) {
      return Response.json(
        { error: "At least one valid Admin permission is required." },
        { status: 400 }
      );
    }

    const existing = await findAuthUserByEmail(email);
    if (existing) {
      return Response.json(
        { error: "An account with this email address already exists." },
        { status: 409 }
      );
    }

    // Create Admin user with NO known plaintext password; user sets own password via invite
    const createdUser = await createAuthUserWithRole({
      name: fullName,
      email,
      emailVerified: false,
      role: "ADMIN",
      status,
      phone,
      permissions,
      createdBy: session.user.id,
    });

    const invite =
      status === "PENDING_INVITATION"
        ? await issueInvitation({
            userId: createdUser.id,
            email: createdUser.email,
            fullName: createdUser.name,
            role: "ADMIN",
            type: "ADMIN_INVITE",
            invitedByUserId: session.user.id,
            invitedByEmail: session.user.email,
          })
        : null;

    const meta = extractRequestMeta(request);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: "ADMIN_CREATED",
      targetType: "USER",
      targetId: createdUser.id,
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        email: createdUser.email,
        permissions,
        status,
        invitationSent: invite?.emailResult.sent ?? false,
      },
    });

    return Response.json(
      {
        user: createdUser,
        invitation: invite
          ? {
              id: invite.invitationId,
              expiresAt: invite.expiresAt.toISOString(),
              emailSent: invite.emailResult.sent,
              emailProvider: invite.emailResult.provider,
              emailError: invite.emailResult.error,
              devSetupUrl: invite.devSetupUrl,
            }
          : null,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleGuardError(error);
  }
}
