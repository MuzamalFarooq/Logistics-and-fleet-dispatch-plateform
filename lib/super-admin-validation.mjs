import { z } from "zod";
import {
  BILLING_INTERVALS,
  ORGANIZATION_STATUSES,
  SUBSCRIPTION_STATUSES,
} from "./super-admin-policy.mjs";

const optionalPositiveInt = z.preprocess(
  (value) => {
    if (value === "" || value === null || value === undefined) {
      return null;
    }
    return Number(value);
  },
  z.number().int().min(1, "Limits must be at least 1.").max(1000000).nullable(),
);

export const organizationStatusMutationSchema = z.object({
  organizationId: z.string().cuid("Invalid organization identifier."),
  status: z.enum(ORGANIZATION_STATUSES),
  reason: z.string().trim().max(1000, "Reason must be 1000 characters or fewer.").optional(),
});

export const subscriptionPlanSchema = z.object({
  planId: z.string().cuid().optional().or(z.literal("")),
  name: z
    .string()
    .trim()
    .min(2, "Plan name must contain at least 2 characters.")
    .max(80, "Plan name must be 80 characters or fewer."),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must use lowercase letters, numbers, and hyphens.")
    .min(2, "Slug must contain at least 2 characters.")
    .max(80, "Slug must be 80 characters or fewer."),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  priceCents: z.coerce
    .number()
    .int("Price must be a whole number of cents.")
    .min(0, "Price cannot be negative.")
    .max(100000000, "Price exceeds supported limit."),
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, "Use a 3-letter currency code such as USD.")
    .default("USD"),
  billingInterval: z.enum(BILLING_INTERVALS),
  isActive: z.boolean().default(true),
  maxUsers: optionalPositiveInt,
  maxVehicles: optionalPositiveInt,
  maxMonthlyShipments: optionalPositiveInt,
  features: z
    .array(z.string().trim().min(1).max(120))
    .max(20, "Specify up to 20 features per plan.")
    .default([]),
});

export const togglePlanSchema = z.object({
  planId: z.string().cuid("Invalid plan identifier."),
  isActive: z.boolean(),
});

export const assignOrganizationPlanSchema = z.object({
  organizationId: z.string().cuid("Invalid organization identifier."),
  planId: z.string().cuid("Invalid plan identifier."),
  status: z.enum(SUBSCRIPTION_STATUSES).default("ACTIVE"),
  reason: z.string().trim().max(500).optional(),
});

export const platformSettingsSchema = z.object({
  platformName: z
    .string()
    .trim()
    .min(2, "Platform name must contain at least 2 characters.")
    .max(120, "Platform name must be 120 characters or fewer."),
  supportEmail: z
    .string()
    .trim()
    .email("Enter a valid support email address.")
    .max(320)
    .optional()
    .or(z.literal("")),
  supportUrl: z
    .string()
    .trim()
    .url("Support URL must be a valid http or https URL.")
    .refine((value) => /^https?:\/\//i.test(value), "Support URL must use http or https.")
    .optional()
    .or(z.literal("")),
  allowOrganizationRegistration: z.boolean(),
  requireOrganizationApproval: z.boolean(),
  maintenanceMode: z.boolean(),
  defaultPlanId: z.string().cuid("Invalid default plan identifier.").optional().or(z.literal("")),
  defaultMaxMembersPerOrg: z.coerce
    .number()
    .int()
    .min(1, "Default member limit must be at least 1.")
    .max(100000),
  defaultMaxVehiclesPerOrg: z.coerce
    .number()
    .int()
    .min(1, "Default vehicle limit must be at least 1.")
    .max(100000),
});
