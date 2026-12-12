import "server-only";
import { prisma } from "@/lib/prisma";
import {
  ACTIVE_SHIPMENT_STATUSES,
  HISTORY_SHIPMENT_STATUSES,
} from "@/lib/shipment-workflow.mjs";

export async function getRiderDashboardData({
  organizationId,
  riderProfileId,
  userId,
}) {
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );

  const [
    statusCountsRaw,
    todayDeliveredCount,
    distanceAgg,
    activeShipment,
    todaysAssignments,
    recentHistory,
    unreadNotificationsCount,
    dispatchContacts,
  ] = await Promise.all([
    prisma.shipment.groupBy({
      by: ["status"],
      where: { organizationId, assignedRiderId: riderProfileId },
      _count: { _all: true },
    }),
    prisma.shipment.count({
      where: {
        organizationId,
        assignedRiderId: riderProfileId,
        status: "DELIVERED",
        deliveredAt: { gte: startOfToday },
      },
    }),
    prisma.shipment.aggregate({
      where: {
        organizationId,
        assignedRiderId: riderProfileId,
        distanceMeters: { not: null },
      },
      _sum: { distanceMeters: true },
    }),
    prisma.shipment.findFirst({
      where: {
        organizationId,
        assignedRiderId: riderProfileId,
        status: {
          in: [
            "ACCEPTED",
            "EN_ROUTE_TO_PICKUP",
            "ARRIVED_AT_PICKUP",
            "PICKED_UP",
            "IN_TRANSIT",
            "ARRIVED_AT_DELIVERY",
          ],
        },
      },
      orderBy: [{ priority: "desc" }, { updatedAt: "desc" }],
      include: {
        assignedVehicle: {
          select: { id: true, registrationNumber: true, vehicleType: true },
        },
      },
    }),
    prisma.shipment.findMany({
      where: {
        organizationId,
        assignedRiderId: riderProfileId,
        status: { in: ACTIVE_SHIPMENT_STATUSES },
      },
      orderBy: [
        { priority: "desc" },
        { expectedPickupAt: "asc" },
        { createdAt: "desc" },
      ],
      take: 12,
      include: {
        assignedVehicle: {
          select: { id: true, registrationNumber: true, vehicleType: true },
        },
      },
    }),
    prisma.deliveryStatusHistory.findMany({
      where: {
        organizationId,
        shipment: { assignedRiderId: riderProfileId },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        shipment: {
          select: { id: true, referenceNumber: true, deliveryAddress: true },
        },
      },
    }),
    prisma.riderNotification.count({
      where: { organizationId, userId, isRead: false },
    }),
    prisma.membership.findMany({
      where: {
        organizationId,
        role: { in: ["OWNER", "ADMIN", "DISPATCHER"] },
      },
      select: {
        role: true,
        user: { select: { id: true, name: true, email: true } },
      },
      take: 10,
    }),
  ]);

  const counts = {};
  let totalAssigned = 0;
  for (const row of statusCountsRaw) {
    counts[row.status] = row._count._all;
    totalAssigned += row._count._all;
  }

  const pendingPickups =
    (counts.ASSIGNED || 0) +
    (counts.ACCEPTED || 0) +
    (counts.EN_ROUTE_TO_PICKUP || 0) +
    (counts.ARRIVED_AT_PICKUP || 0);
  const pickupsCompleted =
    (counts.PICKED_UP || 0) +
    (counts.IN_TRANSIT || 0) +
    (counts.ARRIVED_AT_DELIVERY || 0) +
    (counts.DELIVERED || 0);
  const deliveriesInProgress =
    (counts.PICKED_UP || 0) +
    (counts.IN_TRANSIT || 0) +
    (counts.ARRIVED_AT_DELIVERY || 0);
  const deliveredCount = counts.DELIVERED || 0;
  const failedCount =
    (counts.FAILED_PICKUP || 0) +
    (counts.DELIVERY_FAILED || 0) +
    (counts.REJECTED || 0);
  const finalizedCount = deliveredCount + failedCount;
  const completionRate =
    finalizedCount > 0 ? Math.round((deliveredCount / finalizedCount) * 100) : null;

  return {
    stats: {
      totalAssigned,
      pendingPickups,
      pickupsCompleted,
      deliveriesInProgress,
      deliveredCount,
      failedCount,
      todayDeliveredCount,
      totalDistanceMeters: distanceAgg._sum.distanceMeters ?? null,
      completionRate,
    },
    activeShipment,
    todaysAssignments,
    recentHistory,
    unreadNotificationsCount,
    dispatchContacts,
  };
}

