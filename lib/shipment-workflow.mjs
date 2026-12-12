export const SHIPMENT_STATUSES = Object.freeze([
  "ASSIGNED",
  "ACCEPTED",
  "EN_ROUTE_TO_PICKUP",
  "ARRIVED_AT_PICKUP",
  "PICKED_UP",
  "IN_TRANSIT",
  "ARRIVED_AT_DELIVERY",
  "DELIVERED",
  "REJECTED",
  "FAILED_PICKUP",
  "DELIVERY_FAILED",
  "RESCHEDULED",
  "CANCELLED",
  "RETURNED",
]);

export const ACTIVE_SHIPMENT_STATUSES = Object.freeze([
  "ASSIGNED",
  "ACCEPTED",
  "EN_ROUTE_TO_PICKUP",
  "ARRIVED_AT_PICKUP",
  "PICKED_UP",
  "IN_TRANSIT",
  "ARRIVED_AT_DELIVERY",
]);

export const HISTORY_SHIPMENT_STATUSES = Object.freeze([
  "DELIVERED",
  "REJECTED",
  "FAILED_PICKUP",
  "DELIVERY_FAILED",
  "RESCHEDULED",
  "CANCELLED",
  "RETURNED",
]);

export const SHIPMENT_PRIORITIES = Object.freeze([
  "LOW",
  "NORMAL",
  "HIGH",
  "URGENT",
]);

export const INCIDENT_CATEGORIES = Object.freeze([
  "CUSTOMER_UNAVAILABLE",
  "INCORRECT_ADDRESS",
  "PICKUP_CLOSED",
  "PACKAGE_DAMAGED",
  "PACKAGE_MISSING",
  "VEHICLE_BREAKDOWN",
  "TRAFFIC_ROUTE",
  "DELIVERY_REFUSED",
  "OTHER",
]);

export const INCIDENT_STATUSES = Object.freeze([
  "OPEN",
  "UNDER_REVIEW",
  "RESOLVED",
  "DISMISSED",
]);

export const RIDER_TRANSITIONS = Object.freeze({
  ASSIGNED: new Set(["ACCEPTED", "REJECTED"]),
  ACCEPTED: new Set(["EN_ROUTE_TO_PICKUP", "ARRIVED_AT_PICKUP", "FAILED_PICKUP"]),
  EN_ROUTE_TO_PICKUP: new Set(["ARRIVED_AT_PICKUP", "FAILED_PICKUP"]),
  ARRIVED_AT_PICKUP: new Set(["PICKED_UP", "FAILED_PICKUP"]),
  PICKED_UP: new Set(["IN_TRANSIT", "ARRIVED_AT_DELIVERY", "DELIVERY_FAILED", "RETURNED"]),
  IN_TRANSIT: new Set(["ARRIVED_AT_DELIVERY", "DELIVERY_FAILED", "RESCHEDULED", "RETURNED"]),
  ARRIVED_AT_DELIVERY: new Set(["DELIVERED", "DELIVERY_FAILED", "RESCHEDULED", "RETURNED"]),
  DELIVERED: new Set([]),
  REJECTED: new Set([]),
  FAILED_PICKUP: new Set([]),
  DELIVERY_FAILED: new Set([]),
  RESCHEDULED: new Set([]),
  CANCELLED: new Set([]),
  RETURNED: new Set([]),
});

export const DISPATCHER_TRANSITIONS = Object.freeze({
  ASSIGNED: new Set(["CANCELLED", "RESCHEDULED"]),
  ACCEPTED: new Set(["ASSIGNED", "CANCELLED", "RESCHEDULED"]),
  EN_ROUTE_TO_PICKUP: new Set(["ASSIGNED", "CANCELLED", "RESCHEDULED"]),
  ARRIVED_AT_PICKUP: new Set(["CANCELLED", "RESCHEDULED"]),
  PICKED_UP: new Set(["CANCELLED", "RETURNED", "RESCHEDULED"]),
  IN_TRANSIT: new Set(["CANCELLED", "RETURNED", "RESCHEDULED"]),
  ARRIVED_AT_DELIVERY: new Set(["CANCELLED", "RETURNED", "RESCHEDULED"]),
  DELIVERED: new Set([]),
  REJECTED: new Set(["ASSIGNED", "CANCELLED"]),
  FAILED_PICKUP: new Set(["ASSIGNED", "RESCHEDULED", "CANCELLED"]),
  DELIVERY_FAILED: new Set(["ASSIGNED", "RESCHEDULED", "RETURNED", "CANCELLED"]),
  RESCHEDULED: new Set(["ASSIGNED", "CANCELLED"]),
  CANCELLED: new Set(["ASSIGNED"]),
  RETURNED: new Set([]),
});

