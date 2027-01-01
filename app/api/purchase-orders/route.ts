import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import {
  assertBranchAccess,
  handleGuardError,
  requireApiTenantUser,
} from "@/lib/auth/guards";
import {
  calculateWholesaleLinePricing,
  createPurchaseOrderSchema,
  generateDocumentNumber,
  getOrgObjectIdOrThrow,
  parsePagination,
  resolveScopedBranchFilter,
  round2,
} from "@/lib/validations/pharmacy";
import { Branch } from "@/models/Branch";
import { DistributorStock, type IDistributorBatch } from "@/models/DistributorStock";
import { Medicine } from "@/models/Medicine";
import {
  PurchaseOrder,
  PURCHASE_ORDER_STATUSES,
  type IPurchaseOrder,
  type IPurchaseOrderItem,
  type PurchaseOrderStatus,
} from "@/models/PurchaseOrder";

function serializePurchaseOrder(po: IPurchaseOrder) {
  return {
    id: String(po._id),
    poNumber: po.poNumber,
    idempotencyKey: po.idempotencyKey ?? null,
    organizationId: String(po.organizationId),
    branchId: String(po.branchId),
    distributorId: String(po.distributorId),
    createdBy: po.createdBy,
    status: po.status,
    notes: po.notes ?? null,
    items: po.items.map((item) => ({
      medicineId: String(item.medicineId),
      brandName: item.brandName,
      batchNumber: item.batchNumber,
      expiryDate: item.expiryDate,
      orderedQty: item.orderedQty,
      freeQty: item.freeQty,
      totalUnits: item.totalUnits,
      mrp: item.mrp,
      ptr: item.ptr,
      discountPercent: item.discountPercent,
      gstPercent: item.gstPercent,
      schemeApplied: item.schemeApplied ?? null,
      taxableAmount: item.taxableAmount,
      gstAmount: item.gstAmount,
      lineTotal: item.lineTotal,
    })),
    summary: po.summary,
    createdAt: po.createdAt,
    updatedAt: po.updatedAt,
  };
}

