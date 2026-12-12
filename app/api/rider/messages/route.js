import { jsonResponse, readJsonBody } from "@/lib/auth-api";
import { requireRiderApi } from "@/lib/rider-auth";
import { listRiderNotifications } from "@/lib/rider-data";
import { sendRiderDispatchMessage } from "@/lib/rider-mutations";
import { dispatchMessageSchema } from "@/lib/rider-validation.mjs";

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

  return jsonResponse({ messages: data.messages, dispatchContacts: data.dispatchContacts });
}

export async function POST(request) {
  const auth = await requireRiderApi(request, { requireSameOrigin: true });
  if (!auth.ok) {
    return auth.response;
  }

  const body = await readJsonBody(request);
  if (!body.ok) {
    return jsonResponse({ error: body.message }, body.status);
  }

  const parsed = dispatchMessageSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonResponse(
      { error: parsed.error.issues[0]?.message || "Invalid message payload." },
      400,
    );
  }

  const result = await sendRiderDispatchMessage({
    context: auth.context,
    input: parsed.data,
  });

  if (!result.ok) {
    return jsonResponse({ error: result.error }, result.statusCode || 400);
  }

  return jsonResponse({ message: result.message }, 201);
}
