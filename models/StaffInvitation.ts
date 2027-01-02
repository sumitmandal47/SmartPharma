import mongoose, { Schema, type Model, type Types } from "mongoose";
import { STAFF_ROLES, type StaffRole } from "@/lib/auth/roles";

export const STAFF_INVITATION_STATUSES = [
  "PENDING",
  "ACCEPTED",
  "EXPIRED",
  "REVOKED",
] as const;
export type StaffInvitationStatus = (typeof STAFF_INVITATION_STATUSES)[number];

export const STAFF_INVITATION_PURPOSES = [
  "INVITATION",
  "PASSWORD_RESET",
] as const;
export type StaffInvitationPurpose = (typeof STAFF_INVITATION_PURPOSES)[number];

export interface IStaffInvitation {
  _id: Types.ObjectId;
  tokenHash: string;
  userId: string;
  membershipId: Types.ObjectId;
  organisationId: Types.ObjectId;
  branchId: Types.ObjectId;
  email: string;
  fullName: string;
  role: StaffRole;
  purpose: StaffInvitationPurpose;
  organizationName?: string;
  status: StaffInvitationStatus;
  expiresAt: Date;
  acceptedAt?: Date;
  invitedByUserId: string;
  invitedByEmail: string;
  createdAt: Date;
  updatedAt: Date;
}

const StaffInvitationSchema = new Schema<IStaffInvitation>(
  {
    tokenHash: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    membershipId: {
      type: Schema.Types.ObjectId,
      ref: "OrganisationMembership",
      required: true,
      index: true,
    },
    organisationId: {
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
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    fullName: { type: String, required: true, trim: true, maxlength: 140 },
    role: { type: String, enum: STAFF_ROLES, required: true },
    purpose: {
      type: String,
      enum: STAFF_INVITATION_PURPOSES,
      default: "INVITATION",
      required: true,
    },
    organizationName: { type: String, trim: true },
    status: {
      type: String,
      enum: STAFF_INVITATION_STATUSES,
      default: "PENDING",
      required: true,
      index: true,
    },
    expiresAt: { type: Date, required: true, index: true },
    acceptedAt: { type: Date },
    invitedByUserId: { type: String, required: true },
    invitedByEmail: { type: String, required: true, lowercase: true, trim: true },
  },
  {
    collection: "staff_invitations",
    timestamps: true,
  }
);

StaffInvitationSchema.index({ organisationId: 1, email: 1, status: 1 });

export const StaffInvitation: Model<IStaffInvitation> =
  mongoose.models.StaffInvitation ||
  mongoose.model<IStaffInvitation>("StaffInvitation", StaffInvitationSchema);

