import { z } from "zod";
import { INVITABLE_ROLES } from "@/lib/permissions.mjs";

export const organizationNameSchema = z
  .string()
  .trim()
  .min(2, "Enter at least 2 characters.")
  .max(120, "Use 120 characters or fewer.");

export const invitationInputSchema = z.object({
  organizationId: z.string().cuid(),
  email: z.string().trim().email("Enter a valid email address.").max(320),
  role: z.enum(INVITABLE_ROLES),
});

export const invitationTokenSchema = z
  .string()
  .regex(/^[A-Za-z0-9_-]{43}$/, "This invitation link is invalid.");
