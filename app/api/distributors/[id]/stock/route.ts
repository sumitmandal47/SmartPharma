import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { handleGuardError, requireApiTenantUser } from "@/lib/auth/guards";
import {
  computeNetRatePerUnit,
  formatSchemeLabel,
  parsePagination,
} from "@/lib/validations/pharmacy";
import { DistributorStock } from "@/models/DistributorStock";
import { Medicine } from "@/models/Medicine";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireApiTenantUser(request);
    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json(
        { error: "Invalid distributor ID." },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(request.url);
    const medicineIdParam = (searchParams.get("medicineId") ?? "").trim();
    const minExpiryMonthsParam = searchParams.get("minExpiryMonths");
    const inStockOnly = searchParams.get("inStockOnly") !== "false";
    const { page, limit, skip } = parsePagination(searchParams, 50, 100);

    const query: Record<string, unknown> = {
      distributorId: new mongoose.Types.ObjectId(id),
    };

    if (medicineIdParam) {
      if (!mongoose.Types.ObjectId.isValid(medicineIdParam)) {
        return Response.json(
          { error: "Invalid medicineId query parameter." },
          { status: 400 }
        );
      }
      query.medicineId = new mongoose.Types.ObjectId(medicineIdParam);
    }

    let minExpiryMonths = 0;
    if (minExpiryMonthsParam !== null && minExpiryMonthsParam.trim() !== "") {
      const parsedMonths = Number(minExpiryMonthsParam);
      if (!Number.isFinite(parsedMonths) || parsedMonths < 0) {
        return Response.json(
          { error: "minExpiryMonths must be a non-negative number." },
          { status: 400 }
        );
      }
      minExpiryMonths = parsedMonths;
    }

    const cutoffDate = new Date();
    if (minExpiryMonths > 0) {
      const wholeMonths = Math.floor(minExpiryMonths);
      const extraDays = Math.round((minExpiryMonths - wholeMonths) * 30);
      cutoffDate.setMonth(cutoffDate.getMonth() + wholeMonths);
      if (extraDays > 0) {
        cutoffDate.setDate(cutoffDate.getDate() + extraDays);
      }
    }

    await connectToDatabase();

    const stockDocs = await DistributorStock.find(query)
      .sort({ lastSyncedAt: -1 })
      .lean();

    const filteredDocs = stockDocs
      .map((doc) => {
        const eligibleBatches = doc.batches
          .filter((batch) => {
            if (inStockOnly && batch.availableQty <= 0) return false;
            return new Date(batch.expiryDate).getTime() >= cutoffDate.getTime();
          })
          .sort(
            (a, b) =>
              new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime()
          )
          .map((batch) => {
            const scheme = batch.scheme
              ? {
                  label: batch.scheme.label ?? formatSchemeLabel(batch.scheme) ?? null,
                  buyQty: batch.scheme.buyQty ?? 0,
                  freeQty: batch.scheme.freeQty ?? 0,
                  discountPercent: batch.scheme.discountPercent ?? 0,
                }
              : null;

            return {
              batchNumber: batch.batchNumber,
              expiryDate: batch.expiryDate,
              availableQty: batch.availableQty,
              minOrderQty: batch.minOrderQty,
              maxOrderQty: batch.maxOrderQty ?? null,
              mrp: batch.mrp,
              ptr: batch.ptr,
              pts: batch.pts ?? null,
              gstPercent: batch.gstPercent,
              scheme,
              netRatePerUnit: computeNetRatePerUnit(batch.ptr, batch.scheme),
            };
          });

        return {
          stockId: String(doc._id),
          distributorId: String(doc.distributorId),
          medicineId: String(doc.medicineId),
          lastSyncedAt: doc.lastSyncedAt,
          totalAvailableQty: eligibleBatches.reduce(
            (sum, b) => sum + b.availableQty,
            0
          ),
          batches: eligibleBatches,
        };
      })
      .filter((item) => item.batches.length > 0);

    const total = filteredDocs.length;
    const pagedDocs = filteredDocs.slice(skip, skip + limit);

    const medIds = pagedDocs.map(
      (item) => new mongoose.Types.ObjectId(item.medicineId)
    );
    const medicines =
      medIds.length > 0
        ? await Medicine.find({ _id: { $in: medIds } })
            .select(
              "brandName genericName manufacturer dosageForm packSize schedule rxRequired hsnCode status"
            )
            .lean()
        : [];
    const medMap = new Map(medicines.map((m) => [String(m._id), m]));

    return Response.json({
      distributorId: id,
      minExpiryMonths,
      cutoffDate: cutoffDate.toISOString(),
      stock: pagedDocs.map((item) => {
        const med = medMap.get(item.medicineId);
        return {
          ...item,
          medicine: med
            ? {
                id: String(med._id),
                brandName: med.brandName,
                genericName: med.genericName,
                manufacturer: med.manufacturer,
                dosageForm: med.dosageForm,
                packSize: med.packSize,
                schedule: med.schedule,
                rxRequired: med.rxRequired,
                hsnCode: med.hsnCode,
                status: med.status,
              }
            : null,
        };
      }),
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
