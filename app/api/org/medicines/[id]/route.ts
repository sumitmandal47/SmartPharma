import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiOrgAdmin } from "@/lib/auth/guards";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";
import { updateMedicineSchema } from "@/lib/validations/pharmacy";
import { Medicine } from "@/models/Medicine";

export async function GET(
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

    await connectToDatabase();
    const medicine = await Medicine.findOne({
      _id: new mongoose.Types.ObjectId(id),
      organizationId: orgObjectId,
    }).lean();

    if (!medicine) {
      return Response.json(
        { error: "Medicine not found in your organisation." },
        { status: 404 }
      );
    }

    return Response.json({
      medicine: {
        id: String(medicine._id),
        brandName: medicine.brandName,
        genericName: medicine.genericName,
        manufacturer: medicine.manufacturer,
        dosageForm: medicine.dosageForm,
        packSize: medicine.packSize,
        salts: medicine.salts ?? [],
        schedule: medicine.schedule,
        rxRequired: medicine.rxRequired,
        hsnCode: medicine.hsnCode,
        gstPercent: medicine.gstPercent,
        mrp: medicine.mrp,
        barcode: medicine.barcode ?? null,
        status: medicine.status,
        source: "ORG" as const,
        editable: true,
        createdAt: medicine.createdAt,
        updatedAt: medicine.updatedAt,
      },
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

    const parsed = updateMedicineSchema.safeParse(rawBody);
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
    // Strictly enforce tenant ownership: Org Admins can only edit their own medicines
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

    const data = parsed.data;

    if (data.barcode !== undefined && data.barcode !== null) {
      const existingBarcode = await Medicine.findOne({
        _id: { $ne: medicine._id },
        barcode: data.barcode,
      }).lean();
      if (existingBarcode) {
        return Response.json(
          { error: "Another medicine with this barcode already exists." },
          { status: 409 }
        );
      }
    }

    if (data.brandName !== undefined) medicine.brandName = data.brandName;
    if (data.genericName !== undefined) medicine.genericName = data.genericName;
    if (data.manufacturer !== undefined)
      medicine.manufacturer = data.manufacturer;
    if (data.dosageForm !== undefined) medicine.dosageForm = data.dosageForm;
    if (data.packSize !== undefined) medicine.packSize = data.packSize;
    if (data.salts !== undefined) medicine.salts = data.salts;
    if (data.schedule !== undefined) {
      medicine.schedule = data.schedule;
      if (data.rxRequired === undefined) {
        medicine.rxRequired = data.schedule !== "OTC";
      }
    }
    if (data.rxRequired !== undefined) medicine.rxRequired = data.rxRequired;
    if (data.hsnCode !== undefined) medicine.hsnCode = data.hsnCode;
    if (data.gstPercent !== undefined) medicine.gstPercent = data.gstPercent;
    if (data.mrp !== undefined) medicine.mrp = data.mrp;
    if (data.barcode !== undefined) {
      medicine.barcode = data.barcode === null ? undefined : data.barcode;
    }
    medicine.updatedBy = session.user.id;

    await medicine.save();

    const meta = extractRequestMeta(request);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: "MEDICINE_UPDATED",
      targetType: "MEDICINE",
      targetId: String(medicine._id),
      organizationId: orgId,
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        updatedFields: Object.keys(data),
        source: "ORG",
      },
    });

    return Response.json({
      medicine: {
        id: String(medicine._id),
        brandName: medicine.brandName,
        genericName: medicine.genericName,
        manufacturer: medicine.manufacturer,
        dosageForm: medicine.dosageForm,
        packSize: medicine.packSize,
        salts: medicine.salts ?? [],
        schedule: medicine.schedule,
        rxRequired: medicine.rxRequired,
        hsnCode: medicine.hsnCode,
        gstPercent: medicine.gstPercent,
        mrp: medicine.mrp,
        barcode: medicine.barcode ?? null,
        status: medicine.status,
        source: "ORG" as const,
        editable: true,
        createdAt: medicine.createdAt,
        updatedAt: medicine.updatedAt,
      },
    });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      return Response.json(
        { error: "Another medicine with this barcode already exists." },
        { status: 409 }
      );
    }
    return handleGuardError(error);
  }
}
