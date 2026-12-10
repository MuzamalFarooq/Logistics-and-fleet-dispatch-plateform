import { jsonResponse } from "@/lib/auth-api";
import { requireSuperAdminApi } from "@/lib/super-admin-auth";
import { listAuditLogs } from "@/lib/super-admin-data";

export async function GET(request) {
  const auth = await requireSuperAdminApi(request);
  if (!auth.ok) {
    return auth.response;
  }

  const { searchParams } = new URL(request.url);
  const data = await listAuditLogs({
    search: searchParams.get("search") || "",
    action: searchParams.get("action") || "",
    entityType: searchParams.get("entityType") || "",
    actorId: searchParams.get("actorId") || "",
    dateFrom: searchParams.get("dateFrom") || "",
    dateTo: searchParams.get("dateTo") || "",
    page: Number(searchParams.get("page") || "1"),
    pageSize: Number(searchParams.get("pageSize") || "25"),
  });

  return jsonResponse(data);
}
