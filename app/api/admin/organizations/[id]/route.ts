import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiPermission } from "@/lib/auth/guards";
import { revokeAllUserSessionsByOrg } from "@/lib/auth/user-store";
import { hasPermission } from "@/lib/auth/roles";
import { updateOrganizationSchema } from "@/lib/validations/organization";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";
import { Organization } from "@/models/Organization";
import { Branch } from "@/models/Branch";
import { Subscription } from "@/models/Subscription";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireApiPermission(request, "organizations:read");
    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: "Invalid organization ID." }, { status: 400 });
    }

    await connectToDatabase();
    const org = await Organization.findById(id).lean();
    if (!org) {
      return Response.json({ error: "Organization not found." }, { status: 404 });
    }

    const [branches, subscription] = await Promise.all([
      Branch.find({ organizationId: org._id }).lean(),
      Subscription.findOne({ organizationId: org._id }).lean(),
    ]);

    return Response.json({
      organization: { ...org, id: String(org._id) },
      branches: branches.map((b) => ({ ...b, id: String(b._id) })),
      subscription: subscription ? { ...subscription, id: String(subscription._id) } : null,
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
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: "Invalid organization ID." }, { status: 400 });
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = updateOrganizationSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        {
          error: "Validation failed.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const requiredPerm =
      parsed.data.status !== undefined &&
      Object.keys(parsed.data).length === 1
        ? "organizations:suspend"
        : "organizations:update";

    const session = await requireApiPermission(request, requiredPerm);
    if (
      parsed.data.status !== undefined &&
      !hasPermission(
        session.user.role,
        session.user.permissions,
        "organizations:suspend"
      )
    ) {
      return Response.json(
        { error: "Missing required permission: organizations:suspend" },
        { status: 403 }
      );
    }

    await connectToDatabase();
    const org = await Organization.findById(id);
    if (!org) {
      return Response.json({ error: "Organization not found." }, { status: 404 });
    }

    if (parsed.data.companyName !== undefined)
      org.companyName = parsed.data.companyName;
    if (parsed.data.businessEmail !== undefined)
      org.businessEmail = parsed.data.businessEmail;
    if (parsed.data.phone !== undefined) org.phone = parsed.data.phone;
    if (parsed.data.gstNumber !== undefined) {
      org.gstNumber = parsed.data.gstNumber || undefined;
    }
    if (parsed.data.status !== undefined) org.status = parsed.data.status;

    await org.save();

    if (parsed.data.status === "SUSPENDED") {
      await revokeAllUserSessionsByOrg(String(org._id));
    }

    const meta = extractRequestMeta(request);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action:
        parsed.data.status === "SUSPENDED"
          ? "ORGANIZATION_SUSPENDED"
          : parsed.data.status === "ACTIVE"
            ? "ORGANIZATION_REACTIVATED"
            : "ORGANIZATION_UPDATED",
      targetType: "ORGANIZATION",
      targetId: String(org._id),
      organizationId: String(org._id),
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        updatedFields: Object.keys(parsed.data),
        status: org.status,
      },
    });

    return Response.json({
      organization: {
        id: String(org._id),
        companyName: org.companyName,
        businessEmail: org.businessEmail,
        phone: org.phone,
        gstNumber: org.gstNumber ?? null,
        status: org.status,
      },
    });
  } catch (error) {
    return handleGuardError(error);
  }
}
