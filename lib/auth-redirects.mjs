const ALLOWED_CALLBACK_PATHS = new Set([
  "/dashboard",
  "/onboarding",
  "/dispatch",
  "/rider/dashboard",
  "/rider/deliveries",
  "/rider/history",
  "/rider/profile",
  "/rider/notifications",
  "/api/auth/post-login",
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

  if (ALLOWED_CALLBACK_PATHS.has(value)) {
    return value;
  }

  if (/^\/invite\/[A-Za-z0-9_-]{43}$/.test(value)) {
    return value;
  }

  if (/^\/rider\/deliveries\/[A-Za-z0-9_-]{8,40}$/.test(value)) {
    return value;
  }

  return "/dashboard";
}
