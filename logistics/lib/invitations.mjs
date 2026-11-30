import { createHash, randomBytes } from "node:crypto";

export function createInvitationToken() {
  return randomBytes(32).toString("base64url");
}

export function hashInvitationToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

export function isValidInvitationToken(token) {
  return typeof token === "string" && /^[A-Za-z0-9_-]{43}$/.test(token);
}
