import { jsonResponse, readJsonBody } from "@/lib/auth-api";
import { requireRiderApi } from "@/lib/rider-auth";
import { reportRiderIncident } from "@/lib/rider-mutations";
import { incidentCreateSchema } from "@/lib/rider-validation.mjs";
import { hashAuditIp } from "@/lib/super-admin-auth";

export async function POST(request) {
  const auth = await requireRiderApi(request, { requireSameOrigin: true });
  if (!auth.ok) {
    return auth.response;
  }

  const body = await readJsonBody(request);
  if (!body.ok) {
    return jsonResponse({ error: body.message }, body.status);
  }

  const parsed = incidentCreateSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonResponse(
      { error: parsed.error.issues[0]?.message || "Invalid incident report." },
      400,
    );
  }

  const result = await reportRiderIncident({
    context: auth.context,
    input: parsed.data,
    ipHash: hashAuditIp(request.headers),
  });

  if (!result.ok) {
    return jsonResponse({ error: result.error }, result.statusCode || 400);
  }

  return jsonResponse({ incident: result.incident }, 201);
}
