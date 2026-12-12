"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { requireRiderAction } from "@/lib/rider-auth";
import {
  reportRiderIncident,
  sendRiderDispatchMessage,
  transitionRiderShipment,
  updateRiderPersonalProfile,
} from "@/lib/rider-mutations";
import {
  dispatchMessageSchema,
  incidentCreateSchema,
  riderProfileUpdateSchema,
  shipmentTransitionSchema,
} from "@/lib/rider-validation.mjs";
import { hashAuditIp } from "@/lib/super-admin-auth";

function revalidateRiderPaths(shipmentId) {
  revalidatePath("/rider/dashboard");
  revalidatePath("/rider/deliveries");
  revalidatePath("/rider/history");
  revalidatePath("/rider/profile");
  revalidatePath("/rider/notifications");
  revalidatePath("/dispatch");
  if (shipmentId) {
    revalidatePath(`/rider/deliveries/${shipmentId}`);
  }
}

export async function transitionRiderShipmentAction(_prevState, formData) {
  const organizationId = formData.get("organizationId") || null;
  const auth = await requireRiderAction({ organizationId });
  if (!auth.ok) {
    return { error: auth.error };
  }

  const parsed = shipmentTransitionSchema.safeParse({
    shipmentId: formData.get("shipmentId"),
    nextStatus: formData.get("nextStatus"),
    notes: formData.get("notes") || "",
    failureReason: formData.get("failureReason") || "",
    collectedQuantity: formData.get("collectedQuantity"),
    recipientName: formData.get("recipientName") || "",
    latitude: formData.get("latitude"),
    longitude: formData.get("longitude"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Check the shipment update fields." };
  }

  const reqHeaders = await headers();
  const result = await transitionRiderShipment({
    context: auth.context,
    input: parsed.data,
    ipHash: hashAuditIp(reqHeaders),
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateRiderPaths(parsed.data.shipmentId);
  return {
    success: `Shipment updated to ${result.shipment.status.toLowerCase().replaceAll("_", " ")}.`,
    updatedAt: new Date().toISOString(),
  };
}

export async function reportRiderIncidentAction(_prevState, formData) {
  const organizationId = formData.get("organizationId") || null;
  const auth = await requireRiderAction({ organizationId });
  if (!auth.ok) {
    return { error: auth.error };
  }

  const parsed = incidentCreateSchema.safeParse({
    shipmentId: formData.get("shipmentId"),
    category: formData.get("category"),
    reason: formData.get("reason"),
    notes: formData.get("notes") || "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Check the incident report fields." };
  }

  const reqHeaders = await headers();
  const result = await reportRiderIncident({
    context: auth.context,
    input: parsed.data,
    ipHash: hashAuditIp(reqHeaders),
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateRiderPaths(parsed.data.shipmentId);
  return {
    success: "Incident reported and dispatch has been notified.",
    updatedAt: new Date().toISOString(),
  };
}

export async function updateRiderProfileAction(_prevState, formData) {
  const organizationId = formData.get("organizationId") || null;
  const auth = await requireRiderAction({ organizationId });
  if (!auth.ok) {
    return { error: auth.error };
  }

  const parsed = riderProfileUpdateSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone") || "",
    licenseNumber: formData.get("licenseNumber") || "",
    emergencyContact: formData.get("emergencyContact") || "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Check your profile details." };
  }

  const reqHeaders = await headers();
  const result = await updateRiderPersonalProfile({
    context: auth.context,
    input: parsed.data,
    ipHash: hashAuditIp(reqHeaders),
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateRiderPaths();
  return {
    success: "Personal profile updated.",
    updatedAt: new Date().toISOString(),
  };
}

export async function sendRiderMessageAction(_prevState, formData) {
  const organizationId = formData.get("organizationId") || null;
  const auth = await requireRiderAction({ organizationId });
  if (!auth.ok) {
    return { error: auth.error };
  }

  const parsed = dispatchMessageSchema.safeParse({
    shipmentId: formData.get("shipmentId") || null,
    recipientUserId: formData.get("recipientUserId") || null,
    body: formData.get("body"),
    isUrgent: formData.get("isUrgent") === "true" || formData.get("isUrgent") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Enter a valid message." };
  }

  const result = await sendRiderDispatchMessage({
    context: auth.context,
    input: parsed.data,
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateRiderPaths(parsed.data.shipmentId);
  return {
    success: "Message sent to dispatch.",
    updatedAt: new Date().toISOString(),
  };
}

export async function markNotificationsReadAction(_prevState, formData) {
  const organizationId = formData.get("organizationId") || null;
  const auth = await requireRiderAction({ organizationId });
  if (!auth.ok) {
    return { error: auth.error };
  }

  const notificationId = formData.get("notificationId");
  const where = {
    organizationId: auth.context.organization.id,
    userId: auth.context.user.id,
    isRead: false,
  };

  if (typeof notificationId === "string" && notificationId.length > 0) {
    where.id = notificationId;
  }

  await prisma.riderNotification.updateMany({
    where,
    data: { isRead: true, readAt: new Date() },
  });

  revalidateRiderPaths();
  return { success: "Notifications marked as read.", updatedAt: new Date().toISOString() };
}
