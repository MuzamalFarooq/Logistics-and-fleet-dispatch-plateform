import {
  createEmailActionUrl,
  getRateLimitResponse,
  hasSameOrigin,
  jsonResponse,
  readJsonBody,
} from "@/lib/auth-api";
import { sendPasswordResetEmail } from "@/lib/email";
import { createOpaqueToken, hashOpaqueToken } from "@/lib/tokens.mjs";
import { forgotPasswordSchema } from "@/lib/auth-validation.mjs";
import { normalizeEmail } from "@/lib/invitations.mjs";
import { prisma } from "@/lib/prisma";

const genericResponse = {
  message: "If an account exists for this address, a password setup email will arrive shortly.",
};
const resetLifetime = 60 * 60 * 1000;

export async function POST(request) {
  if (!hasSameOrigin(request)) {
    return jsonResponse({ error: "This request is not allowed." }, 403);
  }

  const body = await readJsonBody(request);

  if (!body.ok) {
    return jsonResponse({ error: body.message }, body.status);
  }

  const parsed = forgotPasswordSchema.safeParse(body.data);

  if (!parsed.success) {
    return jsonResponse(
      { error: parsed.error.issues[0]?.message || "Enter a valid email address." },
      400,
    );
  }

  const email = normalizeEmail(parsed.data.email);
  const rateLimitResponse = await getRateLimitResponse({
    headers: request.headers,
    action: "forgotPassword",
    identifier: email,
  });

  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true },
  });

  if (user) {
    const token = createOpaqueToken();

    await prisma.passwordResetToken.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        tokenHash: hashOpaqueToken(token),
        expiresAt: new Date(Date.now() + resetLifetime),
      },
      update: {
        tokenHash: hashOpaqueToken(token),
        expiresAt: new Date(Date.now() + resetLifetime),
        createdAt: new Date(),
      },
    });

    try {
      await sendPasswordResetEmail({
        email: user.email,
        url: createEmailActionUrl("/reset-password", token),
      });
    } catch (error) {
      console.error("Password reset email delivery failed.", {
        errorName: error instanceof Error ? error.name : "UnknownError",
      });
    }
  }

  return jsonResponse(genericResponse, 202);
}
