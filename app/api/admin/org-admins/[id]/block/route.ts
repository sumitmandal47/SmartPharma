import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiSuperAdmin } from "@/lib/auth/guards";
import {
  findAuthUserById,
  revokeAllUserSessionsByOrg,
  updateAuthUserFields,
} from "@/lib/auth/user-store";
import { blockOrgAdminSchema } from "@/lib/validations/admin";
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
      `org-admin:block:${session.user.id}:${ip}`,
      20,
      60_000
    );
    if (!rl.allowed) return rateLimitResponse(rl.resetAt);

    const { id } = await context.params;
    if (id === session.user.id) {
      return Response.json(
        { error: "You cannot block your own Super Admin account." },
        { status: 400 }
      );
    }

    const target = await findAuthUserById(id);
    if (!target) {
      return Response.json(
        { error: "Organisation Admin account not found." },
        { status: 404 }
      );
    }

    if (target.role === "SUPER_ADMIN" || target.role === "ADMIN") {
      return Response.json(
        { error: "Use Platform Admins management for platform accounts." },
        { status: 403 }
      );
    }

    if (target.role !== "ORGANIZATION_ADMIN") {
      return Response.json(
        { error: "Target user is not an Organisation Admin account." },
        { status: 400 }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = blockOrgAdminSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstErr = Object.values(
        parsed.error.flatten().fieldErrors
      ).flat()[0];
      return Response.json(
        {
          error: firstErr || "A valid blocking reason is required.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { reason, suspendOrganization } = parsed.data;
    const now = new Date();
    const previousStatus = target.status;

    const updatedAdmin = await updateAuthUserFields(target.id, {
      status: "SUSPENDED",
      blockReason: reason,
      blockedAt: now,
      blockedBy: session.user.id,
      blockedByEmail: session.user.email,
      unblockedAt: null,
      unblockedBy: null,
      unblockedByEmail: null,
    });

    await connectToDatabase();
    let orgName: string | null = null;
    let orgStatusBefore: string | null = null;
    let orgStatusAfter: string | null = null;
    let orgSuspended = false;

    if (
      target.organizationId &&
      mongoose.Types.ObjectId.isValid(target.organizationId)
    ) {
      const org = await Organization.findById(target.organizationId);
      if (org) {
        orgName = org.companyName;
        orgStatusBefore = org.status;
        if (suspendOrganization && org.status !== "SUSPENDED") {
          org.status = "SUSPENDED";
          await org.save();
          orgSuspended = true;
        }
        orgStatusAfter = org.status;

        if (suspendOrganization) {
          await revokeAllUserSessionsByOrg(String(org._id));
        }
      }
    }

    const meta = extractRequestMeta(request);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: "ADMIN_ACCOUNT_BLOCKED",
      targetType: "USER",
      targetId: target.id,
      organizationId: target.organizationId,
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        superAdminId: session.user.id,
        targetAdminId: target.id,
        targetEmail: target.email,
        targetName: target.name,
        organizationName: orgName,
        reason,
        timestamp: now.toISOString(),
        organizationSuspended: suspendOrganization && (orgSuspended || orgStatusAfter === "SUSPENDED"),
        before: {
          status: previousStatus,
          organizationStatus: orgStatusBefore,
        },
        after: {
          status: "SUSPENDED",
          organizationStatus: orgStatusAfter,
        },
      },
    });

    return Response.json({
      success: true,
      message: suspendOrganization
        ? `${target.name} has been blocked and ${orgName ?? "their organisation"} has been suspended.`
        : `${target.name} has been blocked and all their active sessions were revoked.`,
      admin: updatedAdmin,
      organizationStatus: orgStatusAfter,
    });
  } catch (error) {
    return handleGuardError(error);
  }
}
