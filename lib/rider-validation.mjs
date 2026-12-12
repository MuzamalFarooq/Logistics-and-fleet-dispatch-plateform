import { z } from "zod";
import {
  INCIDENT_CATEGORIES,
  INCIDENT_STATUSES,
  SHIPMENT_PRIORITIES,
  SHIPMENT_STATUSES,
} from "./shipment-workflow.mjs";

const optionalTrimmed = (max) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .or(z.literal(""))
    .transform((value) => (value ? value : null));

const optionalCoord = (min, max) =>
  z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? null : Number(value)),
    z.number().min(min).max(max).nullable(),
  );

export const ALLOWED_EVIDENCE_MIME_TYPES = Object.freeze([
  "image/png",
  "image/jpeg",
  "image/webp",
]);

export const MAX_EVIDENCE_BYTES = 1572864; // 1.5 MB

export function validateEvidenceUpload({ mimeType, byteSize, fileName }) {
  if (!ALLOWED_EVIDENCE_MIME_TYPES.includes(mimeType)) {
    return {
      ok: false,
      error: "Only PNG, JPEG, and WebP images are supported for delivery evidence.",
    };
  }

  if (!Number.isFinite(byteSize) || byteSize <= 0 || byteSize > MAX_EVIDENCE_BYTES) {
    return {
      ok: false,
      error: "Evidence file must be between 1 byte and 1.5 MB.",
    };
  }

  const safeName = String(fileName || "evidence.png")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(0, 120);

  return { ok: true, fileName: safeName || "evidence.png" };
}

export const riderProfileUpdateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must contain at least 2 characters.")
    .max(120, "Full name must be 120 characters or fewer."),
  phone: optionalTrimmed(40),
  licenseNumber: optionalTrimmed(80),
  emergencyContact: optionalTrimmed(160),
});

export const shipmentTransitionSchema = z.object({
  shipmentId: z.string().cuid("Invalid shipment identifier."),
  nextStatus: z.enum(SHIPMENT_STATUSES),
  notes: optionalTrimmed(1000),
  failureReason: optionalTrimmed(1000),
  collectedQuantity: z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? undefined : Number(value)),
    z.number().int().min(1).max(10000).optional(),
  ),
  recipientName: optionalTrimmed(120),
  latitude: optionalCoord(-90, 90),
  longitude: optionalCoord(-180, 180),
});

export const incidentCreateSchema = z.object({
  shipmentId: z.string().cuid("Invalid shipment identifier."),
  category: z.enum(INCIDENT_CATEGORIES),
  reason: z
    .string()
    .trim()
    .min(5, "Describe the issue in at least 5 characters.")
    .max(1000, "Reason must be 1000 characters or fewer."),
  notes: optionalTrimmed(1000),
});

export const incidentResolveSchema = z.object({
  incidentId: z.string().cuid("Invalid incident identifier."),
  status: z.enum(INCIDENT_STATUSES),
  resolutionNotes: optionalTrimmed(1000),
});

export const locationUpdateSchema = z.object({
  state: z.enum(["ACTIVE", "PAUSED", "STOPPED"]),
  shipmentId: z.string().cuid().optional().nullable(),
  latitude: optionalCoord(-90, 90),
  longitude: optionalCoord(-180, 180),
  accuracyMeters: z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? null : Number(value)),
    z.number().min(0).max(50000).nullable(),
  ),
  speedMps: z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? null : Number(value)),
    z.number().min(0).max(200).nullable(),
  ),
  headingDeg: z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? null : Number(value)),
    z.number().min(0).max(360).nullable(),
  ),
});

export const dispatchMessageSchema = z.object({
  shipmentId: z.string().cuid().optional().nullable(),
  recipientUserId: z.string().cuid().optional().nullable(),
  body: z
    .string()
    .trim()
    .min(1, "Enter a message before sending.")
    .max(2000, "Message must be 2000 characters or fewer."),
  isUrgent: z.boolean().default(false),
});

export const adminVehicleSchema = z.object({
  registrationNumber: z
    .string()
    .trim()
    .min(2, "Registration number is required.")
    .max(40),
  vehicleType: z.string().trim().min(2, "Vehicle type is required.").max(60),
  capacityLabel: optionalTrimmed(80),
  maxWeightKg: z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? null : Number(value)),
    z.number().int().min(1).max(200000).nullable(),
  ),
});

export const adminRiderCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email("Enter a valid email address.").max(320),
  password: z
    .string()
    .min(12, "Password must contain at least 12 characters.")
    .max(72, "Password must be 72 bytes or fewer.")
    .refine(
      (value) => new TextEncoder().encode(value).length <= 72,
      "Password must be 72 bytes or fewer.",
    ),
  employeeCode: optionalTrimmed(40),
  phone: optionalTrimmed(40),
  licenseNumber: optionalTrimmed(80),
  assignedVehicleId: z.string().cuid().optional().or(z.literal("")),
});

export const adminRiderUpdateSchema = z.object({
  riderProfileId: z.string().cuid("Invalid rider identifier."),
  name: z.string().trim().min(2).max(120),
  employeeCode: optionalTrimmed(40),
  phone: optionalTrimmed(40),
  licenseNumber: optionalTrimmed(80),
  emergencyContact: optionalTrimmed(160),
  status: z.enum(["ACTIVE", "SUSPENDED", "DEACTIVATED"]),
  statusReason: optionalTrimmed(500),
  assignedVehicleId: z.string().cuid().optional().or(z.literal("")),
});

export const adminShipmentCreateSchema = z.object({
  referenceNumber: z.string().trim().min(2).max(60),
  assignedRiderId: z.string().cuid().optional().or(z.literal("")),
  assignedVehicleId: z.string().cuid().optional().or(z.literal("")),
  priority: z.enum(SHIPMENT_PRIORITIES).default("NORMAL"),
  customerName: z.string().trim().min(2).max(120),
  customerPhone: optionalTrimmed(40),
  customerEmail: z.string().trim().email().max(320).optional().or(z.literal("")),
  pickupAddress: z.string().trim().min(4).max(320),
  pickupLat: optionalCoord(-90, 90),
  pickupLng: optionalCoord(-180, 180),
  pickupContactName: optionalTrimmed(120),
  pickupContactPhone: optionalTrimmed(40),
  deliveryAddress: z.string().trim().min(4).max(320),
  deliveryLat: optionalCoord(-90, 90),
  deliveryLng: optionalCoord(-180, 180),
  deliveryContactName: optionalTrimmed(120),
  deliveryContactPhone: optionalTrimmed(40),
  packageDescription: z.string().trim().min(2).max(320),
  packageQuantity: z.coerce.number().int().min(1).max(10000).default(1),
  specialInstructions: optionalTrimmed(1500),
  expectedPickupAt: z.string().optional().or(z.literal("")),
  expectedDeliveryAt: z.string().optional().or(z.literal("")),
});
