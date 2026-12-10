import "server-only";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasSameOrigin, jsonResponse } from "@/lib/auth-api";
import { prisma } from "@/lib/prisma";
import { isPlatformAdminRole } from "@/lib/super-admin-policy.mjs";

export async function getSuperAdminContext() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return { authenticated: false, authorized: false, admin: null };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      platformRole: true,
      emailVerified: true,
    },
  });

  if (
    !user ||
    !user.emailVerified ||
    !isPlatformAdminRole(user.platformRole) ||
    !isPlatformAdminRole(session.user.platformRole)
  ) {
    return {
      authenticated: true,
      authorized: false,
      admin: null,
      userId: session.user.id,
    };
  }

  return {
    authenticated: true,
    authorized: true,
    admin: {
      id: user.id,
      email: user.email,
      name: user.name,
      platformRole: user.platformRole,
    },
  };
}

export async function requireSuperAdminApi(request, { requireSameOrigin = false } = {}) {
  if (requireSameOrigin && !hasSameOrigin(request)) {
    return {
      ok: false,
      response: jsonResponse({ error: "This request is not allowed." }, 403),
    };
  }

  const context = await getSuperAdminContext();

  if (!context.authenticated) {
    return {
      ok: false,
      response: jsonResponse({ error: "Authentication required." }, 401),
    };
  }

  if (!context.authorized || !context.admin) {
    return {
      ok: false,
      response: jsonResponse({ error: "Super Admin access is required." }, 403),
    };
  }

  return { ok: true, admin: context.admin };
}

export async function requireSuperAdminAction() {
  const context = await getSuperAdminContext();

  if (!context.authenticated) {
    return { ok: false, error: "Your session expired. Sign in again to continue." };
  }

  if (!context.authorized || !context.admin) {
    return { ok: false, error: "You are not authorized to perform platform administration actions." };
  }

  return { ok: true, admin: context.admin };
}

export function hashAuditIp(headers) {
  if (!headers) {
    return null;
  }

  const getHeader = (name) =>
    typeof headers.get === "function"
      ? headers.get(name)
      : headers[name] ?? headers[name.toLowerCase()] ?? null;

  const realIp = getHeader("x-real-ip")?.trim();
  const forwardedIp = getHeader("x-forwarded-for")?.split(",")[0]?.trim();
  const candidate = realIp || forwardedIp;

  if (!candidate || !isIP(candidate)) {
    return null;
  }

  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) {
    return null;
  }

  return createHmac("sha256", secret).update(`audit-ip:${candidate}`).digest("hex");
}
