import "server-only";
import { sendOrganizationStatusNotification } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { validateOrganizationStatusChange } from "@/lib/super-admin-policy.mjs";

export async function updateOrganizationStatus({
  admin,
  organizationId,
  nextStatus,
  reason,
  ipHash = null,
}) {
  const result = await prisma.$transaction(async (transaction) => {
    const existing = await transaction.organization.findUnique({
      where: { id: organizationId },
      select: {
        id: true,
        name: true,
        status: true,
        owner: { select: { id: true, email: true, name: true } },
      },
    });

    if (!existing) {
      return { ok: false, statusCode: 404, error: "Organization was not found." };
    }

    const validation = validateOrganizationStatusChange({
      currentStatus: existing.status,
      nextStatus,
      reason,
    });

    if (!validation.ok) {
      return { ok: false, statusCode: 400, error: validation.error };
    }

    const now = new Date();
    const updated = await transaction.organization.update({
      where: { id: organizationId },
      data: {
        status: nextStatus,
        statusReason: validation.reason,
        statusUpdatedAt: now,
        statusUpdatedById: admin.id,
      },
      select: {
        id: true,
        name: true,
        status: true,
        statusReason: true,
        statusUpdatedAt: true,
      },
    });

    await transaction.auditLog.create({
      data: {
        organizationId: existing.id,
        actorUserId: admin.id,
        action: "platform.organization_status_changed",
        entityType: "organization",
        entityId: existing.id,
        reason: validation.reason,
        ipHash,
        metadata: {
          previousState: { status: existing.status },
          newState: { status: nextStatus },
        },
      },
    });

    return {
      ok: true,
      organization: updated,
      ownerEmail: existing.owner?.email || null,
    };
  });

  if (!result.ok) {
    return result;
  }

  let notifiedOwner = false;
  if (result.ownerEmail) {
    try {
      await sendOrganizationStatusNotification({
        email: result.ownerEmail,
        organizationName: result.organization.name,
        status: result.organization.status,
        reason: result.organization.statusReason,
      });
      notifiedOwner = true;
    } catch (error) {
      console.error("Organization status notification could not be sent.", {
        errorName: error instanceof Error ? error.name : "UnknownError",
      });
    }
  }

  return {
    ok: true,
    organization: result.organization,
    notifiedOwner,
  };
}

export async function upsertSubscriptionPlan({
  admin,
  input,
  ipHash = null,
}) {
  return prisma.$transaction(async (transaction) => {
    const planId = input.planId || null;

    const conflictingSlug = await transaction.subscriptionPlan.findUnique({
      where: { slug: input.slug },
      select: { id: true },
    });

    if (conflictingSlug && conflictingSlug.id !== planId) {
      return {
        ok: false,
        statusCode: 409,
        error: "Another subscription plan already uses this slug.",
      };
    }

    if (planId) {
      const existing = await transaction.subscriptionPlan.findUnique({
        where: { id: planId },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          priceCents: true,
          currency: true,
          billingInterval: true,
          isActive: true,
          maxUsers: true,
          maxVehicles: true,
          maxMonthlyShipments: true,
          features: true,
        },
      });

      if (!existing) {
        return { ok: false, statusCode: 404, error: "Subscription plan was not found." };
      }

      const updated = await transaction.subscriptionPlan.update({
        where: { id: planId },
        data: {
          name: input.name,
          slug: input.slug,
          description: input.description || null,
          priceCents: input.priceCents,
          currency: input.currency,
          billingInterval: input.billingInterval,
          isActive: input.isActive,
          maxUsers: input.maxUsers,
          maxVehicles: input.maxVehicles,
          maxMonthlyShipments: input.maxMonthlyShipments,
          features: input.features,
        },
      });

      await transaction.auditLog.create({
        data: {
          actorUserId: admin.id,
          action: "platform.plan_updated",
          entityType: "subscription_plan",
          entityId: updated.id,
          ipHash,
          metadata: {
            previousState: {
              name: existing.name,
              slug: existing.slug,
              priceCents: existing.priceCents,
              currency: existing.currency,
              billingInterval: existing.billingInterval,
              isActive: existing.isActive,
              maxUsers: existing.maxUsers,
              maxVehicles: existing.maxVehicles,
            },
            newState: {
              name: updated.name,
              slug: updated.slug,
              priceCents: updated.priceCents,
              currency: updated.currency,
              billingInterval: updated.billingInterval,
              isActive: updated.isActive,
              maxUsers: updated.maxUsers,
              maxVehicles: updated.maxVehicles,
            },
          },
        },
      });

      return { ok: true, plan: updated, created: false };
    }

    const created = await transaction.subscriptionPlan.create({
      data: {
        name: input.name,
        slug: input.slug,
        description: input.description || null,
        priceCents: input.priceCents,
        currency: input.currency,
        billingInterval: input.billingInterval,
        isActive: input.isActive,
        maxUsers: input.maxUsers,
        maxVehicles: input.maxVehicles,
        maxMonthlyShipments: input.maxMonthlyShipments,
        features: input.features,
      },
    });

    await transaction.auditLog.create({
      data: {
        actorUserId: admin.id,
        action: "platform.plan_created",
        entityType: "subscription_plan",
        entityId: created.id,
        ipHash,
        metadata: {
          newState: {
            name: created.name,
            slug: created.slug,
            priceCents: created.priceCents,
            currency: created.currency,
            billingInterval: created.billingInterval,
            isActive: created.isActive,
          },
        },
      },
    });

    return { ok: true, plan: created, created: true };
  });
}