const STATUSES_REQUIRING_REASON = new Set([
  "REJECTED",
  "FAILED_PICKUP",
  "DELIVERY_FAILED",
  "RESCHEDULED",
  "CANCELLED",
  "RETURNED",
]);

export function getAllowedNextStatuses(currentStatus, actorType = "RIDER") {
  const table = actorType === "DISPATCHER" ? DISPATCHER_TRANSITIONS : RIDER_TRANSITIONS;
  const allowed = Object.hasOwn(table, currentStatus) ? table[currentStatus] : undefined;
  return allowed ? Array.from(allowed) : [];
}

export function validateShipmentTransition({
  currentStatus,
  nextStatus,
  actorType = "RIDER",
  collectedQuantity,
  packageQuantity,
  recipientName,
  notes,
  failureReason,
}) {
  if (!SHIPMENT_STATUSES.includes(nextStatus)) {
    return { ok: false, error: "Invalid target shipment status." };
  }

  const allowed = getAllowedNextStatuses(currentStatus, actorType);
  if (!allowed.includes(nextStatus)) {
    return {
      ok: false,
      error: `Cannot transition shipment from ${currentStatus.toLowerCase().replaceAll("_", " ")} to ${nextStatus.toLowerCase().replaceAll("_", " ")}.`,
    };
  }

  const trimmedNotes = typeof notes === "string" ? notes.trim() : "";
  const trimmedFailure = typeof failureReason === "string" ? failureReason.trim() : "";

  if (nextStatus === "PICKED_UP") {
    const qty = Number(collectedQuantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 10000) {
      return {
        ok: false,
        error: "Enter a valid collected package quantity (at least 1).",
      };
    }
    if (Number.isInteger(packageQuantity) && qty > packageQuantity) {
      return {
        ok: false,
        error: `Collected quantity (${qty}) cannot exceed expected quantity (${packageQuantity}).`,
      };
    }
  }

  if (nextStatus === "DELIVERED") {
    const recipient = typeof recipientName === "string" ? recipientName.trim() : "";
    if (recipient.length < 2 || recipient.length > 120) {
      return {
        ok: false,
        error: "Recipient name (2 to 120 characters) is required to confirm delivery.",
      };
    }
  }

  if (STATUSES_REQUIRING_REASON.has(nextStatus)) {
    const combinedReason = trimmedFailure || trimmedNotes;
    if (combinedReason.length < 5) {
      return {
        ok: false,
        error: "Provide a clear reason or notes (at least 5 characters) for this status change.",
      };
    }
  }

  return {
    ok: true,
    notes: trimmedNotes || null,
    failureReason: trimmedFailure || (STATUSES_REQUIRING_REASON.has(nextStatus) ? trimmedNotes : null),
    recipientName: typeof recipientName === "string" ? recipientName.trim() || null : null,
    collectedQuantity:
      nextStatus === "PICKED_UP" ? Number(collectedQuantity) : undefined,
  };
}

export function calculateHaversineMeters(lat1, lng1, lat2, lng2) {
  if (
    !Number.isFinite(lat1) ||
    !Number.isFinite(lng1) ||
    !Number.isFinite(lat2) ||
    !Number.isFinite(lng2)
  ) {
    return null;
  }

  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function estimateTravelMinutes(distanceMeters, averageSpeedKmh = 36) {
  if (!Number.isFinite(distanceMeters) || distanceMeters <= 0) {
    return null;
  }
  const km = distanceMeters / 1000;
  return Math.max(1, Math.round((km / averageSpeedKmh) * 60));
}

export function formatShipmentStatus(status) {
  return String(status || "")
    .toLowerCase()
    .replaceAll("_", " ");
}
