import mongoose, { Schema, type Model, type Types } from "mongoose";

export type InvitationType =
  | "ADMIN_INVITE"
  | "ORG_ADMIN_INVITE"
  | "BRANCH_MANAGER_INVITE"
  | "STAFF_INVITE";

export type InvitationStatus = "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED";

export interface IInvitation {
  _id: Types.ObjectId;
  tokenHash: string;
  userId: string;
  email: string;
  fullName: string;
  role: string;
  type: InvitationType;
  organizationId?: Types.ObjectId;
  organizationName?: string;
  status: InvitationStatus;
  expiresAt: Date;
  acceptedAt?: Date;
  invitedByUserId: string;
  invitedByEmail: string;
  createdAt: Date;
  updatedAt: Date;
}

const InvitationSchema = new Schema<IInvitation>(
  {
    tokenHash: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    fullName: { type: String, required: true, trim: true },
    role: { type: String, required: true },
    type: {
      type: String,
      enum: [
        "ADMIN_INVITE",
        "ORG_ADMIN_INVITE",
        "BRANCH_MANAGER_INVITE",
        "STAFF_INVITE",
      ],
      required: true,
    },
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", index: true },
    organizationName: { type: String, trim: true },
    status: {
      type: String,
      enum: ["PENDING", "ACCEPTED", "EXPIRED", "REVOKED"],
      default: "PENDING",
      index: true,
    },
    expiresAt: { type: Date, required: true, index: true },
    acceptedAt: { type: Date },
    invitedByUserId: { type: String, required: true },
    invitedByEmail: { type: String, required: true, lowercase: true, trim: true },
  },
  { timestamps: true }
);

InvitationSchema.index({ email: 1, status: 1 });

export const Invitation: Model<IInvitation> =
  mongoose.models.Invitation ||
  mongoose.model<IInvitation>("Invitation", InvitationSchema);
