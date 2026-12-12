import { jsonResponse, readJsonBody } from "@/lib/auth-api";
import { requireRiderApi } from "@/lib/rider-auth";
import { updateRiderPersonalProfile } from "@/lib/rider-mutations";
import { riderProfileUpdateSchema } from "@/lib/rider-validation.mjs";
import { hashAuditIp } from "@/lib/super-admin-auth";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const auth = await requireRiderApi(request, {
    organizationId: searchParams.get("organizationId"),
  });
  if (!auth.ok) {
    return auth.response;
  }

  return jsonResponse({
    user: {
      id: auth.context.user.id,
      name: auth.context.user.name,
      email: auth.context.user.email,
      image: auth.context.user.image,
    },
    organization: auth.context.organization,
    riderProfile: auth.context.riderProfile,
  });
}

export async function PATCH(request) {
  const auth = await requireRiderApi(request, { requireSameOrigin: true });
  if (!auth.ok) {
    return auth.response;
  }

  const body = await readJsonBody(request);
  if (!body.ok) {
    return jsonResponse({ error: body.message }, body.status);
  }

  const parsed = riderProfileUpdateSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonResponse(
      { error: parsed.error.issues[0]?.message || "Invalid profile update." },
      400,
    );
  }

  const result = await updateRiderPersonalProfile({
    context: auth.context,
    input: parsed.data,
    ipHash: hashAuditIp(request.headers),
  });

  return jsonResponse(result);
}
