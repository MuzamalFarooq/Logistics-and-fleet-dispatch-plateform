import "server-only";
import { prisma } from "@/lib/prisma";
import { ORGANIZATION_STATUSES } from "@/lib/super-admin-policy.mjs";

const RANGE_DAYS_MAP = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
  all: null,
};

export async function getPlatformMetrics({ range = "30d" } = {}) {
  const days = Object.hasOwn(RANGE_DAYS_MAP, range) ? RANGE_DAYS_MAP[range] : 30;
  const now = new Date();
  const rangeStart = days ? new Date(now.getTime() - days * 24 * 60 * 60 * 1000) : null;
  const activeWindowStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [
    orgByStatus,
    orgsInRange,
    totalUsers,
    verifiedUsers,
    activeUsers30d,
    usersInRange,
    subscriptionGroups,
    recentAuditLogs,
  ] = await Promise.all([
    prisma.organization.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    rangeStart
      ? prisma.organization.count({ where: { createdAt: { gte: rangeStart } } })
      : prisma.organization.count(),
    prisma.user.count(),
    prisma.user.count({ where: { emailVerified: { not: null } } }),
    prisma.user.count({ where: { lastLoginAt: { gte: activeWindowStart } } }),
    rangeStart
      ? prisma.user.count({ where: { createdAt: { gte: rangeStart } } })
      : prisma.user.count(),
    prisma.subscription.groupBy({
      by: ["planId", "planNameSnapshot", "status"],
      _count: { _all: true },
    }),
    prisma.auditLog.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        action: true,
        entityType: true,
        entityId: true,
        reason: true,
        createdAt: true,
        actorUser: { select: { id: true, name: true, email: true } },
        organization: { select: { id: true, name: true, slug: true } },
      },
    }),
  ]);

  const statusCounts = Object.fromEntries(
    ORGANIZATION_STATUSES.map((status) => [status, 0]),
  );

  for (const row of orgByStatus) {
    statusCounts[row.status] = row._count._all;
  }

  const totalOrganizations = Object.values(statusCounts).reduce(
    (sum, count) => sum + count,
    0,
  );

  const planDistributionMap = new Map();
  let activeSubscriptions = 0;

  for (const row of subscriptionGroups) {
    if (row.status === "ACTIVE" || row.status === "TRIALING") {
      activeSubscriptions += row._count._all;
      const existing = planDistributionMap.get(row.planId) || {
        planId: row.planId,
        planName: row.planNameSnapshot,
        count: 0,
      };
      existing.count += row._count._all;
      planDistributionMap.set(row.planId, existing);
    }
  }

  return {
    range: Object.hasOwn(RANGE_DAYS_MAP, range) ? range : "30d",
    organizations: {
      total: totalOrganizations,
      active: statusCounts.ACTIVE,
      pending: statusCounts.PENDING,
      suspended: statusCounts.SUSPENDED,
      deactivated: statusCounts.DEACTIVATED,
      newInRange: orgsInRange,
    },
    users: {
      total: totalUsers,
      verified: verifiedUsers,
      active30d: activeUsers30d,
      newInRange: usersInRange,
    },
    subscriptions: {
      active: activeSubscriptions,
      byPlan: Array.from(planDistributionMap.values()).sort(
        (first, second) => second.count - first.count,
      ),
    },
    capabilities: {
      operationalModulesEnabled: false,
      billingIntegrated: false,
      driversCount: null,
      vehiclesCount: null,
      shipmentsTotal: null,
      shipmentsCompleted: null,
      revenueCents: null,
    },
    recentAuditLogs,
  };
}

