import { z } from "zod";
import { phoneRegex } from "./admin";

export const createBranchSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Branch name must be at least 2 characters.")
    .max(140, "Branch name is too long."),
  code: z
    .string()
    .trim()
    .min(2, "Branch code must be at least 2 characters.")
    .max(32, "Branch code must be at most 32 characters.")
    .transform((v) => v.toUpperCase().replace(/[^A-Z0-9_-]/g, ""))
    .refine((v) => v.length >= 2, {
      message: "Branch code must contain at least 2 letters or numbers.",
    }),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Enter a valid phone number (8–20 digits)."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .toLowerCase()
    .optional()
    .or(z.literal("")),
  drugLicenseNumber: z
    .string()
    .trim()
    .max(60, "Drug license number is too long.")
    .optional()
    .or(z.literal("")),
  address: z.object({
    line1: z
      .string()
      .trim()
      .min(3, "Street address must be at least 3 characters.")
      .max(200, "Street address is too long."),
    city: z
      .string()
      .trim()
      .min(2, "City is required.")
      .max(100, "City name is too long."),
    state: z
      .string()
      .trim()
      .min(2, "State is required.")
      .max(100, "State name is too long."),
    pincode: z
      .string()
      .trim()
      .min(4, "Pincode is required.")
      .max(16, "Pincode is too long."),
    country: z.string().trim().min(2).max(80).default("India"),
  }),
});
