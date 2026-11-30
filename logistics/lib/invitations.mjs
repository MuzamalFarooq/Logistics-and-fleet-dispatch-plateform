import {
  createOpaqueToken,
  hashOpaqueToken,
  isValidOpaqueToken,
} from "./tokens.mjs";

export const createInvitationToken = createOpaqueToken;
export const hashInvitationToken = hashOpaqueToken;
export const isValidInvitationToken = isValidOpaqueToken;

export function normalizeEmail(email) {
  return email.trim().toLowerCase();
}
