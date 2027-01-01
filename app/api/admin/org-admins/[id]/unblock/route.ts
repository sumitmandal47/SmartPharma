import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiSuperAdmin } from "@/lib/auth/guards";
import {
  findAuthUserById,
  updateAuthUserFields,
} from "@/lib/auth/user-store";
import { unblockOrgAdminSchema } from "@/lib/validations/admin";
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
      `org-admin:unblock:${session.user.id}:${ip}`,
      20,
      60_000
    );
    if (!rl.allowed) return rateLimitResponse(rl.resetAt);

    const { id } = await context.params;
    const target = await findAuthUserById(id);

    if (!target) {
      return Response.json(
        { error: "Organisation Admin account not found." },
        { status: 404 }
      );
    }

    if (target.role !== "ORGANIZATION_ADMIN") {
      return Response.json(
        { error: "Target user is not an Organisation Admin account." },
        { status: 400 }
      );
    }

    let rawBody: unknown = {};
    try {
      const text = await request.text();
      if (text.trim()) rawBody = JSON.parse(text);
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = unblockOrgAdminSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        { error: "Validation failed." },
        { status: 400 }
      );
    }

    const { restoreOrganization, note } = parsed.data;
    const now = new Date();
    const previousStatus = target.status;
    const previousReason = target.blockReason ?? null;
    const nextStatus = target.emailVerified ? "ACTIVE" : "PENDING_INVITATION";

    const updatedAdmin = await updateAuthUserFields(target.id, {
      status: nextStatus,
      blockReason: null,
      blockedAt: null,
      blockedBy: null,
      blockedByEmail: null,
      unblockedAt: now,
      unblockedBy: session.user.id,
      unblockedByEmail: session.user.email,
    });

    await connectToDatabase();
    let orgName: string | null = null;
    let orgStatusBefore: string | null = null;
    let orgStatusAfter: string | null = null;
    let orgRestored = false;

    if (
      target.organizationId &&
      mongoose.Types.ObjectId.isValid(target.organizationId)
    ) {
      const org = await Organization.findById(target.organizationId);
      if (org) {
        orgName = org.companyName;
        orgStatusBefore = org.status;
        if (restoreOrganization && org.status === "SUSPENDED") {
          org.status = target.emailVerified ? "ACTIVE" : "PENDING_SETUP";
          await org.save();
          orgRestored = true;
        }
        orgStatusAfter = org.status;
      }
    }

    const meta = extractRequestMeta(request);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: "ADMIN_ACCOUNT_UNBLOCKED",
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
        previousBlockReason: previousReason,
        note: note || null,
        timestamp: now.toISOString(),
        organizationRestored: orgRestored,
        before: {
          status: previousStatus,
          organizationStatus: orgStatusBefore,
        },
        after: {
          status: nextStatus,
          organizationStatus: orgStatusAfter,
        },
      },
    });

    return Response.json({
      success: true,
      message: orgRestored
        ? `${target.name} has been unblocked and ${orgName ?? "their organisation"} has been reactivated.`
        : `${target.name} has been unblocked and access is restored.`,
      admin: updatedAdmin,
      organizationStatus: orgStatusAfter,
    });
  } catch (error) {
    return handleGuardError(error);
  }
}
