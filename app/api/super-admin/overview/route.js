import { jsonResponse } from "@/lib/auth-api";
import { requireSuperAdminApi } from "@/lib/super-admin-auth";
import { getPlatformMetrics } from "@/lib/super-admin-data";

export async function GET(request) {
  const auth = await requireSuperAdminApi(request);
  if (!auth.ok) {
    return auth.response;
  }

  const { searchParams } = new URL(request.url);
  const range = searchParams.get("range") || "30d";
  const metrics = await getPlatformMetrics({ range });

  return jsonResponse({ metrics });
}
