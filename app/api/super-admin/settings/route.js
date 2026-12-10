import { jsonResponse, readJsonBody } from "@/lib/auth-api";
import { hashAuditIp, requireSuperAdminApi } from "@/lib/super-admin-auth";
import { getPlatformSettingsData } from "@/lib/super-admin-data";
import { updatePlatformSettings } from "@/lib/super-admin-mutations";
import { platformSettingsSchema } from "@/lib/super-admin-validation.mjs";

export async function GET(request) {
  const auth = await requireSuperAdminApi(request);
  if (!auth.ok) {
    return auth.response;
  }

  const data = await getPlatformSettingsData();
  return jsonResponse(data);
}

export async function PUT(request) {
  const auth = await requireSuperAdminApi(request, { requireSameOrigin: true });
  if (!auth.ok) {
    return auth.response;
  }

  const body = await readJsonBody(request);
  if (!body.ok) {
    return jsonResponse({ error: body.message }, body.status);
  }

  const parsed = platformSettingsSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonResponse(
      { error: parsed.error.issues[0]?.message || "Invalid platform settings." },
      400,
    );
  }

  const result = await updatePlatformSettings({
    admin: auth.admin,
    input: parsed.data,
    ipHash: hashAuditIp(request.headers),
  });

  if (!result.ok) {
    return jsonResponse({ error: result.error }, result.statusCode || 400);
  }

  return jsonResponse({ settings: result.settings });
}