export async function toggleSubscriptionPlanStatus({
  admin,
  planId,
  isActive,
  ipHash = null,
}) {
  return prisma.$transaction(async (transaction) => {
    const existing = await transaction.subscriptionPlan.findUnique({
      where: { id: planId },
      select: { id: true, name: true, isActive: true },
    });

    if (!existing) {
      return { ok: false, statusCode: 404, error: "Subscription plan was not found." };
    }

    const updated = await transaction.subscriptionPlan.update({
      where: { id: planId },
      data: { isActive },
    });

    await transaction.auditLog.create({
      data: {
        actorUserId: admin.id,
        action: isActive ? "platform.plan_enabled" : "platform.plan_disabled",
        entityType: "subscription_plan",
        entityId: updated.id,
        ipHash,
        metadata: {
          previousState: { isActive: existing.isActive },
          newState: { isActive: updated.isActive },
        },
      },
    });

    return { ok: true, plan: updated };
  });
}

export async function assignOrganizationPlan({
  admin,
  organizationId,
  planId,
  status = "ACTIVE",
  reason = null,
  ipHash = null,
}) {
  return prisma.$transaction(async (transaction) => {
    const [organization, plan] = await Promise.all([
      transaction.organization.findUnique({
        where: { id: organizationId },
        select: { id: true, name: true },
      }),
      transaction.subscriptionPlan.findUnique({
        where: { id: planId },
        select: {
          id: true,
          name: true,
          priceCents: true,
          currency: true,
          billingInterval: true,
          isActive: true,
        },
      }),
    ]);

    if (!organization) {
      return { ok: false, statusCode: 404, error: "Organization was not found." };
    }

    if (!plan) {
      return { ok: false, statusCode: 404, error: "Subscription plan was not found." };
    }

    if (!plan.isActive) {
      return {
        ok: false,
        statusCode: 400,
        error: "Disabled plans cannot be assigned to organizations.",
      };
    }

    const previousSubscriptions = await transaction.subscription.findMany({
      where: {
        organizationId,
        status: { in: ["ACTIVE", "TRIALING", "PAST_DUE"] },
      },
      select: { id: true, planNameSnapshot: true, status: true },
    });

    const now = new Date();
    if (previousSubscriptions.length > 0) {
      await transaction.subscription.updateMany({
        where: {
          id: { in: previousSubscriptions.map((sub) => sub.id) },
        },
        data: {
          status: "CANCELED",
          canceledAt: now,
        },
      });
    }

    const createdSubscription = await transaction.subscription.create({
      data: {
        organizationId,
        planId: plan.id,
        planNameSnapshot: plan.name,
        priceCentsSnapshot: plan.priceCents,
        currencySnapshot: plan.currency,
        billingIntervalSnapshot: plan.billingInterval,
        status,
        startedAt: now,
        currentPeriodStart: now,
      },
    });

    await transaction.auditLog.create({
      data: {
        organizationId,
        actorUserId: admin.id,
        action: "platform.organization_plan_assigned",
        entityType: "subscription",
        entityId: createdSubscription.id,
        reason: reason || null,
        ipHash,
        metadata: {
          previousState: previousSubscriptions.map((sub) => ({
            subscriptionId: sub.id,
            planName: sub.planNameSnapshot,
            status: sub.status,
          })),
          newState: {
            subscriptionId: createdSubscription.id,
            planId: plan.id,
            planName: plan.name,
            priceCents: plan.priceCents,
            currency: plan.currency,
            billingInterval: plan.billingInterval,
            status,
          },
        },
      },
    });

    return { ok: true, subscription: createdSubscription };
  });
}

