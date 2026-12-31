import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiPermission } from "@/lib/auth/guards";
import { updateSubscriptionSchema } from "@/lib/validations/organization";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";
import { Subscription } from "@/models/Subscription";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireApiPermission(request, "subscriptions:manage");
    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: "Invalid subscription ID." }, { status: 400 });
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = updateSubscriptionSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        {
          error: "Validation failed.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const sub = await Subscription.findById(id);
    if (!sub) {
      return Response.json({ error: "Subscription not found." }, { status: 404 });
    }

    if (parsed.data.plan !== undefined) sub.plan = parsed.data.plan;
    if (parsed.data.status !== undefined) sub.status = parsed.data.status;
    if (parsed.data.billingCycle !== undefined)
      sub.billingCycle = parsed.data.billingCycle;
    if (parsed.data.maxBranches !== undefined)
      sub.maxBranches = parsed.data.maxBranches;
    if (parsed.data.maxUsers !== undefined) sub.maxUsers = parsed.data.maxUsers;
    if (parsed.data.currentPeriodEnd !== undefined)
      sub.currentPeriodEnd = new Date(parsed.data.currentPeriodEnd);
    if (parsed.data.notes !== undefined) sub.notes = parsed.data.notes;
    sub.updatedByUserId = session.user.id;

    await sub.save();

    const meta = extractRequestMeta(request);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: "SUBSCRIPTION_UPDATED",
      targetType: "SUBSCRIPTION",
      targetId: String(sub._id),
      organizationId: String(sub.organizationId),
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        plan: sub.plan,
        status: sub.status,
        billingCycle: sub.billingCycle,
        maxBranches: sub.maxBranches,
        maxUsers: sub.maxUsers,
      },
    });

    return Response.json({
      subscription: {
        id: String(sub._id),
        organizationId: String(sub.organizationId),
        plan: sub.plan,
        status: sub.status,
        billingCycle: sub.billingCycle,
        maxBranches: sub.maxBranches,
        maxUsers: sub.maxUsers,
        currentPeriodEnd: sub.currentPeriodEnd,
        notes: sub.notes ?? "",
      },
    });
  } catch (error) {
    return handleGuardError(error);
  }
}
