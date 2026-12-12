import { jsonResponse, readJsonBody } from "@/lib/auth-api";
import { prisma } from "@/lib/prisma";
import { requireRiderApi } from "@/lib/rider-auth";
import { listRiderNotifications } from "@/lib/rider-data";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const auth = await requireRiderApi(request, {
    organizationId: searchParams.get("organizationId"),
  });
  if (!auth.ok) {
    return auth.response;
  }

  const data = await listRiderNotifications({
    organizationId: auth.context.organization.id,
    userId: auth.context.user.id,
  });

  return jsonResponse(data);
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

  const where = {
    organizationId: auth.context.organization.id,
    userId: auth.context.user.id,
    isRead: false,
  };

  if (typeof body.data?.notificationId === "string" && body.data.notificationId) {
    where.id = body.data.notificationId;
  }

  await prisma.riderNotification.updateMany({
    where,
    data: { isRead: true, readAt: new Date() },
  });

  return jsonResponse({ ok: true });
}
