import { jsonResponse } from "@/lib/auth-api";
import { prisma } from "@/lib/prisma";
import { requireRiderApi } from "@/lib/rider-auth";

export async function GET(request, context) {
  const auth = await requireRiderApi(request);
  if (!auth.ok) {
    return auth.response;
  }

  const { evidenceId } = await context.params;
  const evidence = await prisma.deliveryEvidence.findFirst({
    where: {
      id: evidenceId,
      organizationId: auth.context.organization.id,
      shipment: {
        assignedRiderId: auth.context.riderProfile.id,
      },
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
