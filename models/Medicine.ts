import mongoose, { Schema, type Model, type Types } from "mongoose";

export const MEDICINE_SCHEDULES = ["OTC", "H", "H1", "X"] as const;
export type MedicineSchedule = (typeof MEDICINE_SCHEDULES)[number];

export const MEDICINE_STATUSES = ["ACTIVE", "DISCONTINUED", "ARCHIVED"] as const;
export type MedicineStatus = (typeof MEDICINE_STATUSES)[number];

export interface IMedicineSalt {
  name: string;
  strength: string;
  unit: string;
}

export interface IMedicine {
  _id: Types.ObjectId;
  brandName: string;
  genericName: string;
  manufacturer: string;
  dosageForm: string;
  packSize: string;
  salts: IMedicineSalt[];
  schedule: MedicineSchedule;
  rxRequired: boolean;
  hsnCode: string;
  gstPercent: number;
  mrp: number;
  barcode?: string;
  organizationId?: Types.ObjectId;
  status: MedicineStatus;
  createdBy: string;
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const MedicineSaltSchema = new Schema<IMedicineSalt>(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    strength: { type: String, required: true, trim: true, maxlength: 40 },
    unit: { type: String, required: true, trim: true, maxlength: 30 },
  },
  { _id: false }
);

const MedicineSchema = new Schema<IMedicine>(
  {
    brandName: { type: String, required: true, trim: true, maxlength: 180, index: true },
    genericName: { type: String, required: true, trim: true, maxlength: 220, index: true },
    manufacturer: { type: String, required: true, trim: true, maxlength: 180, index: true },
    dosageForm: { type: String, required: true, trim: true, maxlength: 80 },
    packSize: { type: String, required: true, trim: true, maxlength: 80 },
    salts: { type: [MedicineSaltSchema], default: [] },
    schedule: {
      type: String,
      enum: MEDICINE_SCHEDULES,
      default: "OTC",
      required: true,
      index: true,
    },
    rxRequired: { type: Boolean, default: false, required: true },
    hsnCode: { type: String, required: true, trim: true, uppercase: true, maxlength: 20 },
    gstPercent: { type: Number, required: true, min: 0, max: 100 },
    mrp: { type: Number, required: true, min: 0 },
    barcode: {
      type: String,
      trim: true,
      maxlength: 64,
      sparse: true,
      unique: true,
    },
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      index: true,
    },
    status: {
      type: String,
      enum: MEDICINE_STATUSES,
      default: "ACTIVE",
      required: true,
      index: true,
    },
    createdBy: { type: String, required: true },
    updatedBy: { type: String, required: true },
  },
  { timestamps: true }
);

MedicineSchema.index({ status: 1, schedule: 1, brandName: 1 });
MedicineSchema.index({ status: 1, "salts.name": 1 });
MedicineSchema.index({ organizationId: 1, status: 1, updatedAt: -1 });

export const Medicine: Model<IMedicine> =
  mongoose.models.Medicine ||
  mongoose.model<IMedicine>("Medicine", MedicineSchema);