export async function listOrganizations({
  search = "",
  status = "ALL",
  dateFrom = "",
  dateTo = "",
  page = 1,
  pageSize = 15,
} = {}) {
  const safePage = Math.max(1, Number.isFinite(Number(page)) ? Number(page) : 1);
  const safePageSize = Math.min(50, Math.max(1, Number(pageSize) || 15));
  const trimmedSearch = typeof search === "string" ? search.trim() : "";

  const where = {};

  if (status && status !== "ALL" && ORGANIZATION_STATUSES.includes(status)) {
    where.status = status;
  }

  if (dateFrom || dateTo) {
    where.createdAt = {};
    if (dateFrom) {
      const parsedFrom = new Date(dateFrom);
      if (!Number.isNaN(parsedFrom.getTime())) {
        where.createdAt.gte = parsedFrom;
      }
    }
    if (dateTo) {
      const parsedTo = new Date(dateTo);
      if (!Number.isNaN(parsedTo.getTime())) {
        parsedTo.setHours(23, 59, 59, 999);
        where.createdAt.lte = parsedTo;
      }
    }
  }

  if (trimmedSearch) {
    where.OR = [
      { id: { contains: trimmedSearch, mode: "insensitive" } },
      { name: { contains: trimmedSearch, mode: "insensitive" } },
      { slug: { contains: trimmedSearch, mode: "insensitive" } },
      { owner: { email: { contains: trimmedSearch, mode: "insensitive" } } },
    ];
  }

  const [items, totalCount] = await Promise.all([
    prisma.organization.findMany({
      where,
      skip: (safePage - 1) * safePageSize,
      take: safePageSize,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        slug: true,
        status: true,
        statusReason: true,
        statusUpdatedAt: true,
        createdAt: true,
        owner: {
          select: { id: true, name: true, email: true },
        },
        _count: {
          select: { memberships: true, invitations: true },
        },
        subscriptions: {
          take: 1,
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            planId: true,
            planNameSnapshot: true,
            priceCentsSnapshot: true,
            currencySnapshot: true,
            billingIntervalSnapshot: true,
            status: true,
            startedAt: true,
            currentPeriodEnd: true,
          },
        },
      },
    }),
    prisma.organization.count({ where }),
  ]);

  return {
    items,
    totalCount,
    page: safePage,
    pageSize: safePageSize,
    totalPages: Math.max(1, Math.ceil(totalCount / safePageSize)),
  };
}

export async function getOrganizationDetail(organizationId) {
  if (!organizationId || typeof organizationId !== "string") {
    return null;
  }

  const organization = await prisma.organization.findUnique({
    where: { id: organizationId },
    select: {
      id: true,
      name: true,
      slug: true,
      status: true,
      statusReason: true,
      statusUpdatedAt: true,
      createdAt: true,
      updatedAt: true,
      owner: { select: { id: true, name: true, email: true } },
      statusUpdatedBy: { select: { id: true, name: true, email: true } },
      memberships: {
        take: 25,
        orderBy: [{ role: "asc" }, { joinedAt: "asc" }],
        select: {
          role: true,
          joinedAt: true,
          user: { select: { id: true, name: true, email: true } },
        },
      },
      subscriptions: {
        take: 10,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          planId: true,
          planNameSnapshot: true,
          priceCentsSnapshot: true,
          currencySnapshot: true,
          billingIntervalSnapshot: true,
          status: true,
          startedAt: true,
          currentPeriodStart: true,
          currentPeriodEnd: true,
          canceledAt: true,
        },
      },
      auditLogs: {
        take: 25,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          action: true,
          entityType: true,
          entityId: true,
          reason: true,
          metadata: true,
          createdAt: true,
          actorUser: { select: { id: true, name: true, email: true } },
        },
      },
      _count: {
        select: { memberships: true, invitations: true },
      },
    },
  });

  return organization;
}

export async function listSubscriptionPlans() {
  const [plans, activeSubscriptionCounts, organizations] = await Promise.all([
    prisma.subscriptionPlan.findMany({
      orderBy: [{ isActive: "desc" }, { priceCents: "asc" }, { createdAt: "asc" }],
      include: {
        _count: { select: { subscriptions: true } },
        subscriptions: {
          where: { status: { in: ["ACTIVE", "TRIALING"] } },
          select: {
            id: true,
            status: true,
            planNameSnapshot: true,
            priceCentsSnapshot: true,
            currencySnapshot: true,
            currentPeriodEnd: true,
            organization: {
              select: { id: true, name: true, slug: true, status: true },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 25,
        },
      },
    }),
    prisma.subscription.groupBy({
      by: ["planId"],
      where: { status: { in: ["ACTIVE", "TRIALING"] } },
      _count: { _all: true },
    }),
    prisma.organization.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true, status: true },
      take: 200,
    }),
  ]);

  const activeCountMap = new Map(
    activeSubscriptionCounts.map((row) => [row.planId, row._count._all]),
  );

  return {
    plans: plans.map((plan) => ({
      ...plan,
      activeSubscriptionCount: activeCountMap.get(plan.id) || 0,
    })),
    organizations,
  };
}

