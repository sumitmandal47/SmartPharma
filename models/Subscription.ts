import mongoose, { Schema, type Model, type Types } from "mongoose";

export const SUBSCRIPTION_PLANS = ["TRIAL", "STARTER", "GROWTH", "ENTERPRISE"] as const;
export type SubscriptionPlan = (typeof SUBSCRIPTION_PLANS)[number];

export const SUBSCRIPTION_STATUSES = [
  "TRIALING",
  "ACTIVE",
  "PAST_DUE",
  "SUSPENDED",
  "CANCELLED",
] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export const BILLING_CYCLES = ["MONTHLY", "YEARLY"] as const;
export type BillingCycle = (typeof BILLING_CYCLES)[number];

export interface ISubscription {
  _id: Types.ObjectId;
  organizationId: Types.ObjectId;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  maxBranches: number;
  maxUsers: number;
  trialEndsAt?: Date;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  notes?: string;
  updatedByUserId: string;
  createdAt: Date;
  updatedAt: Date;
}

const SubscriptionSchema = new Schema<ISubscription>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      unique: true,
      index: true,
    },
    plan: {
      type: String,
      enum: SUBSCRIPTION_PLANS,
      default: "TRIAL",
      index: true,
    },
    status: {
      type: String,
      enum: SUBSCRIPTION_STATUSES,
      default: "TRIALING",
      index: true,
    },
    billingCycle: {
      type: String,
      enum: BILLING_CYCLES,
      default: "MONTHLY",
    },
    maxBranches: { type: Number, default: 2, min: 1, max: 1000 },
    maxUsers: { type: Number, default: 10, min: 1, max: 5000 },
    trialEndsAt: { type: Date },
    currentPeriodStart: { type: Date, required: true, default: () => new Date() },
    currentPeriodEnd: { type: Date, required: true },
    notes: { type: String, trim: true, maxlength: 500 },
    updatedByUserId: { type: String, required: true },
  },
  { timestamps: true }
);

export const Subscription: Model<ISubscription> =
  mongoose.models.Subscription ||
  mongoose.model<ISubscription>("Subscription", SubscriptionSchema);
