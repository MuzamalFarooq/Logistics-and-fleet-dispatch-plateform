import assert from "node:assert/strict";
import test from "node:test";
import {
  loginSchema,
  registrationFormSchema,
  resetPasswordFormSchema,
} from "../lib/auth-validation.mjs";
import { getSafeCallbackUrl } from "../lib/auth-redirects.mjs";
import {
  createOpaqueToken,
  hashOpaqueToken,
  isValidOpaqueToken,
} from "../lib/tokens.mjs";

test("auth tokens are high-entropy values stored as non-reversible hashes", () => {
  const token = createOpaqueToken();
  const tokenHash = hashOpaqueToken(token);

  assert.equal(isValidOpaqueToken(token), true);
  assert.equal(tokenHash.length, 64);
  assert.notEqual(tokenHash, token);
  assert.equal(isValidOpaqueToken(`${token}/`), false);
});

test("registration validates normalized email, password length, and confirmation", () => {
  const result = registrationFormSchema.safeParse({
    name: "  Fleet Owner  ",
    email: "  OWNER@EXAMPLE.COM ",
    password: "a secure password",
    confirmPassword: "a secure password",
  });

  assert.equal(result.success, true);
  assert.equal(result.data.name, "Fleet Owner");
  assert.equal(result.data.email, "owner@example.com");
  assert.equal(
    registrationFormSchema.safeParse({
      name: "Fleet Owner",
      email: "owner@example.com",
      password: "a secure password",
      confirmPassword: "a different password",
    }).success,
    false,
  );
  assert.equal(
    registrationFormSchema.safeParse({
      name: "Fleet Owner",
      email: "owner@example.com",
      password: "é".repeat(37),
      confirmPassword: "é".repeat(37),
    }).success,
    false,
  );
});

test("login rejects malformed emails and missing passwords", () => {
  assert.equal(loginSchema.safeParse({ email: "not-an-email", password: "secret" }).success, false);
  assert.equal(loginSchema.safeParse({ email: "owner@example.com", password: "" }).success, false);
});

test("password reset validates tokens and matching passwords", () => {
  const token = createOpaqueToken();
  const valid = resetPasswordFormSchema.safeParse({
    token,
    password: "a secure password",
    confirmPassword: "a secure password",
  });

  assert.equal(valid.success, true);
  assert.equal(
    resetPasswordFormSchema.safeParse({
      token: "invalid-token",
      password: "a secure password",
      confirmPassword: "a secure password",
    }).success,
    false,
  );
  assert.equal(
    resetPasswordFormSchema.safeParse({
      token,
      password: "a secure password",
      confirmPassword: "not the same",
    }).success,
    false,
  );
});

test("auth callback URLs allow only dashboard and valid invitation destinations", () => {
  const token = createOpaqueToken();

  assert.equal(getSafeCallbackUrl(`/invite/${token}`), `/invite/${token}`);
  assert.equal(getSafeCallbackUrl("https://attacker.example"), "/dashboard");
  assert.equal(getSafeCallbackUrl("//attacker.example"), "/dashboard");
  assert.equal(getSafeCallbackUrl(`/invite/${token}/extra`), "/dashboard");
});
