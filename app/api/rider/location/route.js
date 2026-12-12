import { jsonResponse, readJsonBody } from "@/lib/auth-api";
import { requireRiderApi } from "@/lib/rider-auth";
import { updateRiderLocation } from "@/lib/rider-mutations";
import { locationUpdateSchema } from "@/lib/rider-validation.mjs";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const auth = await requireRiderApi(request, {
    organizationId: searchParams.get("organizationId"),
  });
  if (!auth.ok) {
    return auth.response;
  }

  const { riderProfile } = auth.context;
  return jsonResponse({
    trackingState: riderProfile.trackingState,
    lastKnownLat: riderProfile.lastKnownLat,
    lastKnownLng: riderProfile.lastKnownLng,
    lastLocationAt: riderProfile.lastLocationAt,
  });
}

export async function POST(request) {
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

  const parsed = locationUpdateSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonResponse(
      { error: parsed.error.issues[0]?.message || "Invalid location payload." },
      400,
    );
  }

  const result = await updateRiderLocation({
    context: auth.context,
    input: parsed.data,
  });

  return jsonResponse(result);
}
