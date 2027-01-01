import mongoose, { Schema, type Model, type Types } from "mongoose";

export const PURCHASE_ORDER_STATUSES = [
  "PENDING_CONFIRMATION",
  "CONFIRMED",
  "DISPATCHED",
  "DELIVERED",
  "CANCELLED",
] as const;
export type PurchaseOrderStatus = (typeof PURCHASE_ORDER_STATUSES)[number];

export interface IPurchaseOrderItem {
  medicineId: Types.ObjectId;
  brandName: string;
  batchNumber: string;
  expiryDate: Date;
  orderedQty: number;
  freeQty: number;
  totalUnits: number;
  mrp: number;
  ptr: number;
  discountPercent: number;
  gstPercent: number;
  schemeApplied?: string;
  taxableAmount: number;
  gstAmount: number;
  lineTotal: number;
}

export interface IPurchaseOrderSummary {
  totalItems: number;
  totalOrderedQty: number;
  totalFreeQty: number;
  subTotal: number;
  totalDiscount: number;
  taxableAmount: number;
  gstAmount: number;
  grandTotal: number;
}

export interface IPurchaseOrder {
  _id: Types.ObjectId;
  poNumber: string;
  idempotencyKey?: string;
  organizationId: Types.ObjectId;
  branchId: Types.ObjectId;
  distributorId: Types.ObjectId;
  createdBy: string;
  status: PurchaseOrderStatus;
  notes?: string;
  items: IPurchaseOrderItem[];
  summary: IPurchaseOrderSummary;
  createdAt: Date;
  updatedAt: Date;
}

const PurchaseOrderItemSchema = new Schema<IPurchaseOrderItem>(
  {
    medicineId: {
      type: Schema.Types.ObjectId,
      ref: "Medicine",
      required: true,
    },
    brandName: { type: String, required: true, trim: true },
    batchNumber: { type: String, required: true, trim: true, uppercase: true },
    expiryDate: { type: Date, required: true },
    orderedQty: { type: Number, required: true, min: 1 },
    freeQty: { type: Number, required: true, default: 0, min: 0 },
    totalUnits: { type: Number, required: true, min: 1 },
    mrp: { type: Number, required: true, min: 0 },
    ptr: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, required: true, default: 0, min: 0, max: 100 },
    gstPercent: { type: Number, required: true, min: 0, max: 100 },
    schemeApplied: { type: String, trim: true, maxlength: 140 },
    taxableAmount: { type: Number, required: true, min: 0 },
    gstAmount: { type: Number, required: true, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const PurchaseOrderSummarySchema = new Schema<IPurchaseOrderSummary>(
  {
    totalItems: { type: Number, required: true, min: 0 },
    totalOrderedQty: { type: Number, required: true, min: 0 },
    totalFreeQty: { type: Number, required: true, min: 0 },
    subTotal: { type: Number, required: true, min: 0 },
    totalDiscount: { type: Number, required: true, min: 0 },
    taxableAmount: { type: Number, required: true, min: 0 },
    gstAmount: { type: Number, required: true, min: 0 },
    grandTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const PurchaseOrderSchema = new Schema<IPurchaseOrder>(
  {
    poNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    idempotencyKey: {
      type: String,
      trim: true,
      maxlength: 128,
    },
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
      index: true,
    },
    distributorId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    createdBy: { type: String, required: true },
    status: {
      type: String,
      enum: PURCHASE_ORDER_STATUSES,
      default: "PENDING_CONFIRMATION",
      required: true,
      index: true,
    },
    notes: { type: String, trim: true, maxlength: 1000 },
    items: { type: [PurchaseOrderItemSchema], required: true },
    summary: { type: PurchaseOrderSummarySchema, required: true },
  },
  { timestamps: true }
);

// Use partialFilterExpression instead of sparse so missing idempotencyKey never collides within an org
PurchaseOrderSchema.index(
  { organizationId: 1, idempotencyKey: 1 },
  {
    unique: true,
    partialFilterExpression: {
      idempotencyKey: { $type: "string" },
    },
  }
);
PurchaseOrderSchema.index({ organizationId: 1, branchId: 1, createdAt: -1 });

export const PurchaseOrder: Model<IPurchaseOrder> =
  mongoose.models.PurchaseOrder ||
  mongoose.model<IPurchaseOrder>("PurchaseOrder", PurchaseOrderSchema);
