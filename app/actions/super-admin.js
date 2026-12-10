"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { hashAuditIp, requireSuperAdminAction } from "@/lib/super-admin-auth";
import {
  assignOrganizationPlan,
  toggleSubscriptionPlanStatus,
  updateOrganizationStatus,
  updatePlatformSettings,
  upsertSubscriptionPlan,
} from "@/lib/super-admin-mutations";
import {
  assignOrganizationPlanSchema,
  organizationStatusMutationSchema,
  platformSettingsSchema,
  subscriptionPlanSchema,
  togglePlanSchema,
} from "@/lib/super-admin-validation.mjs";

function revalidateAdminPaths() {
  revalidatePath("/super-admin");
  revalidatePath("/super-admin/organizations");
  revalidatePath("/super-admin/plans");
  revalidatePath("/super-admin/settings");
  revalidatePath("/super-admin/audit-logs");
}

export async function updateOrganizationStatusAction(_prevState, formData) {
  const auth = await requireSuperAdminAction();
  if (!auth.ok) {
    return { error: auth.error };
  }

  const parsed = organizationStatusMutationSchema.safeParse({
    organizationId: formData.get("organizationId"),
    status: formData.get("status"),
    reason: formData.get("reason") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid organization status input." };
  }

  const reqHeaders = await headers();
  const result = await updateOrganizationStatus({
    admin: auth.admin,
    organizationId: parsed.data.organizationId,
    nextStatus: parsed.data.status,
    reason: parsed.data.reason,
    ipHash: hashAuditIp(reqHeaders),
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateAdminPaths();
  revalidatePath("/dashboard");
  revalidatePath("/team");

  return {
    success: `Organization "${result.organization.name}" updated to ${result.organization.status.toLowerCase()}.`,
    updatedAt: new Date().toISOString(),
  };
}

export async function upsertSubscriptionPlanAction(_prevState, formData) {
  const auth = await requireSuperAdminAction();
  if (!auth.ok) {
    return { error: auth.error };
  }

  const rawFeatures = String(formData.get("features") || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const parsed = subscriptionPlanSchema.safeParse({
    planId: formData.get("planId") || "",
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || "",
    priceCents: formData.get("priceCents"),
    currency: formData.get("currency") || "USD",
    billingInterval: formData.get("billingInterval"),
    isActive: formData.get("isActive") === "on" || formData.get("isActive") === "true",
    maxUsers: formData.get("maxUsers"),
    maxVehicles: formData.get("maxVehicles"),
    maxMonthlyShipments: formData.get("maxMonthlyShipments"),
    features: rawFeatures,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Check the plan fields entered." };
  }

  const reqHeaders = await headers();
  const result = await upsertSubscriptionPlan({
    admin: auth.admin,
    input: parsed.data,
    ipHash: hashAuditIp(reqHeaders),
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateAdminPaths();

  return {
    success: result.created
      ? `Plan "${result.plan.name}" created.`
      : `Plan "${result.plan.name}" updated (existing subscriptions preserved).`,
    updatedAt: new Date().toISOString(),
  };
}

export async function toggleSubscriptionPlanAction(_prevState, formData) {
  const auth = await requireSuperAdminAction();
  if (!auth.ok) {
    return { error: auth.error };
  }

  const parsed = togglePlanSchema.safeParse({
    planId: formData.get("planId"),
    isActive: formData.get("isActive") === "true",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid plan request." };
  }

  const reqHeaders = await headers();
  const result = await toggleSubscriptionPlanStatus({
    admin: auth.admin,
    planId: parsed.data.planId,
    isActive: parsed.data.isActive,
    ipHash: hashAuditIp(reqHeaders),
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateAdminPaths();

  return {
    success: `Plan "${result.plan.name}" ${result.plan.isActive ? "enabled" : "disabled"}.`,
    updatedAt: new Date().toISOString(),
  };
}

export async function assignOrganizationPlanAction(_prevState, formData) {
  const auth = await requireSuperAdminAction();
  if (!auth.ok) {
    return { error: auth.error };
  }

  const parsed = assignOrganizationPlanSchema.safeParse({
    organizationId: formData.get("organizationId"),
    planId: formData.get("planId"),
    status: formData.get("status") || "ACTIVE",
    reason: formData.get("reason") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid plan assignment request." };
  }

  const reqHeaders = await headers();
  const result = await assignOrganizationPlan({
    admin: auth.admin,
    organizationId: parsed.data.organizationId,
    planId: parsed.data.planId,
    status: parsed.data.status,
    reason: parsed.data.reason,
    ipHash: hashAuditIp(reqHeaders),
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateAdminPaths();

  return {
    success: `Assigned "${result.subscription.planNameSnapshot}" to the organization.`,
    updatedAt: new Date().toISOString(),
  };
}

export async function updatePlatformSettingsAction(_prevState, formData) {
  const auth = await requireSuperAdminAction();
  if (!auth.ok) {
    return { error: auth.error };
  }

  const parsed = platformSettingsSchema.safeParse({
    platformName: formData.get("platformName"),
    supportEmail: formData.get("supportEmail") || "",
    supportUrl: formData.get("supportUrl") || "",
    allowOrganizationRegistration:
      formData.get("allowOrganizationRegistration") === "on" ||
      formData.get("allowOrganizationRegistration") === "true",
    requireOrganizationApproval:
      formData.get("requireOrganizationApproval") === "on" ||
      formData.get("requireOrganizationApproval") === "true",
    maintenanceMode:
      formData.get("maintenanceMode") === "on" ||
      formData.get("maintenanceMode") === "true",
    defaultPlanId: formData.get("defaultPlanId") || "",
    defaultMaxMembersPerOrg: formData.get("defaultMaxMembersPerOrg"),
    defaultMaxVehiclesPerOrg: formData.get("defaultMaxVehiclesPerOrg"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Check the platform settings entered." };
  }

  const reqHeaders = await headers();
  const result = await updatePlatformSettings({
    admin: auth.admin,
    input: parsed.data,
    ipHash: hashAuditIp(reqHeaders),
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateAdminPaths();

  return {
    success: "Platform settings saved and recorded in the audit log.",
    updatedAt: new Date().toISOString(),
  };
}
