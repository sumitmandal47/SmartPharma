import crypto from "crypto";
import mongoose from "mongoose";
import { z } from "zod";
import { AuthGuardError, type AuthenticatedSession } from "@/lib/auth/guards";
import {
  MEDICINE_SCHEDULES,
  MEDICINE_STATUSES,
  type IMedicineSalt,
} from "@/models/Medicine";
import type { IDistributorScheme } from "@/models/DistributorStock";
import { PAYMENT_MODES } from "@/models/RetailSale";

export const medicineSaltSchema = z.object({
  name: z.string().trim().min(1, "Salt name is required.").max(140),
  strength: z.string().trim().min(1, "Salt strength is required.").max(40),
  unit: z.string().trim().min(1, "Salt unit is required.").max(30),
});

export const createMedicineSchema = z.object({
  brandName: z.string().trim().min(1, "Brand name is required.").max(180),
  genericName: z.string().trim().min(1, "Generic name is required.").max(220),
  manufacturer: z.string().trim().min(1, "Manufacturer is required.").max(180),
  dosageForm: z.string().trim().min(1, "Dosage form is required.").max(80),
  packSize: z.string().trim().min(1, "Pack size is required.").max(80),
  salts: z.array(medicineSaltSchema).max(20).default([]),
  schedule: z.enum(MEDICINE_SCHEDULES).default("OTC"),
  rxRequired: z.boolean().optional(),
  hsnCode: z
    .string()
    .trim()
    .min(4, "HSN code must be at least 4 characters.")
    .max(20)
    .transform((v) => v.toUpperCase()),
  gstPercent: z.coerce.number().min(0).max(100),
  mrp: z.coerce.number().min(0),
  barcode: z
    .string()
    .trim()
    .max(64)
    .optional()
    .transform((v) => (v === "" ? undefined : v)),
  status: z.enum(MEDICINE_STATUSES).default("ACTIVE"),
});

export const updateMedicineSchema = z
  .object({
    brandName: z.string().trim().min(1).max(180).optional(),
    genericName: z.string().trim().min(1).max(220).optional(),
    manufacturer: z.string().trim().min(1).max(180).optional(),
    dosageForm: z.string().trim().min(1).max(80).optional(),
    packSize: z.string().trim().min(1).max(80).optional(),
    salts: z.array(medicineSaltSchema).max(20).optional(),
    schedule: z.enum(MEDICINE_SCHEDULES).optional(),
    rxRequired: z.boolean().optional(),
    hsnCode: z
      .string()
      .trim()
      .min(4)
      .max(20)
      .transform((v) => v.toUpperCase())
      .optional(),
    gstPercent: z.coerce.number().min(0).max(100).optional(),
    mrp: z.coerce.number().min(0).optional(),
    barcode: z
      .union([z.string().trim().max(64), z.null()])
      .optional()
      .transform((v) => (v === "" ? null : v)),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });

export const updateMedicineStatusSchema = z.object({
  status: z.enum(MEDICINE_STATUSES),
});

export const createPurchaseOrderSchema = z.object({
  branchId: z.string().trim().min(1, "branchId is required."),
  distributorId: z.string().trim().min(1, "distributorId is required."),
  notes: z.string().trim().max(1000).optional(),
  items: z
    .array(
      z.object({
        medicineId: z.string().trim().min(1, "medicineId is required."),
        qty: z.coerce.number().int().min(1, "qty must be a positive integer."),
        batchNumber: z
          .string()
          .trim()
          .max(64)
          .optional()
          .transform((v) => (v ? v.toUpperCase() : undefined)),
      })
    )
    .min(1, "At least one item is required.")
    .max(200),
});

export const createRetailSaleSchema = z.object({
  branchId: z.string().trim().min(1, "branchId is required."),
  customerName: z.string().trim().max(140).optional(),
  customerPhone: z.string().trim().max(20).optional(),
  paymentMode: z.enum(PAYMENT_MODES),
  items: z
    .array(
      z.object({
        medicineId: z.string().trim().min(1, "medicineId is required."),
        qty: z.coerce.number().int().min(1, "qty must be a positive integer."),
        batchNumber: z
          .string()
          .trim()
          .max(64)
          .optional()
          .transform((v) => (v ? v.toUpperCase() : undefined)),
        discountPercent: z.coerce.number().min(0).max(100).default(0),
      })
    )
    .min(1, "At least one item is required.")
    .max(200),
});

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function parsePagination(
  searchParams: URLSearchParams,
  defaultLimit = 20,
  maxLimit = 100
): { page: number; limit: number; skip: number } {
  const rawPage = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const rawLimit = Number.parseInt(
    searchParams.get("limit") ?? String(defaultLimit),
    10
  );
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1
      ? Math.min(rawLimit, maxLimit)
      : defaultLimit;
  return { page, limit, skip: (page - 1) * limit };
}

export function buildSaltSignature(salts: readonly IMedicineSalt[]): string {
  return salts
    .map((s) => {
      const name = s.name.trim().toLowerCase().replace(/\s+/g, " ");
      const strength = s.strength.trim().toLowerCase().replace(/\s+/g, "");
      const unit = s.unit.trim().toLowerCase().replace(/\s+/g, "");
      return `${name}|${strength}|${unit}`;
    })
    .sort()
    .join("||");
}

