import {
  handleGuardError,
  requireApiSuperAdmin,
} from "@/lib/auth/guards";
import {
  findAuthUserById,
  updateAuthUserFields,
} from "@/lib/auth/user-store";
import { sanitizeAssignablePermissions } from "@/lib/auth/roles";
import { updateAdminSchema } from "@/lib/validations/admin";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireApiSuperAdmin(request);
    const { id } = await context.params;

    const target = await findAuthUserById(id);
    if (!target) {
      return Response.json({ error: "Admin account not found." }, { status: 404 });
    }

    if (target.role === "SUPER_ADMIN") {
      return Response.json(
        { error: "Super Admin account cannot be modified through this endpoint." },
        { status: 403 }
      );
    }

    if (target.role !== "ADMIN") {
      return Response.json(
        { error: "Target user is not a platform Admin account." },
        { status: 400 }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = updateAdminSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        {
          error: "Validation failed.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const updates: Parameters<typeof updateAuthUserFields>[1] = {};
    if (parsed.data.fullName !== undefined) updates.name = parsed.data.fullName;
    if (parsed.data.phone !== undefined) updates.phone = parsed.data.phone;
    if (parsed.data.status !== undefined) {
      if (parsed.data.status === "ACTIVE" && !target.emailVerified) {
        return Response.json(
          {
            error:
              "This Admin has not completed password setup yet. Resend the invitation instead.",
          },
          { status: 409 }
        );
      }
      updates.status = parsed.data.status;
    }
    if (parsed.data.permissions !== undefined) {
      updates.permissions = sanitizeAssignablePermissions(
        parsed.data.permissions
      );
    }

    const updated = await updateAuthUserFields(target.id, updates);

    const action =
      parsed.data.status === "SUSPENDED"
        ? "ADMIN_SUSPENDED"
        : parsed.data.status === "ACTIVE"
          ? "ADMIN_REACTIVATED"
          : "ADMIN_UPDATED";

    const meta = extractRequestMeta(request);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action,
      targetType: "USER",
      targetId: target.id,
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        email: target.email,
        updatedFields: Object.keys(updates),
        status: updated?.status,
        permissions: updated?.permissions,
      },
    });

    return Response.json({ user: updated });
  } catch (error) {
    return handleGuardError(error);
  }
}
