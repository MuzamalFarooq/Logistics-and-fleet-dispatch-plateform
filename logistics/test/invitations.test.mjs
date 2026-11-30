import assert from "node:assert/strict";
import test from "node:test";
import {
  createInvitationToken,
  hashInvitationToken,
  isValidInvitationToken,
  normalizeEmail,
} from "../lib/invitations.mjs";

test("invitation tokens are high-entropy URL-safe values and are stored as hashes", () => {
  const token = createInvitationToken();
  const tokenHash = hashInvitationToken(token);

  assert.equal(isValidInvitationToken(token), true);
  assert.equal(tokenHash.length, 64);
  assert.notEqual(tokenHash, token);
  assert.equal(isValidInvitationToken(`${token}/`), false);
});

test("email normalization matches the sign-in identity convention", () => {
  assert.equal(normalizeEmail("  Fleet.User@Example.com "), "fleet.user@example.com");
});
