"use server";

import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { createOrganizationSlug } from "@/lib/organizations.mjs";
import { organizationNameSchema } from "@/lib/validation";

export async function createOrganizationAction(_previousState, formData) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return { error: "Your session expired. Sign in again to continue." };
  }

  const parsedName = organizationNameSchema.safeParse(formData.get("name"));

  if (!parsedName.success) {
    return { error: parsedName.error.issues[0].message };
  }

  const name = parsedName.data;
  const slug = createOrganizationSlug(name);

  const settings = await prisma.platformSetting.findUnique({
    where: { id: "default" },
    select: {
      allowOrganizationRegistration: true,
      requireOrganizationApproval: true,
      maintenanceMode: true,
      defaultPlanId: true,
    },
  });

  if (settings?.maintenanceMode) {
    return {
      error: "Platform maintenance is active. Organization creation is temporarily paused.",
    };
  }

  if (settings && !settings.allowOrganizationRegistration) {
    return {
      error: "New organization registration is currently disabled by the platform administrator.",
    };
  }

  const initialStatus = settings?.requireOrganizationApproval ? "PENDING" : "ACTIVE";

  const organization = await prisma.$transaction(async (transaction) => {
    const createdOrganization = await transaction.organization.create({
      data: {
        name,
        slug,
        ownerId: session.user.id,
        status: initialStatus,
      },
      select: { id: true, slug: true, status: true },
    });

    await transaction.membership.create({
      data: {
        organizationId: createdOrganization.id,
        userId: session.user.id,
        role: "OWNER",
      },
    });

    if (settings?.defaultPlanId) {
      const defaultPlan = await transaction.subscriptionPlan.findUnique({
        where: { id: settings.defaultPlanId },
        select: {
          id: true,
          name: true,
          priceCents: true,
          currency: true,
          billingInterval: true,
          isActive: true,
        },
      });

      if (defaultPlan?.isActive) {
        await transaction.subscription.create({
          data: {
            organizationId: createdOrganization.id,
            planId: defaultPlan.id,
            planNameSnapshot: defaultPlan.name,
            priceCentsSnapshot: defaultPlan.priceCents,
            currencySnapshot: defaultPlan.currency,
            billingIntervalSnapshot: defaultPlan.billingInterval,
            status: "ACTIVE",
            currentPeriodStart: new Date(),
          },
        });
      }
    }

    await transaction.auditLog.create({
      data: {
        organizationId: createdOrganization.id,
        actorUserId: session.user.id,
        action: "organization.created",
        entityType: "organization",
        entityId: createdOrganization.id,
        metadata: {
          slug: createdOrganization.slug,
          status: createdOrganization.status,
        },
      },
    });

    return createdOrganization;
  });

  return { organizationId: organization.id };
}
