import { jsonResponse } from "@/lib/auth-api";
import { prisma } from "@/lib/prisma";
import { requireWorkspaceApi } from "@/lib/workspace-auth";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const organizationId = searchParams.get("organizationId") || "";
  const auth = await requireWorkspaceApi(request, {
    organizationId,
    permission: "dispatch:read",
  });

  if (!auth.ok) {
    return auth.response;
  }

  const riders = await prisma.riderProfile.findMany({
    where: {
      organizationId: auth.context.organizationId,
      status: "ACTIVE",
    },
    select: {
      id: true,
      employeeCode: true,
      trackingState: true,
      lastKnownLat: true,
      lastKnownLng: true,
      lastLocationAt: true,
      user: { select: { id: true, name: true, email: true } },
      assignedVehicle: {
        select: { id: true, registrationNumber: true, vehicleType: true },
      },
      shipments: {
        where: {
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
        take: 1,
        orderBy: { updatedAt: "desc" },
        select: { id: true, referenceNumber: true, status: true },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return jsonResponse({ riders });
}
