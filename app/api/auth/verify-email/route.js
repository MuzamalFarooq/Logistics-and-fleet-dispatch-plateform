import {
  getRateLimitResponse,
  hasSameOrigin,
  jsonResponse,
  readJsonBody,
} from "@/lib/auth-api";
import { verifyEmailSchema } from "@/lib/auth-validation.mjs";
import { hashOpaqueToken } from "@/lib/tokens.mjs";
import { prisma } from "@/lib/prisma";

export async function POST(request) {
  if (!hasSameOrigin(request)) {
    return jsonResponse({ error: "This request is not allowed." }, 403);
  }

  const body = await readJsonBody(request);

  if (!body.ok) {
    return jsonResponse({ error: body.message }, body.status);
  }

  const parsed = verifyEmailSchema.safeParse(body.data);

  if (!parsed.success) {
    return jsonResponse(
      { error: "This verification link is invalid or has expired." },
      400,
    );
  }

  const rateLimitResponse = await getRateLimitResponse({
    headers: request.headers,
    action: "verifyEmail",
  });

  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  const tokenHash = hashOpaqueToken(parsed.data.token);
  const tokenRecord = await prisma.emailVerificationToken.findUnique({
    where: { tokenHash },
    select: { userId: true, expiresAt: true },
  });
  const now = new Date();

  if (!tokenRecord || tokenRecord.expiresAt <= now) {
    return jsonResponse(
      { error: "This verification link is invalid or has expired." },
      400,
    );
  }

  const verified = await prisma.$transaction(async (transaction) => {
    const consumed = await transaction.emailVerificationToken.deleteMany({
      where: { tokenHash, expiresAt: { gt: now } },
    });

    if (consumed.count !== 1) {
      return false;
    }

    await transaction.user.update({
      where: { id: tokenRecord.userId },
      data: { emailVerified: now },
    });

    return true;
  });

  if (!verified) {
    return jsonResponse(
      { error: "This verification link is invalid or has expired." },
      400,
    );
  }

  return jsonResponse({ message: "Email verified. You can now sign in." });
}
