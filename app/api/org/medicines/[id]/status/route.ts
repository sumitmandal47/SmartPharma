import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiOrgAdmin } from "@/lib/auth/guards";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";
import { updateMedicineStatusSchema } from "@/lib/validations/pharmacy";
import { Medicine } from "@/models/Medicine";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireApiOrgAdmin(request);
    const orgId = session.user.organizationId;
    const orgObjectId = new mongoose.Types.ObjectId(orgId);
    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: "Invalid medicine ID." }, { status: 400 });
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = updateMedicineStatusSchema.safeParse(rawBody);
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
    const medicine = await Medicine.findOne({
      _id: new mongoose.Types.ObjectId(id),
      organizationId: orgObjectId,
    });
    if (!medicine) {
      return Response.json(
        { error: "Medicine not found in your organisation." },
        { status: 404 }
      );
    }

    const previousStatus = medicine.status;
    medicine.status = parsed.data.status;
    medicine.updatedBy = session.user.id;
    await medicine.save();

    const meta = extractRequestMeta(request);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action:
        parsed.data.status === "ARCHIVED"
          ? "MEDICINE_ARCHIVED"
          : parsed.data.status === "DISCONTINUED"
            ? "MEDICINE_DISCONTINUED"
            : "MEDICINE_ACTIVATED",
      targetType: "MEDICINE",
      targetId: String(medicine._id),
      organizationId: orgId,
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        brandName: medicine.brandName,
        previousStatus,
        newStatus: medicine.status,
        source: "ORG",
      },
    });

    return Response.json({
      medicine: {
        id: String(medicine._id),
        brandName: medicine.brandName,
        status: medicine.status,
        updatedAt: medicine.updatedAt,
      },
    });
  } catch (error) {
    return handleGuardError(error);
  }
}
