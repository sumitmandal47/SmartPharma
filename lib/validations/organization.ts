import { z } from "zod";
import { phoneRegex } from "./admin";
import {
  BILLING_CYCLES,
  SUBSCRIPTION_PLANS,
  SUBSCRIPTION_STATUSES,
} from "@/models/Subscription";

export const gstRegex =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export const createOrganizationSchema = z.object({
  companyName: z.string().trim().min(2, "Company name is required.").max(160),
  businessEmail: z
    .string()
    .trim()
    .email("Valid business email is required.")
    .toLowerCase(),
  phone: z.string().trim().regex(phoneRegex, "Valid business phone is required."),
  gstNumber: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .refine((v) => v === "" || gstRegex.test(v), {
      message: "Enter a valid 15-character Indian GST number (or leave blank).",
    })
    .optional(),
  address: z.object({
    line1: z.string().trim().min(3, "Address line 1 is required.").max(200),
    line2: z.string().trim().max(200).optional(),
    city: z.string().trim().min(2, "City is required.").max(100),
    state: z.string().trim().min(2, "State is required.").max(100),
    pincode: z.string().trim().min(4, "Pincode is required.").max(16),
    country: z.string().trim().min(2).max(80).default("India"),
  }),
  owner: z.object({
    fullName: z.string().trim().min(2, "Owner full name is required.").max(120),
    email: z.string().trim().email("Valid owner email is required.").toLowerCase(),
    phone: z.string().trim().regex(phoneRegex, "Valid owner phone is required."),
  }),
  initialBranch: z.object({
    name: z.string().trim().min(2, "Branch name is required.").max(140),
    code: z
      .string()
      .trim()
      .min(2, "Branch code is required.")
      .max(20)
      .transform((v) => v.toUpperCase().replace(/[^A-Z0-9_-]/g, "")),
    phone: z.string().trim().regex(phoneRegex, "Valid branch phone is required."),
    email: z
      .string()
      .trim()
      .email("Valid branch email required.")
      .toLowerCase()
      .optional()
      .or(z.literal("")),
    drugLicenseNumber: z.string().trim().max(60).optional(),
    address: z.object({
      line1: z.string().trim().min(3, "Branch address is required.").max(200),
      city: z.string().trim().min(2, "Branch city is required.").max(100),
      state: z.string().trim().min(2, "Branch state is required.").max(100),
      pincode: z.string().trim().min(4, "Branch pincode is required.").max(16),
      country: z.string().trim().min(2).max(80).default("India"),
    }),
  }),
  subscription: z
    .object({
      plan: z.enum(SUBSCRIPTION_PLANS).default("TRIAL"),
      billingCycle: z.enum(BILLING_CYCLES).default("MONTHLY"),
      maxBranches: z.coerce.number().int().min(1).max(1000).optional(),
      maxUsers: z.coerce.number().int().min(1).max(5000).optional(),
    })
    .optional(),
});

export const updateOrganizationSchema = z
  .object({
    companyName: z.string().trim().min(2).max(160).optional(),
    businessEmail: z.string().trim().email().toLowerCase().optional(),
    phone: z.string().trim().regex(phoneRegex).optional(),
    gstNumber: z
      .string()
      .trim()
      .transform((v) => v.toUpperCase())
      .refine((v) => v === "" || gstRegex.test(v), {
        message: "Enter a valid 15-character Indian GST number.",
      })
      .optional(),
    status: z.enum(["ACTIVE", "SUSPENDED", "PENDING_SETUP"]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });

export const updateSubscriptionSchema = z
  .object({
    plan: z.enum(SUBSCRIPTION_PLANS).optional(),
    status: z.enum(SUBSCRIPTION_STATUSES).optional(),
    billingCycle: z.enum(BILLING_CYCLES).optional(),
    maxBranches: z.coerce.number().int().min(1).max(1000).optional(),
    maxUsers: z.coerce.number().int().min(1).max(5000).optional(),
    currentPeriodEnd: z.string().datetime().optional(),
    notes: z.string().trim().max(500).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });
