import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiPermission } from "@/lib/auth/guards";
import { AuditLog } from "@/models/AuditLog";

export async function GET(request: Request) {
  try {
    await requireApiPermission(request, "audit:read");
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action")?.trim();
    const outcome = searchParams.get("outcome")?.trim();
    const limitParam = Number(searchParams.get("limit") || 50);
    const limit = Number.isFinite(limitParam)
      ? Math.min(Math.max(limitParam, 1), 200)
      : 50;

    const filter: Record<string, unknown> = {};
    if (action) filter.action = { $regex: action.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    if (outcome && ["SUCCESS", "FAILURE", "DENIED"].includes(outcome)) {
      filter.outcome = outcome;
    }

    const logs = await AuditLog.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return Response.json({
      logs: logs.map((log) => ({
        id: String(log._id),
        actorId: log.actorId ?? null,
        actorEmail: log.actorEmail ?? "system",
        actorRole: log.actorRole ?? "SYSTEM",
        action: log.action,
        targetType: log.targetType,
        targetId: log.targetId ?? null,
        organizationId: log.organizationId ? String(log.organizationId) : null,
        outcome: log.outcome,
        ipAddress: log.ipAddress ?? null,
        metadata: log.metadata ?? null,
        createdAt: log.createdAt,
      })),
    });
  } catch (error) {
    return handleGuardError(error);
  }
}
