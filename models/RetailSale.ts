import mongoose, { Schema, type Model, type Types } from "mongoose";

export const PAYMENT_MODES = ["CASH", "UPI", "CARD", "CREDIT"] as const;
export type PaymentMode = (typeof PAYMENT_MODES)[number];

export interface IRetailSaleItem {
  medicineId: Types.ObjectId;
  brandName: string;
  hsnCode?: string;
  batchNumber?: string;
  qty: number;
  mrp: number;
  discountPercent: number;
  gstPercent: number;
  taxableAmount: number;
  gstAmount: number;
  lineTotal: number;
}

export interface IRetailSaleSummary {
  totalItems: number;
  totalQty: number;
  grossAmount: number;
  totalDiscount: number;
  taxableAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  gstAmount: number;
  roundOff: number;
  grandTotal: number;
}

export interface IRetailSale {
  _id: Types.ObjectId;
  invoiceNo: string;
  organizationId: Types.ObjectId;
  branchId: Types.ObjectId;
  billedBy: string;
  customerName?: string;
  customerPhone?: string;
  paymentMode: PaymentMode;
  items: IRetailSaleItem[];
  summary: IRetailSaleSummary;
  createdAt: Date;
  updatedAt: Date;
}

const RetailSaleItemSchema = new Schema<IRetailSaleItem>(
  {
    medicineId: {
      type: Schema.Types.ObjectId,
      ref: "Medicine",
      required: true,
    },
    brandName: { type: String, required: true, trim: true },
    hsnCode: { type: String, trim: true, uppercase: true },
    batchNumber: { type: String, trim: true, uppercase: true },
    qty: { type: Number, required: true, min: 1 },
    mrp: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, required: true, default: 0, min: 0, max: 100 },
    gstPercent: { type: Number, required: true, min: 0, max: 100 },
    taxableAmount: { type: Number, required: true, min: 0 },
    gstAmount: { type: Number, required: true, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const RetailSaleSummarySchema = new Schema<IRetailSaleSummary>(
  {
    totalItems: { type: Number, required: true, min: 0 },
    totalQty: { type: Number, required: true, min: 0 },
    grossAmount: { type: Number, required: true, min: 0 },
    totalDiscount: { type: Number, required: true, min: 0 },
    taxableAmount: { type: Number, required: true, min: 0 },
    cgstAmount: { type: Number, required: true, min: 0 },
    sgstAmount: { type: Number, required: true, min: 0 },
    gstAmount: { type: Number, required: true, min: 0 },
    roundOff: { type: Number, required: true, default: 0 },
    grandTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const RetailSaleSchema = new Schema<IRetailSale>(
  {
    invoiceNo: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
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
    billedBy: { type: String, required: true },
    customerName: { type: String, trim: true, maxlength: 140 },
    customerPhone: { type: String, trim: true, maxlength: 20 },
    paymentMode: {
      type: String,
      enum: PAYMENT_MODES,
      required: true,
      index: true,
    },
    items: { type: [RetailSaleItemSchema], required: true },
    summary: { type: RetailSaleSummarySchema, required: true },
  },
  { timestamps: true }
);

RetailSaleSchema.index({ organizationId: 1, branchId: 1, createdAt: -1 });

export const RetailSale: Model<IRetailSale> =
  mongoose.models.RetailSale ||
  mongoose.model<IRetailSale>("RetailSale", RetailSaleSchema);
