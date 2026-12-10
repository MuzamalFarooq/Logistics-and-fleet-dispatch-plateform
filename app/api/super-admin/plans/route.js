import { jsonResponse, readJsonBody } from "@/lib/auth-api";
import { hashAuditIp, requireSuperAdminApi } from "@/lib/super-admin-auth";
import { listSubscriptionPlans } from "@/lib/super-admin-data";
import {
  toggleSubscriptionPlanStatus,
  upsertSubscriptionPlan,
} from "@/lib/super-admin-mutations";
import {
  subscriptionPlanSchema,
  togglePlanSchema,
} from "@/lib/super-admin-validation.mjs";

export async function GET(request) {
  const auth = await requireSuperAdminApi(request);
  if (!auth.ok) {
    return auth.response;
  }

  const data = await listSubscriptionPlans();
  return jsonResponse(data);
}

export async function POST(request) {
  const auth = await requireSuperAdminApi(request, { requireSameOrigin: true });
  if (!auth.ok) {
    return auth.response;
  }

  const body = await readJsonBody(request);
  if (!body.ok) {
    return jsonResponse({ error: body.message }, body.status);
  }

  const parsed = subscriptionPlanSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonResponse(
      { error: parsed.error.issues[0]?.message || "Invalid plan input." },
      400,
    );
  }

  const result = await upsertSubscriptionPlan({
    admin: auth.admin,
    input: parsed.data,
    ipHash: hashAuditIp(request.headers),
  });

  if (!result.ok) {
    return jsonResponse({ error: result.error }, result.statusCode || 400);
  }

  return jsonResponse({ plan: result.plan }, result.created ? 201 : 200);
}

export async function PATCH(request) {
  const auth = await requireSuperAdminApi(request, { requireSameOrigin: true });
  if (!auth.ok) {
    return auth.response;
  }

  const body = await readJsonBody(request);
  if (!body.ok) {
    return jsonResponse({ error: body.message }, body.status);
  }

  const parsed = togglePlanSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonResponse(
      { error: parsed.error.issues[0]?.message || "Invalid plan toggle request." },
      400,
    );
  }

  const result = await toggleSubscriptionPlanStatus({
    admin: auth.admin,
    planId: parsed.data.planId,
    isActive: parsed.data.isActive,
    ipHash: hashAuditIp(request.headers),
  });

  if (!result.ok) {
    return jsonResponse({ error: result.error }, result.statusCode || 400);
  }

  return jsonResponse({ plan: result.plan });
}
