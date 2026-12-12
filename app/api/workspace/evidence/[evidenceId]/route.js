import { jsonResponse } from "@/lib/auth-api";
import { prisma } from "@/lib/prisma";
import { requireWorkspaceApi } from "@/lib/workspace-auth";

export async function GET(request, context) {
  const { searchParams } = new URL(request.url);
  const organizationId = searchParams.get("organizationId") || "";
  const auth = await requireWorkspaceApi(request, {
    organizationId,
    permission: "evidence:read",
  });

  if (!auth.ok) {
    return auth.response;
  }

  const { evidenceId } = await context.params;
  const evidence = await prisma.deliveryEvidence.findFirst({
    where: {
      id: evidenceId,
      organizationId: auth.context.organizationId,
    },
    select: {
      fileName: true,
      mimeType: true,
      fileData: true,
    },
  });

  if (!evidence) {
    return jsonResponse({ error: "Evidence file was not found." }, 404);
  }

  return new Response(evidence.fileData, {
    status: 200,
    headers: {
      "Content-Type": evidence.mimeType,
      "Content-Disposition": `inline; filename="${evidence.fileName}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
