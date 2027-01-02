import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiOrgAdmin } from "@/lib/auth/guards";
import {
  findAuthUserById,
  updateAuthUserFields,
} from "@/lib/auth/user-store";
import { updateStaffStatusSchema } from "@/lib/validations/staff";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";
import { STAFF_ROLES } from "@/lib/auth/roles";
import { OrganisationMembership } from "@/models/OrganisationMembership";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireApiOrgAdmin(request);
    const { id } = await context.params;
    const orgId = session.user.organizationId;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json(
        { error: "Invalid staff identifier." },
        { status: 400 }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = updateStaffStatusSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        { error: "Invalid status action." },
        { status: 400 }
      );
    }

    const { action, reason } = parsed.data;

    await connectToDatabase();
    const membership = await OrganisationMembership.findOne({
      _id: new mongoose.Types.ObjectId(id),
      organisationId: new mongoose.Types.ObjectId(orgId),
      role: { $in: STAFF_ROLES },
    });

    if (!membership) {
      return Response.json(
        { error: "Staff member not found in your organisation." },
        { status: 404 }
      );
    }

    const targetUser = await findAuthUserById(membership.userId);
    const previousStatus = membership.status;
    const now = new Date();

    let nextStatus = membership.status;
    let auditAction = "STAFF_STATUS_UPDATED";
    let message = "Staff status updated.";

    if (action === "ACTIVATE") {
      if (membership.status === "INVITED") {
        return Response.json(
          {
            error:
              "This staff member has not set their password yet. Resend the invitation instead.",
          },
          { status: 400 }
        );
      }
      if (membership.status === "BLOCKED") {
        return Response.json(
          { error: "Please unblock this staff member first." },
          { status: 400 }
        );
      }
      nextStatus = "ACTIVE";
      membership.status = "ACTIVE";
      membership.deactivatedAt = undefined;
      membership.deactivatedByUserId = undefined;
      auditAction = "STAFF_ACTIVATED";
      message = `${targetUser?.name ?? "Staff member"} has been activated.`;
      await updateAuthUserFields(membership.userId, { status: "ACTIVE" });
    } else if (action === "DEACTIVATE") {
      nextStatus = "INACTIVE";
      membership.status = "INACTIVE";
      membership.deactivatedAt = now;
      membership.deactivatedByUserId = session.user.id;
      auditAction = "STAFF_DEACTIVATED";
      message = `${targetUser?.name ?? "Staff member"} has been deactivated and their sessions revoked.`;
      await updateAuthUserFields(membership.userId, { status: "INACTIVE" });
    } else if (action === "BLOCK") {
      const cleanReason =
        reason && reason.trim().length >= 3
          ? reason.trim()
          : "Blocked by Organisation Admin";
      nextStatus = "BLOCKED";
      membership.status = "BLOCKED";
      membership.blockedAt = now;
      membership.blockedByUserId = session.user.id;
      membership.blockedByEmail = session.user.email;
      membership.blockReason = cleanReason;
      auditAction = "STAFF_BLOCKED";
      message = `${targetUser?.name ?? "Staff member"} has been blocked and signed out.`;
      await updateAuthUserFields(membership.userId, {
        status: "BLOCKED",
        blockReason: cleanReason,
        blockedAt: now,
        blockedBy: session.user.id,
        blockedByEmail: session.user.email,
      });
    } else if (action === "UNBLOCK") {
      const targetAfterUnblock = membership.joinedAt ? "ACTIVE" : "INVITED";
      nextStatus = targetAfterUnblock;
      membership.status = targetAfterUnblock;
      membership.blockedAt = undefined;
      membership.blockedByUserId = undefined;
      membership.blockedByEmail = undefined;
      membership.blockReason = undefined;
      auditAction = "STAFF_UNBLOCKED";
      message =
        targetAfterUnblock === "ACTIVE"
          ? `${targetUser?.name ?? "Staff member"} has been unblocked and restored.`
          : `${targetUser?.name ?? "Staff member"} has been unblocked (awaiting invitation setup).`;
      await updateAuthUserFields(membership.userId, {
        status: targetAfterUnblock,
        blockReason: null,
        blockedAt: null,
        blockedBy: null,
        blockedByEmail: null,
        unblockedAt: now,
        unblockedBy: session.user.id,
        unblockedByEmail: session.user.email,
      });
    }

    await membership.save();

    const meta = extractRequestMeta(request);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: auditAction,
      targetType: "STAFF_MEMBERSHIP",
      targetId: String(membership._id),
      organizationId: orgId,
      branchId: String(membership.branchId),
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        staffEmail: targetUser?.email,
        action,
        reason: action === "BLOCK" ? membership.blockReason : undefined,
        before: { status: previousStatus },
        after: { status: nextStatus },
      },
    });

    return Response.json({
      success: true,
      status: nextStatus,
      message,
    });
  } catch (error) {
    return handleGuardError(error);
  }
}