export function generateDocumentNumber(prefix: string): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}-${y}${m}${d}-${rand}`;
}

export function getOrgObjectIdOrThrow(
  session: AuthenticatedSession & { user: { organizationId: string } }
): mongoose.Types.ObjectId {
  const orgId = session.user.organizationId;
  if (!mongoose.Types.ObjectId.isValid(orgId)) {
    throw new AuthGuardError("Invalid organization assignment.", 403);
  }
  return new mongoose.Types.ObjectId(orgId);
}

/**
 * Matches global master catalog medicines (organizationId unset/null)
 * plus medicines created specifically by the caller's organization.
 */
export function buildMedicineVisibilityFilter(
  orgObjectId: mongoose.Types.ObjectId
): Record<string, unknown> {
  return {
    $or: [
      { organizationId: { $exists: false } },
      { organizationId: null },
      { organizationId: orgObjectId },
    ],
  };
}

/**
 * Returns the authorized branch ObjectId filter for tenant list queries.
 * For non-ORGANIZATION_ADMIN roles, empty branchIds returns an empty $in array
 * so queries return zero records rather than leaking all organization branches.
 */
export function resolveScopedBranchFilter(
  session: AuthenticatedSession,
  requestedBranchId?: string | null
):
  | { kind: "ALL" }
  | { kind: "SINGLE"; branchObjectId: mongoose.Types.ObjectId }
  | { kind: "LIST"; branchObjectIds: mongoose.Types.ObjectId[] } {
  const isOrgAdmin = session.user.role === "ORGANIZATION_ADMIN";

  if (requestedBranchId) {
    if (!mongoose.Types.ObjectId.isValid(requestedBranchId)) {
      throw new AuthGuardError("Invalid branchId.", 400);
    }
    if (!isOrgAdmin && !session.user.branchIds.includes(requestedBranchId)) {
      throw new AuthGuardError("Branch access denied.", 403);
    }
    return {
      kind: "SINGLE",
      branchObjectId: new mongoose.Types.ObjectId(requestedBranchId),
    };
  }

  if (isOrgAdmin) {
    return { kind: "ALL" };
  }

  const validBranchObjectIds = session.user.branchIds
    .filter((id) => mongoose.Types.ObjectId.isValid(id))
    .map((id) => new mongoose.Types.ObjectId(id));

  return { kind: "LIST", branchObjectIds: validBranchObjectIds };
}

export function computeNetRatePerUnit(
  ptr: number,
  scheme?: IDistributorScheme | null
): number {
  const discountPercent =
    scheme && Number.isFinite(scheme.discountPercent)
      ? Math.max(0, Math.min(100, scheme.discountPercent))
      : 0;
  const discountedPtr = ptr * (1 - discountPercent / 100);
  if (scheme && scheme.buyQty > 0 && scheme.freeQty > 0) {
    return round2((discountedPtr * scheme.buyQty) / (scheme.buyQty + scheme.freeQty));
  }
  return round2(discountedPtr);
}

export function formatSchemeLabel(
  scheme?: IDistributorScheme | null
): string | undefined {
  if (!scheme) return undefined;
  if (scheme.label && scheme.label.trim()) return scheme.label.trim();
  const parts: string[] = [];
  if (scheme.buyQty > 0 && scheme.freeQty > 0) {
    parts.push(`${scheme.buyQty}+${scheme.freeQty} Free`);
  }
  if (scheme.discountPercent > 0) {
    parts.push(`${scheme.discountPercent}% Off`);
  }
  return parts.length > 0 ? parts.join(" · ") : undefined;
}

export function calculateWholesaleLinePricing(params: {
  orderedQty: number;
  ptr: number;
  gstPercent: number;
  scheme?: IDistributorScheme | null;
}) {
  const { orderedQty, ptr, gstPercent, scheme } = params;
  const discountPercent =
    scheme && Number.isFinite(scheme.discountPercent)
      ? Math.max(0, Math.min(100, scheme.discountPercent))
      : 0;
  const freeQty =
    scheme && scheme.buyQty > 0 && scheme.freeQty > 0
      ? Math.floor(orderedQty / scheme.buyQty) * scheme.freeQty
      : 0;
  const grossSubTotal = round2(orderedQty * ptr);
  const discountAmount = round2(grossSubTotal * (discountPercent / 100));
  const taxableAmount = round2(grossSubTotal - discountAmount);
  const gstAmount = round2(taxableAmount * (gstPercent / 100));
  const lineTotal = round2(taxableAmount + gstAmount);

  return {
    freeQty,
    totalUnits: orderedQty + freeQty,
    discountPercent,
    schemeApplied: formatSchemeLabel(scheme),
    grossSubTotal,
    discountAmount,
    taxableAmount,
    gstAmount,
    lineTotal,
  };
}

/**
 * Indian retail pharmacy pricing where MRP is GST-inclusive.
 */
export function calculateRetailLinePricing(params: {
  qty: number;
  mrp: number;
  gstPercent: number;
  discountPercent: number;
}) {
  const { qty, mrp, gstPercent, discountPercent } = params;
  const grossAmount = round2(qty * mrp);
  const discountAmount = round2(grossAmount * (discountPercent / 100));
  const lineTotal = round2(grossAmount - discountAmount);
  const divisor = 1 + gstPercent / 100;
  const taxableAmount = round2(divisor > 0 ? lineTotal / divisor : lineTotal);
  const gstAmount = round2(lineTotal - taxableAmount);

  return {
    grossAmount,
    discountAmount,
    taxableAmount,
    gstAmount,
    lineTotal,
  };
}
