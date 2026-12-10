import { jsonResponse, readJsonBody } from "@/lib/auth-api";
import { hashAuditIp, requireSuperAdminApi } from "@/lib/super-admin-auth";
import { getOrganizationDetail } from "@/lib/super-admin-data";
import {
  assignOrganizationPlan,
  updateOrganizationStatus,
} from "@/lib/super-admin-mutations";
import {
  assignOrganizationPlanSchema,
  organizationStatusMutationSchema,
} from "@/lib/super-admin-validation.mjs";

export async function GET(request, context) {
  const auth = await requireSuperAdminApi(request);
  if (!auth.ok) {
    return auth.response;
  }

  const { organizationId } = await context.params;
  const organization = await getOrganizationDetail(organizationId);

  if (!organization) {
    return jsonResponse({ error: "Organization was not found." }, 404);
  }

  return jsonResponse({ organization });
}

export async function PATCH(request, context) {
  const auth = await requireSuperAdminApi(request, { requireSameOrigin: true });
  if (!auth.ok) {
    return auth.response;
  }

  const body = await readJsonBody(request);
  if (!body.ok) {
    return jsonResponse({ error: body.message }, body.status);
  }

  const { organizationId } = await context.params;
  const ipHash = hashAuditIp(request.headers);

  if (body.data?.planId) {
    const parsed = assignOrganizationPlanSchema.safeParse({
      organizationId,
      planId: body.data.planId,
      status: body.data.status || "ACTIVE",
      reason: body.data.reason,
    });

    if (!parsed.success) {
      return jsonResponse(
        { error: parsed.error.issues[0]?.message || "Invalid subscription assignment." },
        400,
      );
    }

    const result = await assignOrganizationPlan({
      admin: auth.admin,
      organizationId: parsed.data.organizationId,
      planId: parsed.data.planId,
      status: parsed.data.status,
      reason: parsed.data.reason,
      ipHash,
    });

    if (!result.ok) {
      return jsonResponse({ error: result.error }, result.statusCode || 400);
    }

    return jsonResponse({ subscription: result.subscription });
  }

  const parsed = organizationStatusMutationSchema.safeParse({
    organizationId,
    status: body.data?.status,
    reason: body.data?.reason,
  });

  if (!parsed.success) {
    return jsonResponse(
      { error: parsed.error.issues[0]?.message || "Invalid organization status update." },
      400,
    );
  }

  const result = await updateOrganizationStatus({
    admin: auth.admin,
    organizationId: parsed.data.organizationId,
    nextStatus: parsed.data.status,
    reason: parsed.data.reason,
    ipHash,
  });

  if (!result.ok) {
    return jsonResponse({ error: result.error }, result.statusCode || 400);
  }

  return jsonResponse({
    organization: result.organization,
    notifiedOwner: result.notifiedOwner,
  });
}
