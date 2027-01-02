import mongoose, { Schema, type Model, type Types } from "mongoose";
import { STAFF_ROLES, type StaffRole } from "@/lib/auth/roles";

export interface IStaffPermission {
  _id: Types.ObjectId;
  key: string;
  label: string;
  description: string;
  module: string;
  defaultRoles: StaffRole[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const StaffPermissionSchema = new Schema<IStaffPermission>(
  {
    key: { type: String, required: true, unique: true, trim: true, index: true },
    label: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 300 },
    module: { type: String, required: true, trim: true, maxlength: 80 },
    defaultRoles: {
      type: [String],
      enum: STAFF_ROLES,
      default: [],
    },
    isActive: { type: Boolean, default: true, index: true },
  },
  {
    collection: "staff_permissions",
    timestamps: true,
  }
);

export const StaffPermission: Model<IStaffPermission> =
  mongoose.models.StaffPermission ||
  mongoose.model<IStaffPermission>("StaffPermission", StaffPermissionSchema);

