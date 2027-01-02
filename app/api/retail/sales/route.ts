import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import {
  assertBranchAccess,
  handleGuardError,
  requireApiTenantPermission,
} from "@/lib/auth/guards";
import {
  buildMedicineVisibilityFilter,
  calculateRetailLinePricing,
  createRetailSaleSchema,
  escapeRegex,
  generateDocumentNumber,
  getOrgObjectIdOrThrow,
  parsePagination,
  resolveScopedBranchFilter,
  round2,
} from "@/lib/validations/pharmacy";
import { Branch } from "@/models/Branch";
import { Medicine } from "@/models/Medicine";
import {
  RetailSale,
  PAYMENT_MODES,
  type IRetailSale,
  type IRetailSaleItem,
  type PaymentMode,
} from "@/models/RetailSale";

function serializeRetailSale(sale: IRetailSale) {
  return {
    id: String(sale._id),
    invoiceNo: sale.invoiceNo,
    organizationId: String(sale.organizationId),
    branchId: String(sale.branchId),
    billedBy: sale.billedBy,
    customerName: sale.customerName ?? null,
    customerPhone: sale.customerPhone ?? null,
    paymentMode: sale.paymentMode,
    items: sale.items.map((item) => ({
      medicineId: String(item.medicineId),
      brandName: item.brandName,
      hsnCode: item.hsnCode ?? null,
      batchNumber: item.batchNumber ?? null,
      qty: item.qty,
      mrp: item.mrp,
      discountPercent: item.discountPercent,
      gstPercent: item.gstPercent,
      taxableAmount: item.taxableAmount,
      gstAmount: item.gstAmount,
      lineTotal: item.lineTotal,
    })),
    summary: sale.summary,
    createdAt: sale.createdAt,
    updatedAt: sale.updatedAt,
  };
}

