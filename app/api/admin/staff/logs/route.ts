import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiOrgAdmin } from "@/lib/auth/guards";
import { AuditLog } from "@/models/AuditLog";

export async function GET(request: Request) {
  try {
    const session = await requireApiOrgAdmin(request);
    const orgId = session.user.organizationId;

    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action")?.trim();
    const limitParam = Number(searchParams.get("limit") || 80);
    const limit = Number.isFinite(limitParam)
      ? Math.min(Math.max(limitParam, 1), 200)
      : 80;

    await connectToDatabase();

    const filter: Record<string, unknown> = {
      organizationId: new mongoose.Types.ObjectId(orgId),
    };

    if (action) {
      filter.action = {
        $regex: action.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        $options: "i",
      };
    }

    const logs = await AuditLog.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return Response.json({
      logs: logs.map((log) => ({
        id: String(log._id),
        actorEmail: log.actorEmail ?? "system",
        actorRole: log.actorRole ?? "",
        action: log.action,
        targetType: log.targetType,
        targetId: log.targetId ?? null,
        branchId: log.branchId ? String(log.branchId) : null,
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
