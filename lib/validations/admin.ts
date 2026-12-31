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
