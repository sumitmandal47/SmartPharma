import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiPlatformRole } from "@/lib/auth/guards";
import { countUsersByFilter } from "@/lib/auth/user-store";
import { hasPermission } from "@/lib/auth/roles";
import { Organization } from "@/models/Organization";
import { Branch } from "@/models/Branch";
import { Subscription } from "@/models/Subscription";
import { Invitation } from "@/models/Invitation";
import { AuditLog } from "@/models/AuditLog";

export async function GET(request: Request) {
  try {
    const session = await requireApiPlatformRole(request);
    await connectToDatabase();

    const canReadOrgs = hasPermission(
      session.user.role,
      session.user.permissions,
      "organizations:read"
    );
    const canReadSubs = hasPermission(
      session.user.role,
      session.user.permissions,
      "subscriptions:read"
    );
    const canReadAudit = hasPermission(
      session.user.role,
      session.user.permissions,
      "audit:read"
    );
    const canManageAdmins = session.user.role === "SUPER_ADMIN";

    const [
      totalOrganizations,
      activeOrganizations,
      suspendedOrganizations,
      totalBranches,
      activeSubscriptions,
      trialSubscriptions,
      platformAdmins,
      pendingInvitations,
      recentAuditLogs,
    ] = await Promise.all([
      canReadOrgs ? Organization.countDocuments() : Promise.resolve(null),
      canReadOrgs
        ? Organization.countDocuments({ status: "ACTIVE" })
        : Promise.resolve(null),
      canReadOrgs
        ? Organization.countDocuments({ status: "SUSPENDED" })
        : Promise.resolve(null),
      canReadOrgs ? Branch.countDocuments() : Promise.resolve(null),
      canReadSubs
        ? Subscription.countDocuments({ status: "ACTIVE" })
        : Promise.resolve(null),
      canReadSubs
        ? Subscription.countDocuments({ status: "TRIALING" })
        : Promise.resolve(null),
      canManageAdmins
        ? countUsersByFilter({ role: "ADMIN" })
        : Promise.resolve(null),
      canManageAdmins || canReadOrgs
        ? Invitation.countDocuments({
            status: "PENDING",
            expiresAt: { $gt: new Date() },
          })
        : Promise.resolve(null),
      canReadAudit
        ? AuditLog.find().sort({ createdAt: -1 }).limit(8).lean()
        : Promise.resolve([]),
    ]);

    return Response.json({
      stats: {
        totalOrganizations,
        activeOrganizations,
        suspendedOrganizations,
        totalBranches,
        activeSubscriptions,
        trialSubscriptions,
        platformAdmins,
        pendingInvitations,
      },
      recentAuditLogs: recentAuditLogs.map((log) => ({
        id: String(log._id),
        action: log.action,
        actorEmail: log.actorEmail ?? "system",
        actorRole: log.actorRole ?? "SYSTEM",
        targetType: log.targetType,
        targetId: log.targetId ?? null,
        outcome: log.outcome,
        createdAt: log.createdAt,
      })),
    });
  } catch (error) {
    return handleGuardError(error);
  }
}
