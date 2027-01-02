import { connectToDatabase } from "@/lib/db/mongoose";
import {
  handleGuardError,
  requireApiTenantPermission,
} from "@/lib/auth/guards";
import {
  buildMedicineVisibilityFilter,
  escapeRegex,
  getOrgObjectIdOrThrow,
  parsePagination,
} from "@/lib/validations/pharmacy";
import {
  Medicine,
  MEDICINE_SCHEDULES,
  type MedicineSchedule,
} from "@/models/Medicine";

export async function GET(request: Request) {
  try {
    const session = await requireApiTenantPermission(request, "medicine:search");
    const orgObjectId = getOrgObjectIdOrThrow(session);

    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") ?? "").trim();
    const rawSchedule = (searchParams.get("schedule") ?? "").trim().toUpperCase();
    const { page, limit, skip } = parsePagination(searchParams, 20, 100);

    const clauses: Record<string, unknown>[] = [
      { status: "ACTIVE" },
      buildMedicineVisibilityFilter(orgObjectId),
    ];

    if (rawSchedule) {
      if (!(MEDICINE_SCHEDULES as readonly string[]).includes(rawSchedule)) {
        return Response.json(
          {
            error: `Invalid schedule filter. Allowed values: ${MEDICINE_SCHEDULES.join(", ")}.`,
          },
          { status: 400 }
        );
      }
      clauses.push({ schedule: rawSchedule as MedicineSchedule });
    }

    if (q) {
      const regex = new RegExp(escapeRegex(q), "i");
      clauses.push({
        $or: [
          { brandName: regex },
          { genericName: regex },
          { manufacturer: regex },
        ],
      });
    }

    const filter = clauses.length === 1 ? clauses[0] : { $and: clauses };

    await connectToDatabase();

    const [items, total] = await Promise.all([
      Medicine.find(filter)
        .sort({ brandName: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Medicine.countDocuments(filter),
    ]);

    return Response.json({
      medicines: items.map((m) => ({
        id: String(m._id),
        brandName: m.brandName,
        genericName: m.genericName,
        manufacturer: m.manufacturer,
        dosageForm: m.dosageForm,
        packSize: m.packSize,
        salts: m.salts,
        schedule: m.schedule,
        rxRequired: m.rxRequired,
        hsnCode: m.hsnCode,
        gstPercent: m.gstPercent,
        mrp: m.mrp,
        barcode: m.barcode ?? null,
        status: m.status,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: total > 0 ? Math.ceil(total / limit) : 0,
      },
    });
  } catch (error) {
    return handleGuardError(error);
  }
}

// MedicineIntelligenceSection