import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiOrgAdmin } from "@/lib/auth/guards";
import {
  deleteAuthUserRecord,
  findAuthUserById,
  updateAuthUserFields,
} from "@/lib/auth/user-store";
import { updateStaffSchema } from "@/lib/validations/staff";
import {
  DEFAULT_ROLE_PERMISSIONS,
  sanitizeStaffPermissions,
} from "@/lib/staff/permissions";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";
import { STAFF_ROLES } from "@/lib/auth/roles";
import { AuditLog } from "@/models/AuditLog";
import { Branch } from "@/models/Branch";
import { OrganisationMembership } from "@/models/OrganisationMembership";
import { StaffInvitation } from "@/models/StaffInvitation";

async function loadScopedMembership(orgId: string, membershipId: string) {
  if (!mongoose.Types.ObjectId.isValid(membershipId)) {
    return null;
  }
  return OrganisationMembership.findOne({
    _id: new mongoose.Types.ObjectId(membershipId),
    organisationId: new mongoose.Types.ObjectId(orgId),
    role: { $in: STAFF_ROLES },
  });
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireApiOrgAdmin(request);
    const { id } = await context.params;
    const orgId = session.user.organizationId;

    await connectToDatabase();
    const membership = await loadScopedMembership(orgId, id);
    if (!membership) {
      return Response.json(
        { error: "Staff member not found in your organisation." },
        { status: 404 }
      );
    }

    const [user, branch, invitations, logs] = await Promise.all([
      findAuthUserById(membership.userId),
      Branch.findOne({
        _id: membership.branchId,
        organizationId: membership.organisationId,
      }).lean(),
      StaffInvitation.find({
        membershipId: membership._id,
        organisationId: membership.organisationId,
      })
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      AuditLog.find({
        organizationId: membership.organisationId,
        $or: [
          { targetId: String(membership._id) },
          { actorId: membership.userId },
        ],
      })
        .sort({ createdAt: -1 })
        .limit(30)
        .lean(),
    ]);

    return Response.json({
      staff: {
        id: String(membership._id),
        userId: membership.userId,
        fullName: user?.name ?? "",
        email: user?.email ?? "",
        phone: user?.phone ?? "",
        emailVerified: user?.emailVerified ?? false,
        role: membership.role,
        status: membership.status,
        branchId: String(membership.branchId),
        branch: branch
          ? {
              id: String(branch._id),
              name: branch.name,
              code: branch.code,
              phone: branch.phone,
              city: branch.address?.city ?? "",
              state: branch.address?.state ?? "",
              status: branch.status,
            }
          : null,
        permissions: membership.permissions ?? [],
        blockReason: membership.blockReason ?? null,
        blockedAt: membership.blockedAt ?? null,
        blockedByEmail: membership.blockedByEmail ?? null,
        deactivatedAt: membership.deactivatedAt ?? null,
        invitedByEmail: membership.invitedByEmail ?? null,
        invitedAt: membership.invitedAt ?? membership.createdAt,
        joinedAt: membership.joinedAt ?? null,
        createdAt: membership.createdAt,
        updatedAt: membership.updatedAt,
      },
      invitations: invitations.map((inv) => ({
        id: String(inv._id),
        purpose: inv.purpose,
        status: inv.status,
        expiresAt: inv.expiresAt,
        acceptedAt: inv.acceptedAt ?? null,
        invitedByEmail: inv.invitedByEmail,
        createdAt: inv.createdAt,
      })),
      logs: logs.map((l) => ({
        id: String(l._id),
        action: l.action,
        actorEmail: l.actorEmail ?? "system",
        actorRole: l.actorRole ?? "",
        outcome: l.outcome,
        metadata: l.metadata ?? null,
        createdAt: l.createdAt,
      })),
    });
  } catch (error) {
    return handleGuardError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireApiOrgAdmin(request);
    const { id } = await context.params;
    const orgId = session.user.organizationId;

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = updateStaffSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstError = Object.values(
        parsed.error.flatten().fieldErrors
      ).flat()[0];
      return Response.json(
        {
          error: firstError || "Validation failed.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const membership = await loadScopedMembership(orgId, id);
    if (!membership) {
      return Response.json(
        { error: "Staff member not found in your organisation." },
        { status: 404 }
      );
    }

    const updates = parsed.data;
    const previousState = {
      role: membership.role,
      branchId: String(membership.branchId),
      permissions: [...membership.permissions],
    };

    let targetBranch = await Branch.findOne({
      _id: membership.branchId,
      organizationId: membership.organisationId,
    }).lean();

    if (updates.branchId) {
      if (!mongoose.Types.ObjectId.isValid(updates.branchId)) {
        return Response.json(
          { error: "Invalid branch assignment." },
          { status: 400 }
        );
      }
      const nextBranch = await Branch.findOne({
        _id: new mongoose.Types.ObjectId(updates.branchId),
        organizationId: membership.organisationId,
      }).lean();
      if (!nextBranch) {
        return Response.json(
          { error: "Selected branch does not belong to your organisation." },
          { status: 404 }
        );
      }
      membership.branchId = nextBranch._id;
      targetBranch = nextBranch;
    }

    if (updates.role) {
      membership.role = updates.role;
      // If permissions weren't explicitly sent while changing role, keep existing unless empty
      if (!updates.permissions && membership.permissions.length === 0) {
        membership.permissions = [...DEFAULT_ROLE_PERMISSIONS[updates.role]];
      }
    }

    if (updates.permissions) {
      membership.permissions = sanitizeStaffPermissions(updates.permissions);
    }

    await membership.save();

    const updatedUser = await updateAuthUserFields(membership.userId, {
      ...(updates.fullName !== undefined ? { name: updates.fullName } : {}),
      ...(updates.phone !== undefined ? { phone: updates.phone } : {}),
      role: membership.role,
      branchIds: [String(membership.branchId)],
      permissions: membership.permissions,
    });

    const meta = extractRequestMeta(request);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: "STAFF_UPDATED",
      targetType: "STAFF_MEMBERSHIP",
      targetId: String(membership._id),
      organizationId: orgId,
      branchId: String(membership.branchId),
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        staffEmail: updatedUser?.email,
        before: previousState,
        after: {
          role: membership.role,
          branchId: String(membership.branchId),
          permissions: membership.permissions,
          fullName: updates.fullName,
          phone: updates.phone,
        },
      },
    });

    return Response.json({
      staff: {
        id: String(membership._id),
        userId: membership.userId,
        fullName: updatedUser?.name ?? "",
        email: updatedUser?.email ?? "",
        phone: updatedUser?.phone ?? "",
        role: membership.role,
        status: membership.status,
        branchId: String(membership.branchId),
        branch: targetBranch
          ? {
              id: String(targetBranch._id),
              name: targetBranch.name,
              code: targetBranch.code,
              status: targetBranch.status,
            }
          : null,
        permissions: membership.permissions,
        updatedAt: membership.updatedAt,
      },
    });
  } catch (error) {
    return handleGuardError(error);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireApiOrgAdmin(request);
    const { id } = await context.params;
    const orgId = session.user.organizationId;

    await connectToDatabase();
    const membership = await loadScopedMembership(orgId, id);
    if (!membership) {
      return Response.json(
        { error: "Staff member not found in your organisation." },
        { status: 404 }
      );
    }

    if (membership.userId === session.user.id) {
      return Response.json(
        { error: "You cannot delete your own account." },
        { status: 400 }
      );
    }

    const user = await findAuthUserById(membership.userId);

    // Revoke invitations, remove membership, and delete Better Auth account + sessions
    await StaffInvitation.deleteMany({
      membershipId: membership._id,
      organisationId: membership.organisationId,
    });
    await OrganisationMembership.deleteOne({ _id: membership._id });

    if (user) {
      await deleteAuthUserRecord(membership.userId);
    }

    const meta = extractRequestMeta(request);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: "STAFF_DELETED",
      targetType: "STAFF_MEMBERSHIP",
      targetId: String(membership._id),
      organizationId: orgId,
      branchId: String(membership.branchId),
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        staffUserId: membership.userId,
        staffEmail: user?.email ?? "unknown",
        staffName: user?.name ?? "unknown",
        role: membership.role,
        previousStatus: membership.status,
      },
    });

    return Response.json({
      success: true,
      message: `${user?.name ?? "Staff member"} has been removed.`,
    });
  } catch (error) {
    return handleGuardError(error);
  }
}
