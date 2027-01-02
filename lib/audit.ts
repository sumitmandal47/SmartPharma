import { connectToDatabase } from "@/lib/db/mongoose";
import { AuditLog } from "@/models/AuditLog";
import mongoose from "mongoose";

const REDACTED_KEYS = new Set([
  "password",
  "confirmPassword",
  "token",
  "rawToken",
  "secret",
  "authorization",
  "cookie",
  "super_admin_password",
  "better_auth_secret",
]);

function sanitizeMetadata(
  input?: Record<string, unknown>
): Record<string, unknown> | undefined {
  if (!input) return undefined;
  const output: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (REDACTED_KEYS.has(key.toLowerCase())) {
      output[key] = "[REDACTED]";
      continue;
    }
    if (value && typeof value === "object" && !Array.isArray(value)) {
      output[key] = sanitizeMetadata(value as Record<string, unknown>);
    } else {
      output[key] = value;
    }
  }
  return output;
}

export interface AuditEventInput {
  actorId?: string;
  actorEmail?: string;
  actorRole?: string;
  action: string;
  targetType: string;
  targetId?: string;
  organizationId?: string;
  branchId?: string;
  outcome?: "SUCCESS" | "FAILURE" | "DENIED";
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
}

export async function recordAuditLog(event: AuditEventInput): Promise<void> {
  try {
    await connectToDatabase();
    const orgId =
      event.organizationId && mongoose.Types.ObjectId.isValid(event.organizationId)
        ? new mongoose.Types.ObjectId(event.organizationId)
        : undefined;
    const branchId =
      event.branchId && mongoose.Types.ObjectId.isValid(event.branchId)
        ? new mongoose.Types.ObjectId(event.branchId)
        : undefined;

    await AuditLog.create({
      actorId: event.actorId,
      actorEmail: event.actorEmail,
      actorRole: event.actorRole,
      action: event.action,
      targetType: event.targetType,
      targetId: event.targetId,
      organizationId: orgId,
      branchId,
      outcome: event.outcome ?? "SUCCESS",
      ipAddress: event.ipAddress,
      userAgent: event.userAgent?.slice(0, 300),
      metadata: sanitizeMetadata(event.metadata),
    });
  } catch (err) {
    // Audit failures should be surfaced to server logs without crashing auth responses
    console.error("[audit] Failed to write audit log:", err instanceof Error ? err.message : "unknown error");
  }
}

export function extractRequestMeta(request?: Request): {
  ipAddress?: string;
  userAgent?: string;
} {
  if (!request) return {};
  const forwarded = request.headers.get("x-forwarded-for");
  const ipAddress = forwarded
    ? forwarded.split(",")[0]?.trim()
    : request.headers.get("x-real-ip")?.trim() || undefined;
  const userAgent = request.headers.get("user-agent") || undefined;
  return { ipAddress, userAgent };
}
