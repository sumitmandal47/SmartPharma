import { z } from "zod";
import { STAFF_ROLES } from "@/lib/auth/roles";
import { STAFF_PERMISSIONS } from "@/lib/staff/permissions";
import { phoneRegex } from "@/lib/validations/admin";

export const createStaffSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(120, "Full name is too long."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .toLowerCase(),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Enter a valid mobile number (8–20 digits)."),
  role: z.enum(STAFF_ROLES, {
    message: "Please select a valid staff role.",
  }),
  branchId: z.string().trim().min(1, "Please assign a branch."),
  permissions: z
    .array(z.enum(STAFF_PERMISSIONS))
    .optional(),
});

export const updateStaffSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(120, "Full name is too long.")
      .optional(),
    phone: z
      .string()
      .trim()
      .regex(phoneRegex, "Enter a valid mobile number (8–20 digits).")
      .optional(),
    role: z.enum(STAFF_ROLES).optional(),
    branchId: z.string().trim().min(1, "Branch assignment is required.").optional(),
    permissions: z.array(z.enum(STAFF_PERMISSIONS)).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });

export const updateStaffStatusSchema = z.object({
  action: z.enum(["ACTIVATE", "DEACTIVATE", "BLOCK", "UNBLOCK"]),
  reason: z.string().trim().max(500).optional(),
});
