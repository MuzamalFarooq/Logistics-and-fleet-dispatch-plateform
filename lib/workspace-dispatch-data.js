import "server-only";
import { prisma } from "@/lib/prisma";

export async function getDispatchOverviewData({ organizationId }) {
  const [vehicles, riders, shipments, incidents, messages] = await Promise.all([
    prisma.vehicle.findMany({
      where: { organizationId },
      orderBy: [{ status: "asc" }, { registrationNumber: "asc" }],
      include: {
        _count: { select: { shipments: true, assignedRiders: true } },
      },
    }),
    prisma.riderProfile.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true, emailVerified: true } },
        assignedVehicle: {
          select: { id: true, registrationNumber: true, vehicleType: true },
        },
        _count: { select: { shipments: true } },
      },
    }),
    prisma.shipment.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      take: 40,
      include: {
        assignedRider: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
        },
        assignedVehicle: {
          select: { id: true, registrationNumber: true, vehicleType: true },
        },
        evidence: {
          select: {
            id: true,
            evidenceType: true,
            fileName: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    prisma.deliveryIncident.findMany({
      where: { organizationId },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: 25,
      include: {
        shipment: { select: { id: true, referenceNumber: true } },
        reportedBy: { select: { id: true, name: true, email: true } },
      },
    }),
    prisma.dispatchMessage.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      take: 25,
      include: {
        sender: { select: { id: true, name: true, email: true } },
        recipient: { select: { id: true, name: true, email: true } },
        shipment: { select: { id: true, referenceNumber: true } },
      },
    }),
  ]);

  const riderDeliveredCounts = await prisma.shipment.groupBy({
    by: ["assignedRiderId", "status"],
    where: {
      organizationId,
      assignedRiderId: { not: null },
    },
    _count: { _all: true },
  });

  const performanceByRider = new Map();
  for (const row of riderDeliveredCounts) {
    const entry = performanceByRider.get(row.assignedRiderId) || {
      total: 0,
      delivered: 0,
      failed: 0,
    };
    entry.total += row._count._all;
    if (row.status === "DELIVERED") entry.delivered += row._count._all;
    if (["FAILED_PICKUP", "DELIVERY_FAILED", "REJECTED"].includes(row.status)) {
      entry.failed += row._count._all;
    }
    performanceByRider.set(row.assignedRiderId, entry);
  }

  return {
    vehicles,
    riders: riders.map((rider) => ({
      ...rider,
      performance: performanceByRider.get(rider.id) || {
        total: 0,
        delivered: 0,
        failed: 0,
      },
    })),
    shipments,
    incidents,
    messages,
  };
}
