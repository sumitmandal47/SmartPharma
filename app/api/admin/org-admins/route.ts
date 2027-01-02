import mongoose from "mongoose";
import { connectToDatabase, getMongoDb } from "@/lib/db/mongoose";
import { handleGuardError, requireApiSuperAdmin } from "@/lib/auth/guards";
import { listOrganizationAdminUsers } from "@/lib/auth/user-store";
import { Organization } from "@/models/Organization";
import { Branch } from "@/models/Branch";
import { Subscription } from "@/models/Subscription";
import { Invitation } from "@/models/Invitation";

export async function GET(request: Request) {
  try {
    await requireApiSuperAdmin(request);
    await connectToDatabase();
    const { db } = await getMongoDb();

    const admins = await listOrganizationAdminUsers();
    const orgIds = Array.from(
      new Set(
        admins
          .map((a) => a.organizationId)
          .filter(
            (id): id is string =>
              typeof id === "string" && mongoose.Types.ObjectId.isValid(id)
          )
      )
    ).map((id) => new mongoose.Types.ObjectId(id));

    const [orgs, branches, subscriptions, pendingInvites, staffCounts] =
      await Promise.all([
        Organization.find({ _id: { $in: orgIds } }).lean(),
        Branch.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
          { $match: { organizationId: { $in: orgIds } } },
          { $group: { _id: "$organizationId", count: { $sum: 1 } } },
        ]),
        Subscription.find({ organizationId: { $in: orgIds } }).lean(),
        Invitation.find({
          organizationId: { $in: orgIds },
          type: "ORG_ADMIN_INVITE",
          status: "PENDING",
        })
          .sort({ createdAt: -1 })
          .lean(),
        db
          .collection("user")
          .aggregate<{ _id: string; count: number }>([
            {
              $match: {
                organizationId: { $in: orgIds.map(String) },
                role: {
                  $in: ["BRANCH_MANAGER", "PHARMACIST", "SALES_STAFF", "STAFF"],
                },
              },
            },
            { $group: { _id: "$organizationId", count: { $sum: 1 } } },
          ])
          .toArray(),
      ]);

    const orgMap = new Map(orgs.map((o) => [String(o._id), o]));
    const branchCountMap = new Map(
      branches.map((b) => [String(b._id), b.count])
    );
    const staffCountMap = new Map(
      staffCounts.map((s) => [String(s._id), s.count])
    );
    const subMap = new Map(
      subscriptions.map((s) => [String(s.organizationId), s])
    );
    const inviteMap = new Map<string, (typeof pendingInvites)[number]>();
    for (const inv of pendingInvites) {
      const key = String(inv.organizationId);
      if (!inviteMap.has(key)) inviteMap.set(key, inv);
    }

    const items = admins.map((admin) => {
      const org = admin.organizationId ? orgMap.get(admin.organizationId) : null;
      const sub = admin.organizationId ? subMap.get(admin.organizationId) : null;
      const inv = admin.organizationId
        ? inviteMap.get(admin.organizationId)
        : null;
      const isBlocked =
        admin.status === "SUSPENDED" &&
        Boolean(admin.blockReason && admin.blockReason.trim());

      return {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        emailVerified: admin.emailVerified,
        role: admin.role,
        status: admin.status,
        displayStatus: isBlocked ? "BLOCKED" : admin.status,
        phone: admin.phone ?? "",
        organizationId: admin.organizationId ?? null,
        blockReason: admin.blockReason ?? null,
        blockedAt: admin.blockedAt ?? null,
        blockedBy: admin.blockedBy ?? null,
        blockedByEmail: admin.blockedByEmail ?? null,
        unblockedAt: admin.unblockedAt ?? null,
        unblockedBy: admin.unblockedBy ?? null,
        unblockedByEmail: admin.unblockedByEmail ?? null,
        createdAt: admin.createdAt ?? null,
        updatedAt: admin.updatedAt ?? null,
        organization: org
          ? {
              id: String(org._id),
              companyName: org.companyName,
              slug: org.slug,
              businessEmail: org.businessEmail,
              phone: org.phone,
              gstNumber: org.gstNumber ?? null,
              address: org.address,
              status: org.status,
              branchCount: branchCountMap.get(String(org._id)) ?? 0,
              staffCount: staffCountMap.get(String(org._id)) ?? 0,
              subscription: sub
                ? {
                    plan: sub.plan,
                    status: sub.status,
                    billingCycle: sub.billingCycle,
                  }
                : null,
            }
          : null,
        pendingInvitation: inv
          ? {
              id: String(inv._id),
              email: inv.email,
              expiresAt: inv.expiresAt,
            }
          : null,
      };
    });

    const summary = {
      total: items.length,
      active: items.filter((a) => a.status === "ACTIVE").length,
      pending: items.filter((a) => a.status === "PENDING_INVITATION").length,
      blocked: items.filter((a) => a.status === "SUSPENDED").length,
    };

    return Response.json({ admins: items, summary });
  } catch (error) {
    return handleGuardError(error);
  }
}
