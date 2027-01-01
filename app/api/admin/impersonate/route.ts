import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { getAuth } from "@/lib/auth/auth";
import { handleGuardError, requireApiSuperAdmin } from "@/lib/auth/guards";
import { findAuthUserById } from "@/lib/auth/user-store";
import { impersonateUserSchema } from "@/lib/validations/admin";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { Organization } from "@/models/Organization";

export async function POST(request: Request) {
  const meta = extractRequestMeta(request);

  try {
    const session = await requireApiSuperAdmin(request);
    const ip = getClientIp(request);
    const rl = checkRateLimit(
      `admin:impersonate:${session.user.id}:${ip}`,
      15,
      60_000
    );
    if (!rl.allowed) return rateLimitResponse(rl.resetAt);

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = impersonateUserSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        { error: "Target user ID is required." },
        { status: 400 }
      );
    }

    const { userId } = parsed.data;
    if (userId === session.user.id) {
      return Response.json(
        { error: "You are already signed in as this account." },
        { status: 400 }
      );
    }

    const target = await findAuthUserById(userId);
    if (!target) {
      return Response.json(
        { error: "Target account not found." },
        { status: 404 }
      );
    }

    // Never allow impersonating another Super Admin or Platform Admin
    if (target.role === "SUPER_ADMIN" || target.role === "ADMIN") {
      await recordAuditLog({
        actorId: session.user.id,
        actorEmail: session.user.email,
        actorRole: session.user.role,
        action: "ADMIN_IMPERSONATION_DENIED",
        targetType: "USER",
        targetId: target.id,
        outcome: "DENIED",
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: {
          superAdminId: session.user.id,
          targetAdminId: target.id,
          targetRole: target.role,
          reason: "Attempted to impersonate a platform/super admin account.",
        },
      });
      return Response.json(
        { error: "Impersonating Super Admin or Platform Admin accounts is strictly prohibited." },
        { status: 403 }
      );
    }

    if (target.role !== "ORGANIZATION_ADMIN") {
      return Response.json(
        { error: "Only Organisation Admin accounts can be impersonated from this module." },
        { status: 403 }
      );
    }

    if (target.status === "PENDING_INVITATION") {
      return Response.json(
        {
          error:
            "This Organisation Admin has not completed account setup yet and cannot be impersonated.",
        },
        { status: 409 }
      );
    }

    if (target.status === "SUSPENDED") {
      return Response.json(
        {
          error:
            "This account is currently blocked/suspended. Unblock the account before logging in as it.",
        },
        { status: 409 }
      );
    }

    if (
      !target.organizationId ||
      !mongoose.Types.ObjectId.isValid(target.organizationId)
    ) {
      return Response.json(
        { error: "This account is not linked to a valid organisation." },
        { status: 409 }
      );
    }

    await connectToDatabase();
    const org = await Organization.findById(target.organizationId).lean();
    if (!org) {
      return Response.json(
        { error: "Linked organisation was not found." },
        { status: 404 }
      );
    }

    if (org.status === "SUSPENDED") {
      return Response.json(
        {
          error:
            "The linked organisation is currently suspended. Reactivate the organisation before logging in as this account.",
        },
        { status: 409 }
      );
    }

    const auth = await getAuth();
    const impersonateResponse = await auth.api.impersonateUser({
      body: { userId: target.id },
      headers: request.headers,
      asResponse: true,
    });

    if (!impersonateResponse.ok) {
      const errBody = (await impersonateResponse.json().catch(() => null)) as {
        message?: string;
        error?: string;
      } | null;
      return Response.json(
        {
          error:
            errBody?.message ||
            errBody?.error ||
            "Failed to start impersonation session.",
        },
        { status: impersonateResponse.status }
      );
    }

    const startedAt = new Date().toISOString();
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: "ADMIN_IMPERSONATION_STARTED",
      targetType: "USER",
      targetId: target.id,
      organizationId: String(org._id),
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        superAdminId: session.user.id,
        superAdminEmail: session.user.email,
        targetAdminId: target.id,
        targetAdminName: target.name,
        targetAdminEmail: target.email,
        organizationName: org.companyName,
        startedAt,
      },
    });

    const response = Response.json({
      success: true,
      redirectTo: "/admin/dashboard",
      targetUser: {
        id: target.id,
        name: target.name,
        email: target.email,
        role: target.role,
        organizationId: String(org._id),
        organizationName: org.companyName,
      },
      startedAt,
    });

    for (const cookie of impersonateResponse.headers.getSetCookie()) {
      response.headers.append("set-cookie", cookie);
    }

    return response;
  } catch (error) {
    return handleGuardError(error);
  }
}
