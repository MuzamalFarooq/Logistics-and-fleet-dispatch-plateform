export const PLATFORM_ADMIN_ROLE = "PLATFORM_ADMIN";

export const ORGANIZATION_STATUSES = Object.freeze([
  "PENDING",
  "ACTIVE",
  "SUSPENDED",
  "DEACTIVATED",
]);

export const BILLING_INTERVALS = Object.freeze([
  "MONTHLY",
  "YEARLY",
  "CUSTOM",
]);

export const SUBSCRIPTION_STATUSES = Object.freeze([
  "ACTIVE",
  "TRIALING",
  "PAST_DUE",
  "CANCELED",
  "INACTIVE",
]);

const ALLOWED_STATUS_TRANSITIONS = Object.freeze({
  PENDING: new Set(["ACTIVE", "DEACTIVATED"]),
  ACTIVE: new Set(["SUSPENDED", "DEACTIVATED"]),
  SUSPENDED: new Set(["ACTIVE", "DEACTIVATED"]),
  DEACTIVATED: new Set(["ACTIVE"]),
});

export function isPlatformAdminRole(role) {
  return role === PLATFORM_ADMIN_ROLE;
}

export function isValidOrganizationStatusTransition(currentStatus, nextStatus) {
  if (!ORGANIZATION_STATUSES.includes(nextStatus)) {
    return false;
  }

  if (currentStatus === nextStatus) {
    return false;
  }

  const allowed = Object.hasOwn(ALLOWED_STATUS_TRANSITIONS, currentStatus)
    ? ALLOWED_STATUS_TRANSITIONS[currentStatus]
    : undefined;

  return allowed?.has(nextStatus) ?? false;
}

export function validateOrganizationStatusChange({
  currentStatus,
  nextStatus,
  reason,
}) {
  if (!isValidOrganizationStatusTransition(currentStatus, nextStatus)) {
    return {
      ok: false,
      error: `Cannot transition organization from ${currentStatus} to ${nextStatus}.`,
    };
  }

  const trimmedReason = typeof reason === "string" ? reason.trim() : "";

  if (
    (nextStatus === "SUSPENDED" || nextStatus === "DEACTIVATED") &&
    trimmedReason.length < 5
  ) {
    return {
      ok: false,
      error: "A clear reason of at least 5 characters is required for suspension or deactivation.",
    };
  }

  if (trimmedReason.length > 1000) {
    return {
      ok: false,
      error: "Reason must be 1000 characters or fewer.",
    };
  }

  return { ok: true, reason: trimmedReason || null };
}

export function canModifyTargetUser({ actorUserId, targetUserId }) {
  return Boolean(actorUserId && targetUserId && actorUserId !== targetUserId);
}

export function formatMoneyCents(priceCents, currency = "USD") {
  const safeAmount = Number.isFinite(priceCents) ? priceCents / 100 : 0;

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
    }).format(safeAmount);
  } catch {
    return `$${safeAmount.toFixed(2)}`;
  }
}