export async function getPlatformSettingsData() {
  const [stored, plans] = await Promise.all([
    prisma.platformSetting.findUnique({
      where: { id: "default" },
      include: {
        updatedBy: { select: { id: true, name: true, email: true } },
        defaultPlan: { select: { id: true, name: true, isActive: true } },
      },
    }),
    prisma.subscriptionPlan.findMany({
      where: { isActive: true },
      orderBy: [{ priceCents: "asc" }, { name: "asc" }],
      select: { id: true, name: true, billingInterval: true, priceCents: true, currency: true },
    }),
  ]);

  const settings = stored || {
    id: "default",
    platformName: "CargoNex",
    supportEmail: "",
    supportUrl: "https://cargonex.muzamal.site",
    allowOrganizationRegistration: true,
    requireOrganizationApproval: false,
    maintenanceMode: false,
    defaultPlanId: null,
    defaultMaxMembersPerOrg: 25,
    defaultMaxVehiclesPerOrg: 50,
    updatedAt: null,
    updatedBy: null,
    defaultPlan: null,
  };

  return { settings, plans };
}

export async function listAuditLogs({
  search = "",
  action = "",
  entityType = "",
  actorId = "",
  dateFrom = "",
  dateTo = "",
  page = 1,
  pageSize = 25,
} = {}) {
  const safePage = Math.max(1, Number.isFinite(Number(page)) ? Number(page) : 1);
  const safePageSize = Math.min(100, Math.max(1, Number(pageSize) || 25));
  const trimmedSearch = typeof search === "string" ? search.trim() : "";

  const where = {};

  if (action) {
    where.action = action;
  }

  if (entityType) {
    where.entityType = entityType;
  }

  if (actorId) {
    where.actorUserId = actorId;
  }

  if (dateFrom || dateTo) {
    where.createdAt = {};
    if (dateFrom) {
      const parsedFrom = new Date(dateFrom);
      if (!Number.isNaN(parsedFrom.getTime())) {
        where.createdAt.gte = parsedFrom;
      }
    }
    if (dateTo) {
      const parsedTo = new Date(dateTo);
      if (!Number.isNaN(parsedTo.getTime())) {
        parsedTo.setHours(23, 59, 59, 999);
        where.createdAt.lte = parsedTo;
      }
    }
  }

  if (trimmedSearch) {
    where.OR = [
      { action: { contains: trimmedSearch, mode: "insensitive" } },
      { entityType: { contains: trimmedSearch, mode: "insensitive" } },
      { entityId: { contains: trimmedSearch, mode: "insensitive" } },
      { reason: { contains: trimmedSearch, mode: "insensitive" } },
      { actorUser: { email: { contains: trimmedSearch, mode: "insensitive" } } },
      { organization: { name: { contains: trimmedSearch, mode: "insensitive" } } },
    ];
  }

  const [items, totalCount, distinctActions, distinctEntityTypes] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      skip: (safePage - 1) * safePageSize,
      take: safePageSize,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        action: true,
        entityType: true,
        entityId: true,
        reason: true,
        ipHash: true,
        metadata: true,
        createdAt: true,
        actorUser: {
          select: { id: true, name: true, email: true, platformRole: true },
        },
        organization: {
          select: { id: true, name: true, slug: true },
        },
      },
    }),
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({
      distinct: ["action"],
      select: { action: true },
      orderBy: { action: "asc" },
      take: 50,
    }),
    prisma.auditLog.findMany({
      distinct: ["entityType"],
      select: { entityType: true },
      orderBy: { entityType: "asc" },
      take: 50,
    }),
  ]);

  return {
    items,
    totalCount,
    page: safePage,
    pageSize: safePageSize,
    totalPages: Math.max(1, Math.ceil(totalCount / safePageSize)),
    filterOptions: {
      actions: distinctActions.map((item) => item.action),
      entityTypes: distinctEntityTypes.map((item) => item.entityType),
    },
  };
}
