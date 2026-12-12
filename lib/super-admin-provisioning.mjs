import bcrypt from "bcryptjs";
import { z } from "zod";
import { passwordSchema } from "./auth-validation.mjs";
import { normalizeEmail } from "./invitations.mjs";
import { PLATFORM_ADMIN_ROLE } from "./super-admin-policy.mjs";

const DEFAULT_SUPER_ADMIN_NAME = "CargoNex Platform Administrator";

const superAdminEnvSchema = z.object({
  email: z
    .string()
    .trim()
    .email("SUPER_ADMIN_EMAIL must be a valid email address.")
    .max(320, "SUPER_ADMIN_EMAIL must be 320 characters or fewer.")
    .transform((value) => normalizeEmail(value)),
  password: passwordSchema,
  name: z
    .string()
    .trim()
    .min(2, "SUPER_ADMIN_NAME must contain at least 2 characters.")
    .max(120, "SUPER_ADMIN_NAME must be 120 characters or fewer."),
});

export function validateSuperAdminCredentials(env = process.env) {
  const rawEmail = typeof env?.SUPER_ADMIN_EMAIL === "string" ? env.SUPER_ADMIN_EMAIL : "";
  const rawPassword =
    typeof env?.SUPER_ADMIN_PASSWORD === "string" ? env.SUPER_ADMIN_PASSWORD : "";
  const rawName =
    typeof env?.SUPER_ADMIN_NAME === "string" && env.SUPER_ADMIN_NAME.trim().length > 0
      ? env.SUPER_ADMIN_NAME
      : DEFAULT_SUPER_ADMIN_NAME;

  if (!rawEmail.trim() || !rawPassword) {
    throw new Error(
      "SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD must be configured before provisioning.",
    );
  }

  const parsed = superAdminEnvSchema.safeParse({
    email: rawEmail,
    password: rawPassword,
    name: rawName,
  });

  if (!parsed.success) {
    throw new Error(
      parsed.error.issues[0]?.message ||
        "Super Admin environment credentials failed validation.",
    );
  }

  return parsed.data;
}

export async function provisionSuperAdmin({
  prisma,
  env = process.env,
  confirmPromote = false,
  hashPassword = (password) => bcrypt.hash(password, 12),
}) {
  if (!prisma) {
    throw new Error("A Prisma client instance is required.");
  }

  const { email, password, name } = validateSuperAdminCredentials(env);
  const now = new Date();

  const runTransaction = async (transaction) => {
    if (typeof transaction.$executeRaw === "function") {
      await transaction.$executeRaw`SELECT pg_advisory_xact_lock(73142062)`;
    } else if (typeof transaction.$queryRaw === "function") {
      await transaction.$queryRaw`SELECT pg_advisory_xact_lock(73142062)::text`;
    }

    const existingUser = await transaction.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        platformRole: true,
        emailVerified: true,
      },
    });

    if (existingUser && existingUser.platformRole === PLATFORM_ADMIN_ROLE) {
      if (!existingUser.emailVerified) {
        await transaction.user.update({
          where: { id: existingUser.id },
          data: { emailVerified: now },
        });
      }

      const verifiedUser = await transaction.user.findUnique({
        where: { id: existingUser.id },
        select: { id: true, email: true, name: true, platformRole: true },
      });

      if (!verifiedUser || verifiedUser.platformRole !== PLATFORM_ADMIN_ROLE) {
        throw new Error("Super Admin role verification failed after lookup.");
      }

      return { action: "preserved", user: verifiedUser };
    }

    if (existingUser && existingUser.platformRole !== PLATFORM_ADMIN_ROLE) {
      if (!confirmPromote) {
        throw new Error(
          "An existing non-admin user matches SUPER_ADMIN_EMAIL. Refusing silent privilege escalation; re-run with --confirm-promote to explicitly elevate this account.",
        );
      }

      const passwordHash = await hashPassword(password);
      const promotedUser = await transaction.user.update({
        where: { id: existingUser.id },
        data: {
          name,
          passwordHash,
          emailVerified: existingUser.emailVerified ?? now,
          platformRole: PLATFORM_ADMIN_ROLE,
          authVersion: { increment: 1 },
        },
        select: { id: true, email: true, name: true, platformRole: true },
      });

      if (promotedUser.platformRole !== PLATFORM_ADMIN_ROLE) {
        throw new Error("Super Admin role verification failed after elevation.");
      }

      await transaction.auditLog.create({
        data: {
          actorUserId: promotedUser.id,
          action: "platform_admin.provisioned_elevated",
          entityType: "user",
          entityId: promotedUser.id,
          reason: "Explicit CLI promotion via admin:provision --confirm-promote",
          metadata: {
            previousPlatformRole: existingUser.platformRole,
            newPlatformRole: PLATFORM_ADMIN_ROLE,
          },
        },
      });

      return { action: "elevated", user: promotedUser };
    }

    const passwordHash = await hashPassword(password);
    const createdUser = await transaction.user.create({
      data: {
        name,
        email,
        passwordHash,
        emailVerified: now,
        platformRole: PLATFORM_ADMIN_ROLE,
      },
      select: { id: true, email: true, name: true, platformRole: true },
    });

    if (createdUser.platformRole !== PLATFORM_ADMIN_ROLE) {
      throw new Error("Super Admin role verification failed after creation.");
    }

    await transaction.auditLog.create({
      data: {
        actorUserId: createdUser.id,
        action: "platform_admin.provisioned",
        entityType: "user",
        entityId: createdUser.id,
        reason: "Provisioned via admin:provision script",
        metadata: {
          platformRole: PLATFORM_ADMIN_ROLE,
        },
      },
    });

    return { action: "created", user: createdUser };
  };

  return prisma.$transaction(runTransaction, {
    isolationLevel: "Serializable",
    maxWait: 15000,
    timeout: 30000,
  });
}
