import bcrypt from "bcryptjs";
import {
  createEmailActionUrl,
  getRateLimitResponse,
  hasSameOrigin,
  jsonResponse,
  readJsonBody,
} from "@/lib/auth-api";
import { sendEmailVerificationEmail } from "@/lib/email";
import { createOpaqueToken, hashOpaqueToken } from "@/lib/tokens.mjs";
import { registrationSchema } from "@/lib/auth-validation.mjs";
import { normalizeEmail } from "@/lib/invitations.mjs";
import { prisma } from "@/lib/prisma";

const genericResponse = {
  message: "If you can register with this address, a verification email will arrive shortly.",
};
const verificationLifetime = 24 * 60 * 60 * 1000;

function isUniqueConstraintError(error) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

export async function POST(request) {
  if (!hasSameOrigin(request)) {
    return jsonResponse({ error: "This request is not allowed." }, 403);
  }

  const body = await readJsonBody(request);

  if (!body.ok) {
    return jsonResponse({ error: body.message }, body.status);
  }

  const parsed = registrationSchema.safeParse(body.data);

  if (!parsed.success) {
    return jsonResponse(
      { error: parsed.error.issues[0]?.message || "Check the information entered." },
      400,
    );
  }

  const { name, password } = parsed.data;
  const email = normalizeEmail(parsed.data.email);
  const rateLimitResponse = await getRateLimitResponse({
    headers: request.headers,
    action: "signup",
    identifier: email,
  });

  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true, emailVerified: true },
  });

  if (existingUser?.emailVerified) {
    return jsonResponse(genericResponse, 202);
  }

  const token = createOpaqueToken();
  const tokenHash = hashOpaqueToken(token);
  const expiresAt = new Date(Date.now() + verificationLifetime);

  if (existingUser) {
    await prisma.emailVerificationToken.upsert({
      where: { userId: existingUser.id },
      create: { userId: existingUser.id, tokenHash, expiresAt },
      update: { tokenHash, expiresAt, createdAt: new Date() },
    });
  } else {
    const passwordHash = await bcrypt.hash(password, 12);

    try {
      await prisma.$transaction(async (transaction) => {
        const user = await transaction.user.create({
          data: { name, email, passwordHash },
          select: { id: true },
        });

        await transaction.emailVerificationToken.create({
          data: { userId: user.id, tokenHash, expiresAt },
        });
      });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        return jsonResponse(genericResponse, 202);
      }

      throw error;
    }
  }

  try {
    await sendEmailVerificationEmail({
      email,
      url: createEmailActionUrl("/verify-email", token),
    });
  } catch (error) {
    console.error("Email verification delivery failed.", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
  }

  return jsonResponse(genericResponse, 202);
}