export async function GET(request: Request) {
  try {
    const session = await requireApiTenantPermission(request, "sales:view");
    const orgObjectId = getOrgObjectIdOrThrow(session);

    const { searchParams } = new URL(request.url);
    const branchIdParam = (searchParams.get("branchId") ?? "").trim() || null;
    const rawPaymentMode = (searchParams.get("paymentMode") ?? "")
      .trim()
      .toUpperCase();
    const fromParam = (searchParams.get("from") ?? "").trim();
    const toParam = (searchParams.get("to") ?? "").trim();
    const q = (searchParams.get("q") ?? "").trim();
    const { page, limit, skip } = parsePagination(searchParams, 20, 100);

    const branchScope = resolveScopedBranchFilter(session, branchIdParam);
    const filter: Record<string, unknown> = { organizationId: orgObjectId };

    if (branchScope.kind === "SINGLE") {
      filter.branchId = branchScope.branchObjectId;
    } else if (branchScope.kind === "LIST") {
      if (branchScope.branchObjectIds.length === 0) {
        return Response.json({
          sales: [],
          pagination: { page, limit, total: 0, totalPages: 0 },
        });
      }
      filter.branchId = { $in: branchScope.branchObjectIds };
    }

    if (rawPaymentMode) {
      if (!(PAYMENT_MODES as readonly string[]).includes(rawPaymentMode)) {
        return Response.json(
          {
            error: `Invalid paymentMode filter. Allowed values: ${PAYMENT_MODES.join(", ")}.`,
          },
          { status: 400 }
        );
      }
      filter.paymentMode = rawPaymentMode as PaymentMode;
    }

    if (fromParam || toParam) {
      const dateRange: Record<string, Date> = {};
      if (fromParam) {
        const fromDate = new Date(fromParam);
        if (Number.isNaN(fromDate.getTime())) {
          return Response.json(
            { error: "Invalid 'from' date parameter." },
            { status: 400 }
          );
        }
        dateRange.$gte = fromDate;
      }
      if (toParam) {
        const toDate = new Date(toParam);
        if (Number.isNaN(toDate.getTime())) {
          return Response.json(
            { error: "Invalid 'to' date parameter." },
            { status: 400 }
          );
        }
        dateRange.$lte = toDate;
      }
      filter.createdAt = dateRange;
    }

    if (q) {
      const regex = new RegExp(escapeRegex(q), "i");
      filter.$or = [
        { invoiceNo: regex },
        { customerName: regex },
        { customerPhone: regex },
      ];
    }

    await connectToDatabase();

    const [sales, total] = await Promise.all([
      RetailSale.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      RetailSale.countDocuments(filter),
    ]);

    return Response.json({
      sales: sales.map((sale) => serializeRetailSale(sale as IRetailSale)),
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
    const session = await requireApiTenantPermission(request, "pos:billing");
    const orgObjectId = getOrgObjectIdOrThrow(session);

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = createRetailSaleSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        {
          error: "Validation failed.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { branchId, customerName, customerPhone, paymentMode, items } =
      parsed.data;

    if (!mongoose.Types.ObjectId.isValid(branchId)) {
      return Response.json({ error: "Invalid branchId." }, { status: 400 });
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

    const branchObjectId = new mongoose.Types.ObjectId(branchId);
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
        { error: "Cannot create retail bills for an inactive branch." },
        { status: 400 }
      );
    }

    const uniqueMedObjectIds = Array.from(
      new Set(items.map((i) => i.medicineId))
    ).map((id) => new mongoose.Types.ObjectId(id));

    const medicines = await Medicine.find({
      _id: { $in: uniqueMedObjectIds },
      status: { $ne: "ARCHIVED" },
      ...buildMedicineVisibilityFilter(orgObjectId),
    }).lean();
    const medMap = new Map(medicines.map((m) => [String(m._id), m]));

    const billedItems: IRetailSaleItem[] = [];
    let grossAmountSum = 0;
    let totalDiscountSum = 0;
    let taxableAmountSum = 0;
    let gstAmountSum = 0;
    let lineTotalSum = 0;
    let totalQty = 0;

    for (const reqItem of items) {
      const med = medMap.get(reqItem.medicineId);
      if (!med) {
        return Response.json(
          { error: `Medicine not found or archived: ${reqItem.medicineId}` },
          { status: 404 }
        );
      }

      // Compute GST-inclusive retail totals strictly from master Medicine MRP and GST
      const pricing = calculateRetailLinePricing({
        qty: reqItem.qty,
        mrp: med.mrp,
        gstPercent: med.gstPercent,
        discountPercent: reqItem.discountPercent,
      });

      billedItems.push({
        medicineId: med._id,
        brandName: med.brandName,
        hsnCode: med.hsnCode,
        ...(reqItem.batchNumber ? { batchNumber: reqItem.batchNumber } : {}),
        qty: reqItem.qty,
        mrp: med.mrp,
        discountPercent: reqItem.discountPercent,
        gstPercent: med.gstPercent,
        taxableAmount: pricing.taxableAmount,
        gstAmount: pricing.gstAmount,
        lineTotal: pricing.lineTotal,
      });

      totalQty += reqItem.qty;
      grossAmountSum += pricing.grossAmount;
      totalDiscountSum += pricing.discountAmount;
      taxableAmountSum += pricing.taxableAmount;
      gstAmountSum += pricing.gstAmount;
      lineTotalSum += pricing.lineTotal;
    }

    const grossAmount = round2(grossAmountSum);
    const totalDiscount = round2(totalDiscountSum);
    const taxableAmount = round2(taxableAmountSum);
    const gstAmount = round2(gstAmountSum);
    const cgstAmount = round2(gstAmount / 2);
    const sgstAmount = round2(gstAmount - cgstAmount);
    const exactGrandTotal = round2(lineTotalSum);
    const grandTotal = Math.round(exactGrandTotal);
    const roundOff = round2(grandTotal - exactGrandTotal);

    const sale = await RetailSale.create({
      invoiceNo: generateDocumentNumber("INV"),
      organizationId: orgObjectId,
      branchId: branchObjectId,
      billedBy: session.user.id,
      ...(customerName ? { customerName } : {}),
      ...(customerPhone ? { customerPhone } : {}),
      paymentMode,
      items: billedItems,
      summary: {
        totalItems: billedItems.length,
        totalQty,
        grossAmount,
        totalDiscount,
        taxableAmount,
        cgstAmount,
        sgstAmount,
        gstAmount,
        roundOff,
        grandTotal,
      },
    });

    return Response.json(
      { sale: serializeRetailSale(sale) },
      { status: 201 }
    );
  } catch (error) {
    return handleGuardError(error);
  }
}