export async function GET(request: Request) {
  try {
    const session = await requireApiTenantUser(request);
    const orgObjectId = getOrgObjectIdOrThrow(session);

    const { searchParams } = new URL(request.url);
    const branchIdParam = (searchParams.get("branchId") ?? "").trim() || null;
    const distributorIdParam = (searchParams.get("distributorId") ?? "").trim();
    const rawStatus = (searchParams.get("status") ?? "").trim().toUpperCase();
    const { page, limit, skip } = parsePagination(searchParams, 20, 100);

    const branchScope = resolveScopedBranchFilter(session, branchIdParam);
    const filter: Record<string, unknown> = { organizationId: orgObjectId };

    if (branchScope.kind === "SINGLE") {
      filter.branchId = branchScope.branchObjectId;
    } else if (branchScope.kind === "LIST") {
      if (branchScope.branchObjectIds.length === 0) {
        return Response.json({
          purchaseOrders: [],
          pagination: { page, limit, total: 0, totalPages: 0 },
        });
      }
      filter.branchId = { $in: branchScope.branchObjectIds };
    }

    if (distributorIdParam) {
      if (!mongoose.Types.ObjectId.isValid(distributorIdParam)) {
        return Response.json(
          { error: "Invalid distributorId query parameter." },
          { status: 400 }
        );
      }
      filter.distributorId = new mongoose.Types.ObjectId(distributorIdParam);
    }

    if (rawStatus) {
      if (!(PURCHASE_ORDER_STATUSES as readonly string[]).includes(rawStatus)) {
        return Response.json(
          {
            error: `Invalid status filter. Allowed values: ${PURCHASE_ORDER_STATUSES.join(", ")}.`,
          },
          { status: 400 }
        );
      }
      filter.status = rawStatus as PurchaseOrderStatus;
    }

    await connectToDatabase();

    const [orders, total] = await Promise.all([
      PurchaseOrder.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      PurchaseOrder.countDocuments(filter),
    ]);

    return Response.json({
      purchaseOrders: orders.map((po) =>
        serializePurchaseOrder(po as IPurchaseOrder)
      ),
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

interface BatchDecrement {
  stockId: mongoose.Types.ObjectId;
  batchNumber: string;
  qty: number;
}

async function rollbackBatchDecrements(decrements: BatchDecrement[]) {
  for (const dec of [...decrements].reverse()) {
    try {
      await DistributorStock.updateOne(
        { _id: dec.stockId, "batches.batchNumber": dec.batchNumber },
        { $inc: { "batches.$.availableQty": dec.qty } }
      );
    } catch (rollbackErr) {
      console.error(
        "[purchase-orders] Stock rollback warning:",
        rollbackErr instanceof Error ? rollbackErr.message : "unknown"
      );
    }
  }
}

export async function POST(request: Request) {
  const appliedDecrements: BatchDecrement[] = [];

  try {
    const session = await requireApiTenantUser(request);
    const orgObjectId = getOrgObjectIdOrThrow(session);

    const rawIdempotencyKey = request.headers.get("Idempotency-Key")?.trim();
    if (rawIdempotencyKey && rawIdempotencyKey.length > 128) {
      return Response.json(
        { error: "Idempotency-Key header must not exceed 128 characters." },
        { status: 400 }
      );
    }
    const idempotencyKey = rawIdempotencyKey || undefined;

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = createPurchaseOrderSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        {
          error: "Validation failed.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { branchId, distributorId, notes, items } = parsed.data;

    if (!mongoose.Types.ObjectId.isValid(branchId)) {
      return Response.json({ error: "Invalid branchId." }, { status: 400 });
    }
    if (!mongoose.Types.ObjectId.isValid(distributorId)) {
      return Response.json(
        { error: "Invalid distributorId." },
        { status: 400 }
      );
    }

    // Enforce branch access strictly for non-ORGANIZATION_ADMIN callers
    assertBranchAccess(session, branchId);

    for (const item of items) {
      if (!mongoose.Types.ObjectId.isValid(item.medicineId)) {
        return Response.json(
          { error: `Invalid medicineId: ${item.medicineId}` },
          { status: 400 }
        );
      }
    }

    await connectToDatabase();

    // Idempotent replay check scoped strictly to caller's organization
    if (idempotencyKey) {
      const existingPo = await PurchaseOrder.findOne({
        organizationId: orgObjectId,
        idempotencyKey,
      }).lean();
      if (existingPo) {
        return Response.json(
          {
            purchaseOrder: serializePurchaseOrder(
              existingPo as IPurchaseOrder
            ),
            idempotentReplay: true,
          },
          { status: 200 }
        );
      }
    }

    const branchObjectId = new mongoose.Types.ObjectId(branchId);
    const distributorObjectId = new mongoose.Types.ObjectId(distributorId);

    const branch = await Branch.findOne({
      _id: branchObjectId,
      organizationId: orgObjectId,
    }).lean();

    if (!branch) {
      return Response.json(
        { error: "Branch not found in your organization." },
        { status: 404 }
      );
    }
    if (branch.status !== "ACTIVE") {
      return Response.json(
        { error: "Cannot place purchase orders for an inactive branch." },
        { status: 400 }
      );
    }

    const uniqueMedObjectIds = Array.from(
      new Set(items.map((i) => i.medicineId))
    ).map((id) => new mongoose.Types.ObjectId(id));

    const [medicines, stockDocs] = await Promise.all([
      Medicine.find({ _id: { $in: uniqueMedObjectIds } }).lean(),
      DistributorStock.find({
        distributorId: distributorObjectId,
        medicineId: { $in: uniqueMedObjectIds },
      }).lean(),
    ]);

    const medMap = new Map(medicines.map((m) => [String(m._id), m]));
    const stockMap = new Map(stockDocs.map((s) => [String(s.medicineId), s]));

    const nowMs = Date.now();
    const reservedByBatch = new Map<string, number>();
    const lockedItems: IPurchaseOrderItem[] = [];
    const plannedDecrements: BatchDecrement[] = [];

    for (const reqItem of items) {
      const med = medMap.get(reqItem.medicineId);
      if (!med) {
        return Response.json(
          { error: `Medicine not found: ${reqItem.medicineId}` },
          { status: 404 }
        );
      }
      if (med.status !== "ACTIVE") {
        return Response.json(
          {
            error: `Medicine "${med.brandName}" is currently ${med.status} and cannot be ordered.`,
          },
          { status: 409 }
        );
      }

      const stockDoc = stockMap.get(reqItem.medicineId);
      if (!stockDoc || stockDoc.batches.length === 0) {
        return Response.json(
          {
            error: `No wholesale stock found for "${med.brandName}" from this distributor.`,
          },
          { status: 409 }
        );
      }

      const getRemainingAvailable = (batch: IDistributorBatch) => {
        const key = `${String(stockDoc._id)}:${batch.batchNumber}`;
        return Math.max(0, batch.availableQty - (reservedByBatch.get(key) ?? 0));
      };

      const addAllocation = (batch: IDistributorBatch, allocQty: number) => {
        const key = `${String(stockDoc._id)}:${batch.batchNumber}`;
        reservedByBatch.set(key, (reservedByBatch.get(key) ?? 0) + allocQty);
        plannedDecrements.push({
          stockId: stockDoc._id,
          batchNumber: batch.batchNumber,
          qty: allocQty,
        });

        // Server-side locked pricing, scheme, free qty, and GST — never trust client prices
        const pricing = calculateWholesaleLinePricing({
          orderedQty: allocQty,
          ptr: batch.ptr,
          gstPercent: batch.gstPercent,
          scheme: batch.scheme,
        });

        lockedItems.push({
          medicineId: med._id,
          brandName: med.brandName,
          batchNumber: batch.batchNumber,
          expiryDate: new Date(batch.expiryDate),
          orderedQty: allocQty,
          freeQty: pricing.freeQty,
          totalUnits: pricing.totalUnits,
          mrp: batch.mrp,
          ptr: batch.ptr,
          discountPercent: pricing.discountPercent,
          gstPercent: batch.gstPercent,
          schemeApplied: pricing.schemeApplied,
          taxableAmount: pricing.taxableAmount,
          gstAmount: pricing.gstAmount,
          lineTotal: pricing.lineTotal,
        });
      };

      if (reqItem.batchNumber) {
        const targetBatch = stockDoc.batches.find(
          (b) => b.batchNumber.toUpperCase() === reqItem.batchNumber
        );
        if (!targetBatch) {
          return Response.json(
            {
              error: `Batch "${reqItem.batchNumber}" not found for "${med.brandName}".`,
            },
            { status: 404 }
          );
        }
        if (new Date(targetBatch.expiryDate).getTime() <= nowMs) {
          return Response.json(
            {
              error: `Batch "${targetBatch.batchNumber}" for "${med.brandName}" is expired.`,
            },
            { status: 409 }
          );
        }
        const avail = getRemainingAvailable(targetBatch);
        if (avail < reqItem.qty) {
          return Response.json(
            {
              error: `Insufficient stock in batch "${targetBatch.batchNumber}" for "${med.brandName}". Available: ${avail}.`,
            },
            { status: 409 }
          );
        }
        if (reqItem.qty < targetBatch.minOrderQty) {
          return Response.json(
            {
              error: `Minimum order quantity for "${med.brandName}" (batch ${targetBatch.batchNumber}) is ${targetBatch.minOrderQty}.`,
            },
            { status: 400 }
          );
        }
        if (
          targetBatch.maxOrderQty !== undefined &&
          reqItem.qty > targetBatch.maxOrderQty
        ) {
          return Response.json(
            {
              error: `Maximum order quantity for "${med.brandName}" (batch ${targetBatch.batchNumber}) is ${targetBatch.maxOrderQty}.`,
            },
            { status: 400 }
          );
        }
        addAllocation(targetBatch, reqItem.qty);
      } else {
        // FEFO (First Expired, First Out) automatic allocation across eligible non-expired batches
        const fefoBatches = stockDoc.batches
          .filter(
            (b) =>
              new Date(b.expiryDate).getTime() > nowMs &&
              getRemainingAvailable(b) > 0
          )
          .sort(
            (a, b) =>
              new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime()
          );

        let remaining = reqItem.qty;
        for (const batch of fefoBatches) {
          if (remaining <= 0) break;
          const avail = getRemainingAvailable(batch);
          const cap =
            batch.maxOrderQty !== undefined
              ? Math.min(avail, batch.maxOrderQty)
              : avail;
          const take = Math.min(remaining, cap);
          if (take < batch.minOrderQty) continue;
          addAllocation(batch, take);
          remaining -= take;
        }

        if (remaining > 0) {
          return Response.json(
            {
              error: `Insufficient eligible FEFO stock for "${med.brandName}". Requested: ${reqItem.qty}, unfulfilled: ${remaining}.`,
            },
            { status: 409 }
          );
        }
      }
    }

    // Aggregate decrements per (stockId, batchNumber) before atomic conditional updates
    const aggregatedDecMap = new Map<string, BatchDecrement>();
    for (const dec of plannedDecrements) {
      const key = `${String(dec.stockId)}:${dec.batchNumber}`;
      const existing = aggregatedDecMap.get(key);
      if (existing) {
        existing.qty += dec.qty;
      } else {
        aggregatedDecMap.set(key, { ...dec });
      }
    }

    for (const dec of aggregatedDecMap.values()) {
      const updated = await DistributorStock.findOneAndUpdate(
        {
          _id: dec.stockId,
          batches: {
            $elemMatch: {
              batchNumber: dec.batchNumber,
              availableQty: { $gte: dec.qty },
            },
          },
        },
        {
          $inc: { "batches.$.availableQty": -dec.qty },
        },
        { new: true }
      );

      if (!updated) {
        await rollbackBatchDecrements(appliedDecrements);
        return Response.json(
          {
            error: `Stock changed concurrently for batch "${dec.batchNumber}". Please retry.`,
          },
          { status: 409 }
        );
      }

      appliedDecrements.push(dec);
    }

    const totalOrderedQty = lockedItems.reduce(
      (sum, item) => sum + item.orderedQty,
      0
    );
    const totalFreeQty = lockedItems.reduce((sum, item) => sum + item.freeQty, 0);
    const subTotal = round2(
      lockedItems.reduce((sum, item) => sum + item.orderedQty * item.ptr, 0)
    );
    const taxableAmount = round2(
      lockedItems.reduce((sum, item) => sum + item.taxableAmount, 0)
    );
    const totalDiscount = round2(subTotal - taxableAmount);
    const gstAmount = round2(
      lockedItems.reduce((sum, item) => sum + item.gstAmount, 0)
    );
    const grandTotal = round2(taxableAmount + gstAmount);

    const po = await PurchaseOrder.create({
      poNumber: generateDocumentNumber("PO"),
      ...(idempotencyKey ? { idempotencyKey } : {}),
      organizationId: orgObjectId,
      branchId: branchObjectId,
      distributorId: distributorObjectId,
      createdBy: session.user.id,
      status: "PENDING_CONFIRMATION",
      ...(notes ? { notes } : {}),
      items: lockedItems,
      summary: {
        totalItems: lockedItems.length,
        totalOrderedQty,
        totalFreeQty,
        subTotal,
        totalDiscount,
        taxableAmount,
        gstAmount,
        grandTotal,
      },
    });

    return Response.json(
      {
        purchaseOrder: serializePurchaseOrder(po),
        idempotentReplay: false,
      },
      { status: 201 }
    );
  } catch (error) {
    if (appliedDecrements.length > 0) {
      await rollbackBatchDecrements(appliedDecrements);
    }

    // Handle concurrent duplicate Idempotency-Key insertion safely
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      const key = request.headers.get("Idempotency-Key")?.trim();
      if (key) {
        try {
          const session = await requireApiTenantUser(request);
          const orgObjectId = getOrgObjectIdOrThrow(session);
          const existing = await PurchaseOrder.findOne({
            organizationId: orgObjectId,
            idempotencyKey: key,
          }).lean();
          if (existing) {
            return Response.json(
              {
                purchaseOrder: serializePurchaseOrder(
                  existing as IPurchaseOrder
                ),
                idempotentReplay: true,
              },
              { status: 200 }
            );
          }
        } catch {
          // Fall through to generic conflict response
        }
      }
      return Response.json(
        { error: "Duplicate purchase order conflict. Please retry." },
        { status: 409 }
      );
    }

    return handleGuardError(error);
  }
}
