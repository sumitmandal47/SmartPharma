import mongoose, { Schema, type Model, type Types } from "mongoose";

export type OrganizationStatus = "ACTIVE" | "SUSPENDED" | "PENDING_SETUP";

export interface IOrganization {
  _id: Types.ObjectId;
  companyName: string;
  slug: string;
  businessEmail: string;
  phone: string;
  address: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  gstNumber?: string;
  owner: {
    userId?: string;
    fullName: string;
    email: string;
    phone: string;
  };
  status: OrganizationStatus;
  createdByUserId: string;
  createdByEmail: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrganizationSchema = new Schema<IOrganization>(
  {
    companyName: { type: String, required: true, trim: true, maxlength: 160 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    businessEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: { type: String, required: true, trim: true },
    address: {
      line1: { type: String, required: true, trim: true },
      line2: { type: String, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      pincode: { type: String, required: true, trim: true },
      country: { type: String, default: "India", trim: true },
    },
    gstNumber: {
      type: String,
      uppercase: true,
      trim: true,
      sparse: true,
      unique: true,
    },
    owner: {
      userId: { type: String, index: true },
      fullName: { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      phone: { type: String, required: true, trim: true },
    },
    status: {
      type: String,
      enum: ["ACTIVE", "SUSPENDED", "PENDING_SETUP"],
      default: "PENDING_SETUP",
      index: true,
    },
    createdByUserId: { type: String, required: true },
    createdByEmail: { type: String, required: true, lowercase: true, trim: true },
  },
  { timestamps: true }
);

export const Organization: Model<IOrganization> =
  mongoose.models.Organization ||
  mongoose.model<IOrganization>("Organization", OrganizationSchema);
