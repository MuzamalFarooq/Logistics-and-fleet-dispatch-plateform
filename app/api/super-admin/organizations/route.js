import { jsonResponse } from "@/lib/auth-api";
import { requireSuperAdminApi } from "@/lib/super-admin-auth";
import { listOrganizations } from "@/lib/super-admin-data";

export async function GET(request) {
  const auth = await requireSuperAdminApi(request);
  if (!auth.ok) {
    return auth.response;
  }

  const { searchParams } = new URL(request.url);
  const data = await listOrganizations({
    search: searchParams.get("search") || "",
    status: searchParams.get("status") || "ALL",
    dateFrom: searchParams.get("dateFrom") || "",
    dateTo: searchParams.get("dateTo") || "",
    page: Number(searchParams.get("page") || "1"),
    pageSize: Number(searchParams.get("pageSize") || "15"),
  });

  return jsonResponse(data);
}
