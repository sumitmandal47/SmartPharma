import { z } from "zod";
import { ADMIN_ASSIGNABLE_PERMISSIONS } from "@/lib/auth/roles";

export const phoneRegex = /^[+]?[\d\s\-()]{8,20}$/;

export const createAdminSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(120, "Full name is too long."),
  email: z.string().trim().email("Valid email address is required.").toLowerCase(),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Enter a valid phone number (8–20 digits)."),
  permissions: z
    .array(z.enum(ADMIN_ASSIGNABLE_PERMISSIONS))
    .min(1, "Select at least one permission for the Admin account."),
  status: z.enum(["PENDING_INVITATION", "SUSPENDED"]).optional().default("PENDING_INVITATION"),
});

export const updateAdminSchema = z
  .object({
    fullName: z.string().trim().min(2).max(120).optional(),
    phone: z.string().trim().regex(phoneRegex, "Enter a valid phone number.").optional(),
    permissions: z.array(z.enum(ADMIN_ASSIGNABLE_PERMISSIONS)).optional(),
    status: z.enum(["ACTIVE", "SUSPENDED", "PENDING_INVITATION"]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });

const gstRegex =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export const updateOrgAdminSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(120, "Full name is too long.")
      .optional(),
    email: z
      .string()
      .trim()
      .email("Valid email address is required.")
      .toLowerCase()
      .optional(),
    phone: z
      .string()
      .trim()
      .regex(phoneRegex, "Enter a valid phone number (8–20 digits).")
      .optional(),
    status: z.enum(["ACTIVE", "SUSPENDED", "PENDING_INVITATION"]).optional(),
    companyName: z
      .string()
      .trim()
      .min(2, "Organisation name must be at least 2 characters.")
      .max(160, "Organisation name is too long.")
      .optional(),
    businessEmail: z
      .string()
      .trim()
      .email("Valid business email is required.")
      .toLowerCase()
      .optional(),
    orgPhone: z
      .string()
      .trim()
      .regex(phoneRegex, "Enter a valid organisation phone number.")
      .optional(),
    gstNumber: z
      .string()
      .trim()
      .transform((v) => v.toUpperCase())
      .refine((v) => v === "" || gstRegex.test(v), {
        message: "Enter a valid 15-character Indian GST number (or leave blank).",
      })
      .optional(),
    orgStatus: z.enum(["ACTIVE", "SUSPENDED", "PENDING_SETUP"]).optional(),
    address: z
      .object({
        line1: z.string().trim().min(3, "Address line 1 is required.").max(200),
        line2: z.string().trim().max(200).optional(),
        city: z.string().trim().min(2, "City is required.").max(100),
        state: z.string().trim().min(2, "State is required.").max(100),
        pincode: z.string().trim().min(4, "Pincode is required.").max(16),
        country: z.string().trim().min(2).max(80).default("India"),
      })
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });

export const blockOrgAdminSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, "Please provide a clear reason (at least 5 characters).")
    .max(500, "Reason must be 500 characters or fewer."),
  suspendOrganization: z.boolean().optional().default(true),
});

export const unblockOrgAdminSchema = z.object({
  restoreOrganization: z.boolean().optional().default(true),
  note: z.string().trim().max(500).optional(),
});

export const impersonateUserSchema = z.object({
  userId: z.string().trim().min(1, "Target user ID is required."),
});
