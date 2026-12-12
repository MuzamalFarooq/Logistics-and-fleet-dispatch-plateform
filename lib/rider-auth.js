import "server-only";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasSameOrigin, jsonResponse } from "@/lib/auth-api";
import { isRiderRole } from "@/lib/permissions.mjs";
import { prisma } from "@/lib/prisma";
import { isPlatformAdminRole } from "@/lib/super-admin-policy.mjs";

export async function getRiderContext(requestedOrganizationId) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return { authenticated: false, authorized: false, reason: "unauthenticated" };
  }

  const [user, settings] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        emailVerified: true,
        platformRole: true,
      },
    }),
    prisma.platformSetting.findUnique({
      where: { id: "default" },
      select: { maintenanceMode: true, supportEmail: true },
    }),
  ]);

  if (!user || !user.emailVerified) {
    return { authenticated: false, authorized: false, reason: "unauthenticated" };
  }

  if (isPlatformAdminRole(user.platformRole)) {
    return {
      authenticated: true,
      authorized: false,
      reason: "platform_admin_isolated",
    };
  }

  if (settings?.maintenanceMode) {
    return {
      authenticated: true,
      authorized: false,
      reason: "maintenance",
      supportEmail: settings.supportEmail || null,
    };
  }

  const memberships = await prisma.membership.findMany({
    where: {
      userId: user.id,
      role: { in: ["RIDER", "DRIVER"] },
    },
    orderBy: { joinedAt: "asc" },
    select: {
      organizationId: true,
      role: true,
      joinedAt: true,
      organization: {
        select: {
          id: true,
          name: true,
          slug: true,
          status: true,
          statusReason: true,
        },
      },
    },
  });

  if (memberships.length === 0) {
    return {
      authenticated: true,
      authorized: false,
      reason: "not_rider",
    };
  }

  const selectedMembership = requestedOrganizationId
    ? memberships.find((m) => m.organizationId === requestedOrganizationId) || null
    : memberships[0];

  if (!selectedMembership || !isRiderRole(selectedMembership.role)) {
    return {
      authenticated: true,
      authorized: false,
      reason: "not_member",
    };
  }

  if (selectedMembership.organization.status !== "ACTIVE") {
    return {
      authenticated: true,
      authorized: false,
      reason: "organization_inactive",
      organization: selectedMembership.organization,
    };
  }

  let riderProfile = await prisma.riderProfile.findUnique({
    where: {
      organizationId_userId: {
        organizationId: selectedMembership.organizationId,
        userId: user.id,
      },
    },
    include: {
      assignedVehicle: {
        select: {
          id: true,
          registrationNumber: true,
          vehicleType: true,
          capacityLabel: true,
          maxWeightKg: true,
          status: true,
        },
      },
    },
  });

  if (!riderProfile) {
    riderProfile = await prisma.riderProfile.create({
      data: {
        organizationId: selectedMembership.organizationId,
        userId: user.id,
        status: "ACTIVE",
      },
      include: {
        assignedVehicle: {
          select: {
            id: true,
            registrationNumber: true,
            vehicleType: true,
            capacityLabel: true,
            maxWeightKg: true,
            status: true,
          },
        },
      },
    });
  }

  if (riderProfile.status !== "ACTIVE") {
    return {
      authenticated: true,
      authorized: false,
      reason: "rider_inactive",
      riderStatus: riderProfile.status,
      statusReason: riderProfile.statusReason,
      organization: selectedMembership.organization,
    };
  }

  return {
    authenticated: true,
    authorized: true,
    user,
    membership: selectedMembership,
    memberships,
    organization: selectedMembership.organization,
    riderProfile,
  };
}

export async function requireRiderApi(
  request,
  { requireSameOrigin = false, organizationId = null } = {},
) {
  if (requireSameOrigin && !hasSameOrigin(request)) {
    return {
      ok: false,
      response: jsonResponse({ error: "This request is not allowed." }, 403),
    };
  }

  const context = await getRiderContext(organizationId);

  if (!context.authenticated) {
    return {
      ok: false,
      response: jsonResponse({ error: "Authentication required." }, 401),
    };
  }

  if (!context.authorized) {
    return {
      ok: false,
      response: jsonResponse(
        { error: "Active Rider portal access is required." },
        403,
      ),
    };
  }

  return { ok: true, context };
}

export async function requireRiderAction({ organizationId = null } = {}) {
  const context = await getRiderContext(organizationId);

  if (!context.authenticated) {
    return { ok: false, error: "Your session expired. Sign in again to continue." };
  }

  if (!context.authorized) {
    return {
      ok: false,
      error: "Active Rider permissions in an active organization are required.",
    };
  }

  return { ok: true, context };
}
