import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiSuperAdmin } from "@/lib/auth/guards";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";
import {
  createMedicineSchema,
  escapeRegex,
  parsePagination,
} from "@/lib/validations/pharmacy";
import {
  Medicine,
  MEDICINE_SCHEDULES,
  MEDICINE_STATUSES,
  type MedicineSchedule,
  type MedicineStatus,
} from "@/models/Medicine";

function serializeAdminMedicine(m: {
  _id: unknown;
  brandName: string;
  genericName: string;
  manufacturer: string;
  dosageForm: string;
  packSize: string;
  salts: Array<{ name: string; strength: string; unit: string }>;
  schedule: MedicineSchedule;
  rxRequired: boolean;
  hsnCode: string;
  gstPercent: number;
  mrp: number;
  barcode?: string;
  status: MedicineStatus;
  createdBy: string;
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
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
    createdBy: m.createdBy,
    updatedBy: m.updatedBy,
    createdAt: m.createdAt,
    updatedAt: m.updatedAt,
  };
}

export async function GET(request: Request) {
  try {
    await requireApiSuperAdmin(request);

    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") ?? "").trim();
    const rawStatus = (searchParams.get("status") ?? "").trim().toUpperCase();
    const rawSchedule = (searchParams.get("schedule") ?? "").trim().toUpperCase();
    const { page, limit, skip } = parsePagination(searchParams, 25, 100);

    const filter: Record<string, unknown> = {};

    if (rawStatus) {
      if (!(MEDICINE_STATUSES as readonly string[]).includes(rawStatus)) {
        return Response.json(
          {
            error: `Invalid status filter. Allowed values: ${MEDICINE_STATUSES.join(", ")}.`,
          },
          { status: 400 }
        );
      }
      filter.status = rawStatus as MedicineStatus;
    }

    if (rawSchedule) {
      if (!(MEDICINE_SCHEDULES as readonly string[]).includes(rawSchedule)) {
        return Response.json(
          {
            error: `Invalid schedule filter. Allowed values: ${MEDICINE_SCHEDULES.join(", ")}.`,
          },
          { status: 400 }
        );
      }
      filter.schedule = rawSchedule as MedicineSchedule;
    }

    if (q) {
      const regex = new RegExp(escapeRegex(q), "i");
      filter.$or = [
        { brandName: regex },
        { genericName: regex },
        { manufacturer: regex },
        { barcode: regex },
      ];
    }

    await connectToDatabase();

    const [items, total] = await Promise.all([
      Medicine.find(filter)
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Medicine.countDocuments(filter),
    ]);

    return Response.json({
      medicines: items.map(serializeAdminMedicine),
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

export async function POST(request: Request) {
  try {
    const session = await requireApiSuperAdmin(request);

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = createMedicineSchema.safeParse(rawBody);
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
    const data = parsed.data;

    if (data.barcode) {
      const existingBarcode = await Medicine.findOne({
        barcode: data.barcode,
      }).lean();
      if (existingBarcode) {
        return Response.json(
          { error: "A medicine with this barcode already exists." },
          { status: 409 }
        );
      }
    }

    const rxRequired =
      data.rxRequired !== undefined ? data.rxRequired : data.schedule !== "OTC";

    const medicine = await Medicine.create({
      brandName: data.brandName,
      genericName: data.genericName,
      manufacturer: data.manufacturer,
      dosageForm: data.dosageForm,
      packSize: data.packSize,
      salts: data.salts,
      schedule: data.schedule,
      rxRequired,
      hsnCode: data.hsnCode,
      gstPercent: data.gstPercent,
      mrp: data.mrp,
      ...(data.barcode ? { barcode: data.barcode } : {}),
      status: data.status,
      createdBy: session.user.id,
      updatedBy: session.user.id,
    });

    const meta = extractRequestMeta(request);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: "MEDICINE_CREATED",
      targetType: "MEDICINE",
      targetId: String(medicine._id),
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        brandName: medicine.brandName,
        schedule: medicine.schedule,
        mrp: medicine.mrp,
        gstPercent: medicine.gstPercent,
      },
    });

    return Response.json(
      { medicine: serializeAdminMedicine(medicine) },
      { status: 201 }
    );
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      return Response.json(
        { error: "A medicine with this barcode already exists." },
        { status: 409 }
      );
    }
    return handleGuardError(error);
  }
}
