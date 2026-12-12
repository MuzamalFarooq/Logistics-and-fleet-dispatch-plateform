import { jsonResponse } from "@/lib/auth-api";
import { requireRiderApi } from "@/lib/rider-auth";
import { saveDeliveryEvidence } from "@/lib/rider-mutations";
import { ALLOWED_EVIDENCE_MIME_TYPES, MAX_EVIDENCE_BYTES } from "@/lib/rider-validation.mjs";
import { hashAuditIp } from "@/lib/super-admin-auth";

const EVIDENCE_TYPES = new Set([
  "PICKUP_PHOTO",
  "DELIVERY_PHOTO",
  "SIGNATURE",
  "INCIDENT_PHOTO",
]);

export async function POST(request) {
  const auth = await requireRiderApi(request, { requireSameOrigin: true });
  if (!auth.ok) {
    return auth.response;
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return jsonResponse({ error: "Send evidence as multipart form data." }, 400);
  }

  const shipmentId = String(formData.get("shipmentId") || "");
  const evidenceType = String(formData.get("evidenceType") || "");
  const notes = formData.get("notes") ? String(formData.get("notes")) : null;
  const latRaw = formData.get("latitude");
  const lngRaw = formData.get("longitude");
  const latitude = latRaw !== null && latRaw !== "" ? Number(latRaw) : null;
  const longitude = lngRaw !== null && lngRaw !== "" ? Number(lngRaw) : null;

  if (!shipmentId || !EVIDENCE_TYPES.has(evidenceType)) {
    return jsonResponse({ error: "Valid shipmentId and evidenceType are required." }, 400);
  }

  const file = formData.get("file");
  const signatureDataUrl = formData.get("signatureDataUrl");

  let buffer;
  let mimeType;
  let fileName;

  if (file && typeof file === "object" && typeof file.arrayBuffer === "function") {
    if (file.size > MAX_EVIDENCE_BYTES) {
      return jsonResponse({ error: "Evidence file must be 1.5 MB or smaller." }, 413);
    }
    mimeType = file.type;
    fileName = file.name || "evidence.png";
    buffer = Buffer.from(await file.arrayBuffer());
  } else if (
    typeof signatureDataUrl === "string" &&
    signatureDataUrl.startsWith("data:image/png;base64,")
  ) {
    mimeType = "image/png";
    fileName = "recipient-signature.png";
    buffer = Buffer.from(
      signatureDataUrl.slice("data:image/png;base64,".length),
      "base64",
    );
  } else {
    return jsonResponse(
      { error: "Provide an image file or PNG signature capture." },
      400,
    );
  }

  if (!ALLOWED_EVIDENCE_MIME_TYPES.includes(mimeType)) {
    return jsonResponse(
      { error: "Only PNG, JPEG, and WebP images are supported." },
      400,
    );
  }

  const result = await saveDeliveryEvidence({
    context: auth.context,
    shipmentId,
    evidenceType,
    fileName,
    mimeType,
    buffer,
    notes,
    latitude: Number.isFinite(latitude) ? latitude : null,
    longitude: Number.isFinite(longitude) ? longitude : null,
    ipHash: hashAuditIp(request.headers),
  });

  if (!result.ok) {
    return jsonResponse({ error: result.error }, result.statusCode || 400);
  }

  return jsonResponse({ evidence: result.evidence }, 201);
}
