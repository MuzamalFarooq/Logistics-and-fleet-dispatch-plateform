import { jsonResponse, readJsonBody } from "@/lib/auth-api";
import { requireRiderApi } from "@/lib/rider-auth";
import { listRiderDeliveries } from "@/lib/rider-data";
import { transitionRiderShipment } from "@/lib/rider-mutations";
import { shipmentTransitionSchema } from "@/lib/rider-validation.mjs";
import { hashAuditIp } from "@/lib/super-admin-auth";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const organizationId = searchParams.get("organizationId");
  const auth = await requireRiderApi(request, { organizationId });
  if (!auth.ok) {
    return auth.response;
  }

  const data = await listRiderDeliveries({
    organizationId: auth.context.organization.id,
    riderProfileId: auth.context.riderProfile.id,
    search: searchParams.get("search") || "",
    statusFilter: searchParams.get("status") || "ALL",
    sort: searchParams.get("sort") || "priority",
    mode: searchParams.get("mode") || "all",
    dateFrom: searchParams.get("dateFrom") || "",
    dateTo: searchParams.get("dateTo") || "",
    page: Number(searchParams.get("page") || "1"),
  });

  return jsonResponse(data);
}

export async function PATCH(request) {
  const { searchParams } = new URL(request.url);
  const organizationId = searchParams.get("organizationId");
  const auth = await requireRiderApi(request, {
    requireSameOrigin: true,
    organizationId,
  });
  if (!auth.ok) {
    return auth.response;
  }

  const body = await readJsonBody(request);
  if (!body.ok) {
    return jsonResponse({ error: body.message }, body.status);
  }

  const parsed = shipmentTransitionSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonResponse(
      { error: parsed.error.issues[0]?.message || "Invalid status transition." },
      400,
    );
  }

  const result = await transitionRiderShipment({
    context: auth.context,
    input: parsed.data,
    ipHash: hashAuditIp(request.headers),
  });

  if (!result.ok) {
    return jsonResponse({ error: result.error }, result.statusCode || 400);
  }

  return jsonResponse({ shipment: result.shipment });
}
