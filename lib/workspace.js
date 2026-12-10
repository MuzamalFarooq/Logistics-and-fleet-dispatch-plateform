import "server-only";
import { prisma } from "@/lib/prisma";

export function getUserMemberships(userId) {
  return prisma.membership.findMany({
    where: { userId },
    select: {
      organizationId: true,
      role: true,
      organization: {
        select: { name: true, slug: true, status: true },
      },
    },
    orderBy: { joinedAt: "asc" },
  });
}

export function getOrganizationMembership(userId, organizationId) {
  return prisma.membership.findUnique({
    where: {
      organizationId_userId: {
        organizationId,
        userId,
      },
    },
    include: {
      organization: {
        select: {
          id: true,
          name: true,
          slug: true,
          ownerId: true,
          status: true,
          statusReason: true,
        },
      },
    },
  });
}
