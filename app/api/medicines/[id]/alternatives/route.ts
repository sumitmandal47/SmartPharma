import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiTenantUser } from "@/lib/auth/guards";
import {
  buildMedicineVisibilityFilter,
  buildSaltSignature,
  escapeRegex,
  getOrgObjectIdOrThrow,
  round2,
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
    const source = await Medicine.findOne({
      _id: new mongoose.Types.ObjectId(id),
      status: { $ne: "ARCHIVED" },
      ...buildMedicineVisibilityFilter(orgObjectId),
    }).lean();

    if (!source) {
      return Response.json({ error: "Medicine not found." }, { status: 404 });
    }

    if (!source.salts || source.salts.length === 0) {
      return Response.json({
        medicine: {
          id: String(source._id),
          brandName: source.brandName,
          genericName: source.genericName,
          salts: [],
          mrp: source.mrp,
        },
        saltSignature: "",
        alternatives: [],
      });
    }

    const targetSignature = buildSaltSignature(source.salts);

    // Narrow candidates in MongoDB by matching all salt names case-insensitively and same salt count
    const saltNameClauses = source.salts.map((salt) => ({
      "salts.name": new RegExp(`^${escapeRegex(salt.name.trim())}$`, "i"),
    }));

    const candidates = await Medicine.find({
      _id: { $ne: source._id },
      status: "ACTIVE",
      salts: { $size: source.salts.length },
      $and: [buildMedicineVisibilityFilter(orgObjectId), ...saltNameClauses],
    })
      .sort({ mrp: 1, brandName: 1 })
      .lean();

    const alternatives = candidates
      .filter((candidate) => buildSaltSignature(candidate.salts) === targetSignature)
      .map((candidate) => {
        const mrpDifference = round2(source.mrp - candidate.mrp);
        const savingsPercent =
          source.mrp > 0 ? round2((mrpDifference / source.mrp) * 100) : 0;

        return {
          id: String(candidate._id),
          brandName: candidate.brandName,
          genericName: candidate.genericName,
          manufacturer: candidate.manufacturer,
          dosageForm: candidate.dosageForm,
          packSize: candidate.packSize,
          salts: candidate.salts,
          schedule: candidate.schedule,
          rxRequired: candidate.rxRequired,
          hsnCode: candidate.hsnCode,
          gstPercent: candidate.gstPercent,
          mrp: candidate.mrp,
          mrpDifference,
          savingsPercent,
          status: candidate.status,
        };
      });

    return Response.json({
      medicine: {
        id: String(source._id),
        brandName: source.brandName,
        genericName: source.genericName,
        manufacturer: source.manufacturer,
        dosageForm: source.dosageForm,
        packSize: source.packSize,
        salts: source.salts,
        mrp: source.mrp,
      },
      saltSignature: targetSignature,
      alternatives,
    });
  } catch (error) {
    return handleGuardError(error);
  }
}
