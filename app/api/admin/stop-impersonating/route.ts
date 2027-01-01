import { getAuth } from "@/lib/auth/auth";
import { getRawImpersonationSession } from "@/lib/auth/guards";
import { findAuthUserById } from "@/lib/auth/user-store";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";

export async function POST(request: Request) {
  const meta = extractRequestMeta(request);

  try {
    const rawImp = await getRawImpersonationSession(request.headers);
    if (!rawImp) {
      return Response.json(
        { error: "No active impersonation session found." },
        { status: 400 }
      );
    }

    const [superAdminUser, targetAdminUser] = await Promise.all([
      findAuthUserById(rawImp.impersonatedBy),
      findAuthUserById(rawImp.targetUserId),
    ]);

    const auth = await getAuth();
    const stopResponse = await auth.api.stopImpersonating({
      headers: request.headers,
      asResponse: true,
    });

    if (!stopResponse.ok) {
      const errBody = (await stopResponse.json().catch(() => null)) as {
        message?: string;
        error?: string;
      } | null;
      return Response.json(
        {
          error:
            errBody?.message ||
            errBody?.error ||
            "Unable to restore the Super Admin session.",
        },
        { status: stopResponse.status }
      );
    }

    const endedAt = new Date();
    const durationSeconds = Math.max(
      0,
      Math.round((endedAt.getTime() - rawImp.startedAt.getTime()) / 1000)
    );

    await recordAuditLog({
      actorId: rawImp.impersonatedBy,
      actorEmail: superAdminUser?.email ?? "unknown",
      actorRole: superAdminUser?.role ?? "SUPER_ADMIN",
      action: "ADMIN_IMPERSONATION_ENDED",
      targetType: "USER",
      targetId: rawImp.targetUserId,
      organizationId: targetAdminUser?.organizationId,
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        superAdminId: rawImp.impersonatedBy,
        superAdminEmail: superAdminUser?.email ?? null,
        targetAdminId: rawImp.targetUserId,
        targetAdminName: targetAdminUser?.name ?? null,
        targetAdminEmail: targetAdminUser?.email ?? null,
        startedAt: rawImp.startedAt.toISOString(),
        endedAt: endedAt.toISOString(),
        durationSeconds,
      },
    });

    const response = Response.json({
      success: true,
      redirectTo: "/super-admin/dashboard/admins",
    });

    for (const cookie of stopResponse.headers.getSetCookie()) {
      response.headers.append("set-cookie", cookie);
    }

    return response;
  } catch (error) {
    console.error(
      "[api/admin/stop-impersonating] Error:",
      error instanceof Error ? error.message : "unknown error"
    );
    return Response.json(
      { error: "Failed to exit impersonation session." },
      { status: 500 }
    );
  }
}
