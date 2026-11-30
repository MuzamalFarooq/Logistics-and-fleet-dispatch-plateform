import bcrypt from "bcryptjs";
import {
  getRateLimitResponse,
  hasSameOrigin,
  jsonResponse,
  readJsonBody,
} from "@/lib/auth-api";
import { resetPasswordSchema } from "@/lib/auth-validation.mjs";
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

  const parsed = resetPasswordSchema.safeParse(body.data);

  if (!parsed.success) {
    return jsonResponse(
      { error: parsed.error.issues[0]?.message || "Check the information entered." },
      400,
    );
  }

  const rateLimitResponse = await getRateLimitResponse({
    headers: request.headers,
    action: "resetPassword",
  });

  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  const tokenHash = hashOpaqueToken(parsed.data.token);
  const tokenRecord = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    select: { userId: true, expiresAt: true },
  });
  const now = new Date();

  if (!tokenRecord || tokenRecord.expiresAt <= now) {
    return jsonResponse(
      { error: "This password reset link is invalid or has expired." },
      400,
    );
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const updated = await prisma.$transaction(async (transaction) => {
    const consumed = await transaction.passwordResetToken.deleteMany({
      where: { tokenHash, expiresAt: { gt: now } },
    });

    if (consumed.count !== 1) {
      return false;
    }

    await transaction.user.update({
      where: { id: tokenRecord.userId },
      data: {
        passwordHash,
        emailVerified: now,
        authVersion: { increment: 1 },
      },
    });

    await transaction.emailVerificationToken.deleteMany({
      where: { userId: tokenRecord.userId },
    });
    await transaction.session.deleteMany({
      where: { userId: tokenRecord.userId },
    });

    return true;
  });

  if (!updated) {
    return jsonResponse(
      { error: "This password reset link is invalid or has expired." },
      400,
    );
  }

  return jsonResponse({
    message: "Your password has been updated. You can now sign in.",
  });
}
