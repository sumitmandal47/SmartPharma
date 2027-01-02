import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiTenantUser } from "@/lib/auth/guards";
import {
  buildMedicineVisibilityFilter,
  getOrgObjectIdOrThrow,
} from "@/lib/validations/pharmacy";
import { Medicine } from "@/models/Medicine";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireApiTenantUser(request);
    const orgObjectId = getOrgObjectIdOrThrow(session);
    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: "Invalid medicine ID." }, { status: 400 });
    }

    await connectToDatabase();
    const medicine = await Medicine.findOne({
      _id: new mongoose.Types.ObjectId(id),
      status: { $ne: "ARCHIVED" },
      ...buildMedicineVisibilityFilter(orgObjectId),
    }).lean();

    if (!medicine) {
      return Response.json({ error: "Medicine not found." }, { status: 404 });
    }

    return Response.json({
      medicine: {
        id: String(medicine._id),
        brandName: medicine.brandName,
        genericName: medicine.genericName,
        manufacturer: medicine.manufacturer,
        dosageForm: medicine.dosageForm,
        packSize: medicine.packSize,
        salts: medicine.salts,
        schedule: medicine.schedule,
        rxRequired: medicine.rxRequired,
        hsnCode: medicine.hsnCode,
        gstPercent: medicine.gstPercent,
        mrp: medicine.mrp,
        barcode: medicine.barcode ?? null,
        status: medicine.status,
        createdAt: medicine.createdAt,
        updatedAt: medicine.updatedAt,
      },
    });
  } catch (error) {
    return handleGuardError(error);
  }
}
