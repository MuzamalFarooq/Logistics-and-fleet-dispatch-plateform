import "server-only";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasSameOrigin, jsonResponse } from "@/lib/auth-api";
import { canAccessOrganization } from "@/lib/permissions.mjs";
import { prisma } from "@/lib/prisma";
import { isPlatformAdminRole } from "@/lib/super-admin-policy.mjs";
import { getOrganizationMembership, getUserMemberships } from "@/lib/workspace";

export async function getWorkspaceDispatchContext(
  requestedOrganizationId,
  requiredPermission = "dispatch:read",
) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return { authenticated: false, authorized: false, reason: "unauthenticated" };
  }

  if (isPlatformAdminRole(session.user.platformRole) && !requestedOrganizationId) {
    return {
      authenticated: true,
      authorized: false,
      reason: "platform_admin_redirect",
    };
  }

  const [memberships, settings] = await Promise.all([
    getUserMemberships(session.user.id),
    prisma.platformSetting.findUnique({
      where: { id: "default" },
      select: { maintenanceMode: true },
    }),
  ]);

  if (settings?.maintenanceMode && !isPlatformAdminRole(session.user.platformRole)) {
    return { authenticated: true, authorized: false, reason: "maintenance" };
  }

  if (memberships.length === 0) {
    return { authenticated: true, authorized: false, reason: "no_workspace" };
  }

  const targetOrgId =
    requestedOrganizationId ||
    (memberships.length === 1 ? memberships[0].organizationId : null);

  if (!targetOrgId) {
    return {
      authenticated: true,
      authorized: false,
      reason: "pick_workspace",
      memberships,
    };
  }

  const membership = await getOrganizationMembership(session.user.id, targetOrgId);

  if (!membership) {
    return { authenticated: true, authorized: false, reason: "not_found" };
  }

  if (membership.organization.status !== "ACTIVE") {
    return {
      authenticated: true,
      authorized: false,
      reason: "organization_inactive",
      organization: membership.organization,
    };
  }

  if (!canAccessOrganization(membership, targetOrgId, requiredPermission)) {
    return {
      authenticated: true,
      authorized: false,
      reason: "forbidden",
      membership,
    };
  }

  return {
    authenticated: true,
    authorized: true,
    userId: session.user.id,
    membership,
    organization: membership.organization,
    organizationId: targetOrgId,
  };
}

export async function requireWorkspaceApi(
  request,
  {
    organizationId,
    permission = "dispatch:manage",
    requireSameOrigin = false,
  } = {},
) {
  if (requireSameOrigin && !hasSameOrigin(request)) {
    return {
      ok: false,
      response: jsonResponse({ error: "This request is not allowed." }, 403),
    };
  }

  const context = await getWorkspaceDispatchContext(organizationId, permission);

  if (!context.authenticated) {
    return {
      ok: false,
      response: jsonResponse({ error: "Authentication required." }, 401),
    };
  }

  if (!context.authorized) {
    return {
      ok: false,
      response: jsonResponse({ error: "Workspace permission denied." }, 403),
    };
  }

  return { ok: true, context };
}
