import "server-only";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { prisma } from "@/lib/prisma";

const limits = {
  login: { windowMs: 15 * 60 * 1000, ip: 30, identifier: 10 },
  signup: { windowMs: 60 * 60 * 1000, ip: 10, identifier: 5 },
  forgotPassword: { windowMs: 15 * 60 * 1000, ip: 10, identifier: 5 },
  resetPassword: { windowMs: 15 * 60 * 1000, ip: 10 },
  verifyEmail: { windowMs: 15 * 60 * 1000, ip: 10 },
};

export class AuthRateLimitError extends Error {
  constructor(retryAfter) {
    super("Authentication rate limit exceeded.");
    this.name = "AuthRateLimitError";
    this.retryAfter = retryAfter;
  }
}

function getHeader(headers, name) {
  if (typeof headers?.get === "function") {
    return headers.get(name);
  }

  return headers?.[name] ?? headers?.[name.toLowerCase()] ?? null;
}

function getClientIp(headers) {
  const realIp = getHeader(headers, "x-real-ip")?.trim();
  const forwardedIp = getHeader(headers, "x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  const candidate = realIp || forwardedIp;

  return candidate && isIP(candidate) ? candidate : "unknown";
}

function hashKey(value) {
  const secret = process.env.NEXTAUTH_SECRET;

  if (!secret) {
    throw new Error("NEXTAUTH_SECRET must be configured for authentication rate limiting.");
  }

  return createHmac("sha256", secret).update(value).digest("hex");
}

async function recordAttempt(key, windowMs, limit) {
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs);

  await prisma.authRateLimit.deleteMany({
    where: { resetAt: { lte: now } },
  });

  const rows = await prisma.$queryRaw`
    INSERT INTO "auth_rate_limits" ("key", "attempts", "reset_at")
    VALUES (${key}, 1, ${resetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "attempts" = CASE
        WHEN "auth_rate_limits"."reset_at" <= CURRENT_TIMESTAMP THEN 1
        ELSE "auth_rate_limits"."attempts" + 1
      END,
      "reset_at" = CASE
        WHEN "auth_rate_limits"."reset_at" <= CURRENT_TIMESTAMP
          THEN EXCLUDED."reset_at"
        ELSE "auth_rate_limits"."reset_at"
      END
    RETURNING "attempts", "reset_at"
  `;
  const entry = rows[0];

  if (entry.attempts > limit) {
    const retryAfter = Math.max(
      1,
      Math.ceil((entry.reset_at.getTime() - Date.now()) / 1000),
    );
    throw new AuthRateLimitError(retryAfter);
  }
}

export async function enforceAuthRateLimit({ headers, action, identifier }) {
  const config = limits[action];

  if (!config) {
    throw new Error(`Unknown authentication rate limit: ${action}`);
  }

  const clientIp = getClientIp(headers);
  const ipKey = hashKey(`${action}:ip:${clientIp}`);
  await recordAttempt(ipKey, config.windowMs, config.ip);

  if (identifier && config.identifier) {
    const identifierKey = hashKey(
      `${action}:identifier:${identifier.trim().toLowerCase()}`,
    );
    await recordAttempt(identifierKey, config.windowMs, config.identifier);
  }
}
