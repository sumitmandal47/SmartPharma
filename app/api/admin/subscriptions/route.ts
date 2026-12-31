import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiPermission } from "@/lib/auth/guards";
import { Subscription } from "@/models/Subscription";
import { Organization } from "@/models/Organization";

export async function GET(request: Request) {
  try {
    await requireApiPermission(request, "subscriptions:read");
    await connectToDatabase();

    const [subscriptions, organizations] = await Promise.all([
      Subscription.find().sort({ createdAt: -1 }).lean(),
      Organization.find({}, { companyName: 1, businessEmail: 1, status: 1 }).lean(),
    ]);

    const orgMap = new Map(organizations.map((o) => [String(o._id), o]));

    return Response.json({
      subscriptions: subscriptions.map((sub) => {
        const org = orgMap.get(String(sub.organizationId));
        return {
          id: String(sub._id),
          organizationId: String(sub.organizationId),
          organizationName: org?.companyName ?? "Unknown Organization",
          organizationEmail: org?.businessEmail ?? "",
          organizationStatus: org?.status ?? "UNKNOWN",
          plan: sub.plan,
          status: sub.status,
          billingCycle: sub.billingCycle,
          maxBranches: sub.maxBranches,
          maxUsers: sub.maxUsers,
          trialEndsAt: sub.trialEndsAt ?? null,
          currentPeriodStart: sub.currentPeriodStart,
          currentPeriodEnd: sub.currentPeriodEnd,
          notes: sub.notes ?? "",
          updatedAt: sub.updatedAt,
        };
      }),
    });
  } catch (error) {
    return handleGuardError(error);
  }
}
