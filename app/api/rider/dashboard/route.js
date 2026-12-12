import { jsonResponse } from "@/lib/auth-api";
import { requireRiderApi } from "@/lib/rider-auth";
import { getRiderDashboardData } from "@/lib/rider-data";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const organizationId = searchParams.get("organizationId");
  const auth = await requireRiderApi(request, { organizationId });
  if (!auth.ok) {
    return auth.response;
  }

  const data = await getRiderDashboardData({
    organizationId: auth.context.organization.id,
    riderProfileId: auth.context.riderProfile.id,
    userId: auth.context.user.id,
  });

  return jsonResponse({
    organization: auth.context.organization,
    riderProfile: auth.context.riderProfile,
    ...data,
  });
}
