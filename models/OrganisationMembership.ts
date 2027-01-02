import mongoose, { Schema, type Model, type Types } from "mongoose";

export const MEMBERSHIP_ROLES = [
  "ORGANIZATION_ADMIN",
  "BRANCH_MANAGER",
  "PHARMACIST",
  "SALES_STAFF",
  "STAFF",
] as const;
export type MembershipRole = (typeof MEMBERSHIP_ROLES)[number];

export const MEMBERSHIP_STATUSES = [
  "INVITED",
  "ACTIVE",
  "INACTIVE",
  "BLOCKED",
] as const;
export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number];

export interface IOrganisationMembership {
  _id: Types.ObjectId;
  userId: string;
  organisationId: Types.ObjectId;
  branchId: Types.ObjectId;
  role: MembershipRole;
  status: MembershipStatus;
  permissions: string[];
  invitedByUserId?: string;
  invitedByEmail?: string;
  invitedAt?: Date;
  joinedAt?: Date;
  deactivatedAt?: Date;
  deactivatedByUserId?: string;
  blockedAt?: Date;
  blockedByUserId?: string;
  blockedByEmail?: string;
  blockReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrganisationMembershipSchema = new Schema<IOrganisationMembership>(
  {
    userId: { type: String, required: true, index: true },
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
    role: {
      type: String,
      enum: MEMBERSHIP_ROLES,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: MEMBERSHIP_STATUSES,
      default: "INVITED",
      required: true,
      index: true,
    },
    permissions: { type: [String], default: [] },
    invitedByUserId: { type: String },
    invitedByEmail: { type: String, lowercase: true, trim: true },
    invitedAt: { type: Date },
    joinedAt: { type: Date },
    deactivatedAt: { type: Date },
    deactivatedByUserId: { type: String },
    blockedAt: { type: Date },
    blockedByUserId: { type: String },
    blockedByEmail: { type: String, lowercase: true, trim: true },
    blockReason: { type: String, trim: true, maxlength: 500 },
  },
  {
    collection: "organisation_memberships",
    timestamps: true,
  }
);

OrganisationMembershipSchema.index(
  { userId: 1, organisationId: 1 },
  { unique: true }
);
OrganisationMembershipSchema.index({ organisationId: 1, status: 1 });
OrganisationMembershipSchema.index({ organisationId: 1, branchId: 1, status: 1 });

export const OrganisationMembership: Model<IOrganisationMembership> =
  mongoose.models.OrganisationMembership ||
  mongoose.model<IOrganisationMembership>(
    "OrganisationMembership",
    OrganisationMembershipSchema
  );