export async function listRiderDeliveries({
  organizationId,
  riderProfileId,
  search = "",
  statusFilter = "ALL",
  sort = "priority",
  mode = "all",
  dateFrom = "",
  dateTo = "",
  page = 1,
  pageSize = 15,
}) {
  const safePage = Math.max(1, Number.isFinite(Number(page)) ? Number(page) : 1);
  const safePageSize = Math.min(50, Math.max(1, Number(pageSize) || 15));
  const trimmedSearch = typeof search === "string" ? search.trim() : "";

  const where = {
    organizationId,
    assignedRiderId: riderProfileId,
  };

  if (mode === "history") {
    where.status = { in: HISTORY_SHIPMENT_STATUSES };
  }

  if (statusFilter && statusFilter !== "ALL") {
    if (statusFilter === "FAILED") {
      where.status = { in: ["FAILED_PICKUP", "DELIVERY_FAILED", "REJECTED"] };
    } else if (statusFilter === "CANCELLED") {
      where.status = { in: ["CANCELLED", "RETURNED"] };
    } else if (statusFilter === "AT_PICKUP") {
      where.status = { in: ["EN_ROUTE_TO_PICKUP", "ARRIVED_AT_PICKUP"] };
    } else if (statusFilter === "ARRIVING") {
      where.status = "ARRIVED_AT_DELIVERY";
    } else {
      where.status = statusFilter;
    }
  }

  if (dateFrom || dateTo) {
    where.updatedAt = {};
    if (dateFrom) {
      const from = new Date(dateFrom);
      if (!Number.isNaN(from.getTime())) {
        where.updatedAt.gte = from;
      }
    }
    if (dateTo) {
      const to = new Date(dateTo);
      if (!Number.isNaN(to.getTime())) {
        to.setHours(23, 59, 59, 999);
        where.updatedAt.lte = to;
      }
    }
  }

  if (trimmedSearch) {
    where.OR = [
      { id: { contains: trimmedSearch, mode: "insensitive" } },
      { referenceNumber: { contains: trimmedSearch, mode: "insensitive" } },
      { customerName: { contains: trimmedSearch, mode: "insensitive" } },
      { pickupAddress: { contains: trimmedSearch, mode: "insensitive" } },
      { deliveryAddress: { contains: trimmedSearch, mode: "insensitive" } },
    ];
  }

  let orderBy = [{ priority: "desc" }, { expectedDeliveryAt: "asc" }, { createdAt: "desc" }];
  if (sort === "pickup") {
    orderBy = [{ expectedPickupAt: "asc" }, { createdAt: "desc" }];
  } else if (sort === "recent") {
    orderBy = [{ updatedAt: "desc" }];
  } else if (sort === "delivery") {
    orderBy = [{ expectedDeliveryAt: "asc" }, { createdAt: "desc" }];
  }

  const [items, totalCount] = await Promise.all([
    prisma.shipment.findMany({
      where,
      skip: (safePage - 1) * safePageSize,
      take: safePageSize,
      orderBy,
      include: {
        assignedVehicle: {
          select: {
            id: true,
            registrationNumber: true,
            vehicleType: true,
            capacityLabel: true,
          },
        },
        evidence: {
          select: {
            id: true,
            evidenceType: true,
            fileName: true,
            mimeType: true,
            byteSize: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
        },
        incidents: {
          select: {
            id: true,
            category: true,
            status: true,
            reason: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    prisma.shipment.count({ where }),
  ]);

  return {
    items,
    totalCount,
    page: safePage,
    pageSize: safePageSize,
    totalPages: Math.max(1, Math.ceil(totalCount / safePageSize)),
  };
}

export async function getRiderDeliveryDetail({
  organizationId,
  riderProfileId,
  shipmentId,
}) {
  if (!shipmentId || typeof shipmentId !== "string") {
    return null;
  }

  return prisma.shipment.findFirst({
    where: {
      id: shipmentId,
      organizationId,
      assignedRiderId: riderProfileId,
    },
    include: {
      assignedVehicle: {
        select: {
          id: true,
          registrationNumber: true,
          vehicleType: true,
          capacityLabel: true,
          maxWeightKg: true,
        },
      },
      statusHistory: {
        orderBy: { createdAt: "desc" },
        include: {
          actorUser: { select: { id: true, name: true, email: true } },
        },
      },
      evidence: {
        select: {
          id: true,
          evidenceType: true,
          fileName: true,
          mimeType: true,
          byteSize: true,
          notes: true,
          latitude: true,
          longitude: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      },
      incidents: {
        orderBy: { createdAt: "desc" },
        include: {
          resolvedBy: { select: { id: true, name: true, email: true } },
        },
      },
      messages: {
        orderBy: { createdAt: "asc" },
        include: {
          sender: { select: { id: true, name: true, email: true } },
        },
      },
    },
  });
}

export async function listRiderNotifications({ organizationId, userId }) {
  const [notifications, messages, dispatchContacts] = await Promise.all([
    prisma.riderNotification.findMany({
      where: { organizationId, userId },
      orderBy: { createdAt: "desc" },
      take: 40,
      include: {
        shipment: { select: { id: true, referenceNumber: true, status: true } },
      },
    }),
    prisma.dispatchMessage.findMany({
      where: {
        organizationId,
        OR: [
          { senderUserId: userId },
          { recipientUserId: userId },
          { shipment: { assignedRider: { userId } } },
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 40,
      include: {
        sender: { select: { id: true, name: true, email: true } },
        shipment: { select: { id: true, referenceNumber: true } },
      },
    }),
    prisma.membership.findMany({
      where: {
        organizationId,
        role: { in: ["OWNER", "ADMIN", "DISPATCHER"] },
      },
      select: {
        role: true,
        user: { select: { id: true, name: true, email: true } },
      },
      take: 10,
    }),
  ]);

  return { notifications, messages, dispatchContacts };
}