export async function updatePlatformSettings({ admin, input, ipHash = null }) {
  return prisma.$transaction(async (transaction) => {
    const defaultPlanId = input.defaultPlanId || null;

    if (defaultPlanId) {
      const plan = await transaction.subscriptionPlan.findUnique({
        where: { id: defaultPlanId },
        select: { id: true, isActive: true },
      });

      if (!plan || !plan.isActive) {
        return {
          ok: false,
          statusCode: 400,
          error: "The selected default plan must exist and be active.",
        };
      }
    }

    const previous = await transaction.platformSetting.findUnique({
      where: { id: "default" },
    });

    const data = {
      platformName: input.platformName,
      supportEmail: input.supportEmail || null,
      supportUrl: input.supportUrl || null,
      allowOrganizationRegistration: input.allowOrganizationRegistration,
      requireOrganizationApproval: input.requireOrganizationApproval,
      maintenanceMode: input.maintenanceMode,
      defaultPlanId,
      defaultMaxMembersPerOrg: input.defaultMaxMembersPerOrg,
      defaultMaxVehiclesPerOrg: input.defaultMaxVehiclesPerOrg,
      updatedById: admin.id,
    };

    const updated = await transaction.platformSetting.upsert({
      where: { id: "default" },
      create: { id: "default", ...data },
      update: data,
    });

    await transaction.auditLog.create({
      data: {
        actorUserId: admin.id,
        action: "platform.settings_updated",
        entityType: "platform_setting",
        entityId: "default",
        ipHash,
        metadata: {
          previousState: previous
            ? {
                platformName: previous.platformName,
                supportEmail: previous.supportEmail,
                supportUrl: previous.supportUrl,
                allowOrganizationRegistration:
                  previous.allowOrganizationRegistration,
                requireOrganizationApproval: previous.requireOrganizationApproval,
                maintenanceMode: previous.maintenanceMode,
                defaultPlanId: previous.defaultPlanId,
                defaultMaxMembersPerOrg: previous.defaultMaxMembersPerOrg,
                defaultMaxVehiclesPerOrg: previous.defaultMaxVehiclesPerOrg,
              }
            : null,
          newState: {
            platformName: updated.platformName,
            supportEmail: updated.supportEmail,
            supportUrl: updated.supportUrl,
            allowOrganizationRegistration: updated.allowOrganizationRegistration,
            requireOrganizationApproval: updated.requireOrganizationApproval,
            maintenanceMode: updated.maintenanceMode,
            defaultPlanId: updated.defaultPlanId,
            defaultMaxMembersPerOrg: updated.defaultMaxMembersPerOrg,
            defaultMaxVehiclesPerOrg: updated.defaultMaxVehiclesPerOrg,
          },
        },
      },
    });

    return { ok: true, settings: updated };
  });
}
