import mongoose, { Schema, type Model, type Types } from "mongoose";

export interface IDistributorScheme {
  label?: string;
  buyQty: number;
  freeQty: number;
  discountPercent: number;
}

export interface IDistributorBatch {
  batchNumber: string;
  expiryDate: Date;
  availableQty: number;
  minOrderQty: number;
  maxOrderQty?: number;
  mrp: number;
  ptr: number;
  pts?: number;
  gstPercent: number;
  scheme?: IDistributorScheme;
}

export interface IDistributorStock {
  _id: Types.ObjectId;
  distributorId: Types.ObjectId;
  medicineId: Types.ObjectId;
  batches: IDistributorBatch[];
  lastSyncedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const DistributorSchemeSchema = new Schema<IDistributorScheme>(
  {
    label: { type: String, trim: true, maxlength: 120 },
    buyQty: { type: Number, default: 0, min: 0 },
    freeQty: { type: Number, default: 0, min: 0 },
    discountPercent: { type: Number, default: 0, min: 0, max: 100 },
  },
  { _id: false }
);

const DistributorBatchSchema = new Schema<IDistributorBatch>(
  {
    batchNumber: { type: String, required: true, trim: true, uppercase: true, maxlength: 64 },
    expiryDate: { type: Date, required: true },
    availableQty: { type: Number, required: true, min: 0 },
    minOrderQty: { type: Number, required: true, default: 1, min: 1 },
    maxOrderQty: { type: Number, min: 1 },
    mrp: { type: Number, required: true, min: 0 },
    ptr: { type: Number, required: true, min: 0 },
    pts: { type: Number, min: 0 },
    gstPercent: { type: Number, required: true, min: 0, max: 100 },
    scheme: { type: DistributorSchemeSchema },
  },
  { _id: false }
);

const DistributorStockSchema = new Schema<IDistributorStock>(
  {
    distributorId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    medicineId: {
      type: Schema.Types.ObjectId,
      ref: "Medicine",
      required: true,
      index: true,
    },
    batches: { type: [DistributorBatchSchema], default: [] },
    lastSyncedAt: { type: Date, required: true, default: () => new Date() },
  },
  { timestamps: true }
);

DistributorStockSchema.index(
  { distributorId: 1, medicineId: 1 },
  { unique: true }
);

export const DistributorStock: Model<IDistributorStock> =
  mongoose.models.DistributorStock ||
  mongoose.model<IDistributorStock>("DistributorStock", DistributorStockSchema);
