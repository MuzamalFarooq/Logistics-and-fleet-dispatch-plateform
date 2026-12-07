export function getSafeCallbackUrl(value) {
  if (typeof value !== "string") {
    return "/dashboard";
  }

  if (/^\/invite\/[A-Za-z0-9_-]{43}$/.test(value)) {
    return value;
  }

  return "/dashboard";
}
