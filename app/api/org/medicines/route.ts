import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiOrgAdmin } from "@/lib/auth/guards";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";
import {
  buildMedicineVisibilityFilter,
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

function serializeOrgMedicine(
  m: {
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
    organizationId?: unknown;
    status: MedicineStatus;
    createdAt: Date;
    updatedAt: Date;
  },
  orgId: string
) {
  const ownerOrgId = m.organizationId ? String(m.organizationId) : null;
  return {
    id: String(m._id),
    brandName: m.brandName,
    genericName: m.genericName,
    manufacturer: m.manufacturer,
    dosageForm: m.dosageForm,
    packSize: m.packSize,
    salts: m.salts ?? [],
    schedule: m.schedule,
    rxRequired: m.rxRequired,
    hsnCode: m.hsnCode,
    gstPercent: m.gstPercent,
    mrp: m.mrp,
    barcode: m.barcode ?? null,
    status: m.status,
    source: ownerOrgId === orgId ? ("ORG" as const) : ("MASTER" as const),
    editable: ownerOrgId === orgId,
    createdAt: m.createdAt,
    updatedAt: m.updatedAt,
  };
}

export async function GET(request: Request) {
  try {
    const session = await requireApiOrgAdmin(request);
    const orgId = session.user.organizationId;
    const orgObjectId = new mongoose.Types.ObjectId(orgId);

    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") ?? "").trim();
    const rawStatus = (searchParams.get("status") ?? "").trim().toUpperCase();
    const rawSchedule = (searchParams.get("schedule") ?? "").trim().toUpperCase();
    const rawScope = (searchParams.get("scope") ?? "org").trim().toLowerCase();
    const { page, limit, skip } = parsePagination(searchParams, 20, 100);

    const clauses: Record<string, unknown>[] = [];

    if (rawScope === "master") {
      clauses.push({
        $or: [{ organizationId: { $exists: false } }, { organizationId: null }],
      });
    } else if (rawScope === "all") {
      clauses.push(buildMedicineVisibilityFilter(orgObjectId));
    } else {
      clauses.push({ organizationId: orgObjectId });
    }

    if (rawStatus) {
      if (!(MEDICINE_STATUSES as readonly string[]).includes(rawStatus)) {
        return Response.json(
          {
            error: `Invalid status filter. Allowed values: ${MEDICINE_STATUSES.join(", ")}.`,
          },
          { status: 400 }
        );
      }
      clauses.push({ status: rawStatus as MedicineStatus });
    } else if (rawScope === "master") {
      // Master catalog shows active items by default unless explicitly filtered
      clauses.push({ status: "ACTIVE" });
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
      clauses.push({ schedule: rawSchedule as MedicineSchedule });
    }

    if (q) {
      const regex = new RegExp(escapeRegex(q), "i");
      clauses.push({
        $or: [
          { brandName: regex },
          { genericName: regex },
          { manufacturer: regex },
          { barcode: regex },
          { hsnCode: regex },
        ],
      });
    }

    const filter = clauses.length === 1 ? clauses[0] : { $and: clauses };

    await connectToDatabase();

    const [items, total, orgTotal, orgActive, orgRxRequired, orgInactive] =
      await Promise.all([
        Medicine.find(filter)
          .sort({ updatedAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        Medicine.countDocuments(filter),
        Medicine.countDocuments({ organizationId: orgObjectId }),
        Medicine.countDocuments({
          organizationId: orgObjectId,
          status: "ACTIVE",
        }),
        Medicine.countDocuments({
          organizationId: orgObjectId,
          rxRequired: true,
        }),
        Medicine.countDocuments({
          organizationId: orgObjectId,
          status: { $in: ["DISCONTINUED", "ARCHIVED"] },
        }),
      ]);

    return Response.json({
      medicines: items.map((m) => serializeOrgMedicine(m, orgId)),
      summary: {
        totalOrg: orgTotal,
        activeOrg: orgActive,
        rxRequiredOrg: orgRxRequired,
        inactiveOrg: orgInactive,
      },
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
    const session = await requireApiOrgAdmin(request);
    const orgId = session.user.organizationId;
    const orgObjectId = new mongoose.Types.ObjectId(orgId);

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
      organizationId: orgObjectId,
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
      organizationId: orgId,
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        brandName: medicine.brandName,
        schedule: medicine.schedule,
        mrp: medicine.mrp,
        gstPercent: medicine.gstPercent,
        source: "ORG",
      },
    });

    return Response.json(
      { medicine: serializeOrgMedicine(medicine, orgId) },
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
