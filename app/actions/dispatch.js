"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import {
  adminRiderCreateSchema,
  adminRiderUpdateSchema,
  adminShipmentCreateSchema,
  adminVehicleSchema,
  dispatchMessageSchema,
  incidentResolveSchema,
} from "@/lib/rider-validation.mjs";
import { SHIPMENT_STATUSES } from "@/lib/shipment-workflow.mjs";
import { hashAuditIp } from "@/lib/super-admin-auth";
import { getWorkspaceDispatchContext } from "@/lib/workspace-auth";
import {
  assignOrUpdateWorkspaceShipment,
  createWorkspaceRiderAccount,
  createWorkspaceShipment,
  createWorkspaceVehicle,
  resolveWorkspaceIncident,
  sendDispatcherToRiderMessage,
  updateWorkspaceRiderProfile,
} from "@/lib/workspace-dispatch-mutations";

function revalidateDispatchPaths() {
  revalidatePath("/dispatch");
  revalidatePath("/dashboard");
  revalidatePath("/team");
  revalidatePath("/rider/dashboard");
  revalidatePath("/rider/deliveries");
  revalidatePath("/rider/notifications");
}

export async function createVehicleAction(_prevState, formData) {
  const organizationId = String(formData.get("organizationId") || "");
  const auth = await getWorkspaceDispatchContext(organizationId, "vehicles:manage");
  if (!auth.authorized) {
    return { error: "You do not have permission to manage fleet vehicles." };
  }

  const parsed = adminVehicleSchema.safeParse({
    registrationNumber: formData.get("registrationNumber"),
    vehicleType: formData.get("vehicleType"),
    capacityLabel: formData.get("capacityLabel") || "",
    maxWeightKg: formData.get("maxWeightKg"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Check the vehicle fields entered." };
  }

  const reqHeaders = await headers();
  const result = await createWorkspaceVehicle({
    organizationId: auth.organizationId,
    actorUserId: auth.userId,
    input: parsed.data,
    ipHash: hashAuditIp(reqHeaders),
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateDispatchPaths();
  return {
    success: `Vehicle "${result.vehicle.registrationNumber}" added.`,
    updatedAt: new Date().toISOString(),
  };
}

export async function createRiderAccountAction(_prevState, formData) {
  const organizationId = String(formData.get("organizationId") || "");
  const auth = await getWorkspaceDispatchContext(organizationId, "riders:manage");
  if (!auth.authorized) {
    return { error: "You do not have permission to create rider accounts." };
  }

  const parsed = adminRiderCreateSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    employeeCode: formData.get("employeeCode") || "",
    phone: formData.get("phone") || "",
    licenseNumber: formData.get("licenseNumber") || "",
    assignedVehicleId: formData.get("assignedVehicleId") || "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Check the rider details entered." };
  }

  const reqHeaders = await headers();
  const result = await createWorkspaceRiderAccount({
    organizationId: auth.organizationId,
    actorUserId: auth.userId,
    input: parsed.data,
    ipHash: hashAuditIp(reqHeaders),
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateDispatchPaths();
  return {
    success: `Rider account for "${result.user.email}" created.`,
    updatedAt: new Date().toISOString(),
  };
}

export async function updateRiderAdminAction(_prevState, formData) {
  const organizationId = String(formData.get("organizationId") || "");
  const auth = await getWorkspaceDispatchContext(organizationId, "riders:manage");
  if (!auth.authorized) {
    return { error: "You do not have permission to update riders." };
  }

  const parsed = adminRiderUpdateSchema.safeParse({
    riderProfileId: formData.get("riderProfileId"),
    name: formData.get("name"),
    employeeCode: formData.get("employeeCode") || "",
    phone: formData.get("phone") || "",
    licenseNumber: formData.get("licenseNumber") || "",
    emergencyContact: formData.get("emergencyContact") || "",
    status: formData.get("status"),
    statusReason: formData.get("statusReason") || "",
    assignedVehicleId: formData.get("assignedVehicleId") || "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Check the rider fields." };
  }

  const reqHeaders = await headers();
  const result = await updateWorkspaceRiderProfile({
    organizationId: auth.organizationId,
    actorUserId: auth.userId,
    input: parsed.data,
    ipHash: hashAuditIp(reqHeaders),
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateDispatchPaths();
  return {
    success: `Rider profile updated (${result.riderProfile.status.toLowerCase()}).`,
    updatedAt: new Date().toISOString(),
  };
}

export async function createShipmentAction(_prevState, formData) {
  const organizationId = String(formData.get("organizationId") || "");
  const auth = await getWorkspaceDispatchContext(organizationId, "shipments:manage");
  if (!auth.authorized) {
    return { error: "You do not have permission to create shipments." };
  }

  const parsed = adminShipmentCreateSchema.safeParse({
    referenceNumber: formData.get("referenceNumber"),
    assignedRiderId: formData.get("assignedRiderId") || "",
    assignedVehicleId: formData.get("assignedVehicleId") || "",
    priority: formData.get("priority") || "NORMAL",
    customerName: formData.get("customerName"),
    customerPhone: formData.get("customerPhone") || "",
    customerEmail: formData.get("customerEmail") || "",
    pickupAddress: formData.get("pickupAddress"),
    pickupLat: formData.get("pickupLat"),
    pickupLng: formData.get("pickupLng"),
    pickupContactName: formData.get("pickupContactName") || "",
    pickupContactPhone: formData.get("pickupContactPhone") || "",
    deliveryAddress: formData.get("deliveryAddress"),
    deliveryLat: formData.get("deliveryLat"),
    deliveryLng: formData.get("deliveryLng"),
    deliveryContactName: formData.get("deliveryContactName") || "",
    deliveryContactPhone: formData.get("deliveryContactPhone") || "",
    packageDescription: formData.get("packageDescription"),
    packageQuantity: formData.get("packageQuantity") || 1,
    specialInstructions: formData.get("specialInstructions") || "",
    expectedPickupAt: formData.get("expectedPickupAt") || "",
    expectedDeliveryAt: formData.get("expectedDeliveryAt") || "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Check the shipment fields." };
  }

  const reqHeaders = await headers();
  const result = await createWorkspaceShipment({
    organizationId: auth.organizationId,
    actorUserId: auth.userId,
    input: parsed.data,
    ipHash: hashAuditIp(reqHeaders),
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateDispatchPaths();
  return {
    success: `Shipment "${result.shipment.referenceNumber}" created.`,
    updatedAt: new Date().toISOString(),
  };
}

export async function assignShipmentAction(_prevState, formData) {
  const organizationId = String(formData.get("organizationId") || "");
  const auth = await getWorkspaceDispatchContext(organizationId, "shipments:manage");
  if (!auth.authorized) {
    return { error: "You do not have permission to assign shipments." };
  }

  const shipmentId = String(formData.get("shipmentId") || "");
  const assignedRiderId = String(formData.get("assignedRiderId") || "") || null;
  const assignedVehicleId = String(formData.get("assignedVehicleId") || "") || null;
  const rawNextStatus = String(formData.get("nextStatus") || "") || null;
  const notes = String(formData.get("notes") || "").trim() || null;

  if (rawNextStatus && !SHIPMENT_STATUSES.includes(rawNextStatus)) {
    return { error: "Invalid shipment status selected." };
  }

  const reqHeaders = await headers();
  const result = await assignOrUpdateWorkspaceShipment({
    organizationId: auth.organizationId,
    actorUserId: auth.userId,
    shipmentId,
    assignedRiderId,
    assignedVehicleId,
    nextStatus: rawNextStatus,
    notes,
    ipHash: hashAuditIp(reqHeaders),
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateDispatchPaths();
  return {
    success: `Shipment "${result.shipment.referenceNumber}" updated.`,
    updatedAt: new Date().toISOString(),
  };
}

export async function resolveIncidentAction(_prevState, formData) {
  const organizationId = String(formData.get("organizationId") || "");
  const auth = await getWorkspaceDispatchContext(organizationId, "incidents:manage");
  if (!auth.authorized) {
    return { error: "You do not have permission to manage incidents." };
  }

  const parsed = incidentResolveSchema.safeParse({
    incidentId: formData.get("incidentId"),
    status: formData.get("status"),
    resolutionNotes: formData.get("resolutionNotes") || "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid incident update." };
  }

  const reqHeaders = await headers();
  const result = await resolveWorkspaceIncident({
    organizationId: auth.organizationId,
    actorUserId: auth.userId,
    input: parsed.data,
    ipHash: hashAuditIp(reqHeaders),
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateDispatchPaths();
  return {
    success: `Incident marked ${result.incident.status.toLowerCase().replaceAll("_", " ")}.`,
    updatedAt: new Date().toISOString(),
  };
}

export async function sendDispatcherMessageAction(_prevState, formData) {
  const organizationId = String(formData.get("organizationId") || "");
  const auth = await getWorkspaceDispatchContext(organizationId, "dispatch:manage");
  if (!auth.authorized) {
    return { error: "You do not have permission to message riders." };
  }

  const parsed = dispatchMessageSchema.safeParse({
    shipmentId: formData.get("shipmentId") || null,
    recipientUserId: formData.get("recipientUserId") || null,
    body: formData.get("body"),
    isUrgent: formData.get("isUrgent") === "true" || formData.get("isUrgent") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Enter a message." };
  }

  const result = await sendDispatcherToRiderMessage({
    organizationId: auth.organizationId,
    actorUserId: auth.userId,
    input: parsed.data,
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateDispatchPaths();
  return {
    success: "Dispatch message sent to rider.",
    updatedAt: new Date().toISOString(),
  };
}
