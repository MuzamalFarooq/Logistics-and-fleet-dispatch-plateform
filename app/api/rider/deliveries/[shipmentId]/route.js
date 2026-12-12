import { jsonResponse, readJsonBody } from "@/lib/auth-api";
import { requireRiderApi } from "@/lib/rider-auth";
import { getRiderDeliveryDetail } from "@/lib/rider-data";
import { transitionRiderShipment } from "@/lib/rider-mutations";
import { shipmentTransitionSchema } from "@/lib/rider-validation.mjs";
import { hashAuditIp } from "@/lib/super-admin-auth";

export async function GET(request, context) {
  const { searchParams } = new URL(request.url);
  const auth = await requireRiderApi(request, {
    organizationId: searchParams.get("organizationId"),
  });
  if (!auth.ok) {
    return auth.response;
  }

  const { shipmentId } = await context.params;
  const shipment = await getRiderDeliveryDetail({
    organizationId: auth.context.organization.id,
    riderProfileId: auth.context.riderProfile.id,
    shipmentId,
  });

  if (!shipment) {
    return jsonResponse({ error: "Assigned delivery was not found." }, 404);
  }

  return jsonResponse({ shipment });
}

export async function PATCH(request, context) {
  const { searchParams } = new URL(request.url);
  const auth = await requireRiderApi(request, {
    requireSameOrigin: true,
    organizationId: searchParams.get("organizationId"),
  });
  if (!auth.ok) {
    return auth.response;
  }

  const body = await readJsonBody(request);
  if (!body.ok) {
    return jsonResponse({ error: body.message }, body.status);
  }

  const { shipmentId } = await context.params;
  const parsed = shipmentTransitionSchema.safeParse({
    ...body.data,
    shipmentId,
  });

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
