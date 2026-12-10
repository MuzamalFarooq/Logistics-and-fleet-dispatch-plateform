const ALLOWED_SUPER_ADMIN_PATHS = new Set([
  "/super-admin",
  "/super-admin/organizations",
  "/super-admin/plans",
  "/super-admin/settings",
  "/super-admin/audit-logs",
]);

export function getSafeCallbackUrl(value) {
  if (typeof value !== "string") {
    return "/dashboard";
  }

  if (ALLOWED_SUPER_ADMIN_PATHS.has(value)) {
    return value;
  }

  if (/^\/invite\/[A-Za-z0-9_-]{43}$/.test(value)) {
    return value;
  }

  return "/dashboard";
}
