import assert from "node:assert/strict";
import test from "node:test";
import { getSafeCallbackUrl } from "../lib/auth-redirects.mjs";
import {
  INVITABLE_ROLES,
  hasOrganizationPermission,
  isRiderRole,
} from "../lib/permissions.mjs";
import {
  MAX_EVIDENCE_BYTES,
  adminShipmentCreateSchema,
  incidentCreateSchema,
  locationUpdateSchema,
  riderProfileUpdateSchema,
  validateEvidenceUpload,
} from "../lib/rider-validation.mjs";
import {
  calculateHaversineMeters,
  estimateTravelMinutes,
  getAllowedNextStatuses,
  validateShipmentTransition,
} from "../lib/shipment-workflow.mjs";

test("RIDER permissions are isolated from admin and organization management", () => {
  assert.equal(isRiderRole("RIDER"), true);
  assert.equal(isRiderRole("DRIVER"), true);
  assert.equal(isRiderRole("DISPATCHER"), false);
  assert.equal(isRiderRole("ADMIN"), false);

  assert.equal(INVITABLE_ROLES.includes("RIDER"), true);
  assert.equal(hasOrganizationPermission("RIDER", "rider:portal"), true);
  assert.equal(hasOrganizationPermission("RIDER", "shipments:assigned_read"), true);
  assert.equal(hasOrganizationPermission("RIDER", "shipments:assigned_update"), true);
  assert.equal(hasOrganizationPermission("RIDER", "team:manage"), false);
  assert.equal(hasOrganizationPermission("RIDER", "riders:manage"), false);
  assert.equal(hasOrganizationPermission("RIDER", "dispatch:manage"), false);
  assert.equal(hasOrganizationPermission("DISPATCHER", "dispatch:manage"), true);
});

test("Rider and Dispatch callback paths are allowed safely", () => {
  assert.equal(getSafeCallbackUrl("/rider/dashboard"), "/rider/dashboard");
  assert.equal(getSafeCallbackUrl("/rider/deliveries"), "/rider/deliveries");
  assert.equal(
    getSafeCallbackUrl("/rider/deliveries/cm00000000000000000000001"),
    "/rider/deliveries/cm00000000000000000000001",
  );
  assert.equal(getSafeCallbackUrl("/dispatch"), "/dispatch");
  assert.equal(getSafeCallbackUrl("https://evil.example/rider/dashboard"), "/dashboard");
});

test("Shipment transition engine enforces valid step-by-step lifecycle and invariants", () => {
  assert.deepEqual(getAllowedNextStatuses("ASSIGNED"), ["ACCEPTED", "REJECTED"]);

  const badSkip = validateShipmentTransition({
    currentStatus: "ASSIGNED",
    nextStatus: "DELIVERED",
    recipientName: "Jane Doe",
  });
  assert.equal(badSkip.ok, false);

  const badQty = validateShipmentTransition({
    currentStatus: "ARRIVED_AT_PICKUP",
    nextStatus: "PICKED_UP",
    collectedQuantity: 5,
    packageQuantity: 3,
  });
  assert.equal(badQty.ok, false);

  const okPickup = validateShipmentTransition({
    currentStatus: "ARRIVED_AT_PICKUP",
    nextStatus: "PICKED_UP",
    collectedQuantity: 3,
    packageQuantity: 3,
    notes: "Sealed pallets verified",
  });
  assert.equal(okPickup.ok, true);
  assert.equal(okPickup.collectedQuantity, 3);

  const missingRecipient = validateShipmentTransition({
    currentStatus: "ARRIVED_AT_DELIVERY",
    nextStatus: "DELIVERED",
    recipientName: "A",
  });
  assert.equal(missingRecipient.ok, false);

  const okDelivered = validateShipmentTransition({
    currentStatus: "ARRIVED_AT_DELIVERY",
    nextStatus: "DELIVERED",
    recipientName: "Alex Mercer",
  });
  assert.equal(okDelivered.ok, true);
  assert.equal(okDelivered.recipientName, "Alex Mercer");

  const missingFailureReason = validateShipmentTransition({
    currentStatus: "IN_TRANSIT",
    nextStatus: "DELIVERY_FAILED",
    failureReason: "no",
  });
  assert.equal(missingFailureReason.ok, false);

  const dispatcherCancel = validateShipmentTransition({
    currentStatus: "ASSIGNED",
    nextStatus: "CANCELLED",
    actorType: "DISPATCHER",
    failureReason: "Customer cancelled consignment",
  });
  assert.equal(dispatcherCancel.ok, true);
});

test("Distance and travel ETA helpers compute plausible geographic metrics", () => {
  const meters = calculateHaversineMeters(24.8607, 67.0011, 24.9056, 67.0822);
  assert.ok(meters > 8000 && meters < 12000);
  const eta = estimateTravelMinutes(meters);
  assert.ok(eta >= 10 && eta <= 30);
  assert.equal(calculateHaversineMeters(null, 67, 24, 67), null);
});

test("Evidence upload validation blocks unsafe MIME types and oversized payloads", () => {
  const valid = validateEvidenceUpload({
    mimeType: "image/jpeg",
    byteSize: 20480,
    fileName: "../pod photo(1).jpg",
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.fileName, ".._pod_photo_1_.jpg");

  const badType = validateEvidenceUpload({
    mimeType: "image/svg+xml",
    byteSize: 512,
    fileName: "payload.svg",
  });
  assert.equal(badType.ok, false);

  const tooBig = validateEvidenceUpload({
    mimeType: "image/png",
    byteSize: MAX_EVIDENCE_BYTES + 1,
    fileName: "huge.png",
  });
  assert.equal(tooBig.ok, false);
});

test("Rider and dispatch Zod schemas reject malformed inputs", () => {
  assert.equal(riderProfileUpdateSchema.safeParse({ name: "A" }).success, false);
  assert.equal(
    riderProfileUpdateSchema.safeParse({
      name: "Tariq Mahmood",
      phone: "+92-300-1234567",
      licenseNumber: "DL-9988",
      emergencyContact: "Sara 0300-7654321",
    }).success,
    true,
  );

  assert.equal(
    incidentCreateSchema.safeParse({
      shipmentId: "cm00000000000000000000001",
      category: "TRAFFIC_ROUTE",
      reason: "Major highway closure near Exit 4",
    }).success,
    true,
  );

  assert.equal(
    locationUpdateSchema.safeParse({
      state: "ACTIVE",
      latitude: 140,
      longitude: 67,
    }).success,
    false,
  );

  assert.equal(
    adminShipmentCreateSchema.safeParse({
      referenceNumber: "CNX-101",
      customerName: "Acme Corp",
      pickupAddress: "100 Main St, Dock 2",
      deliveryAddress: "250 Elm Ave, Suite 12",
      packageDescription: "Cold-chain crate",
      packageQuantity: 4,
    }).success,
    true,
  );
});
