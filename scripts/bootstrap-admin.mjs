import { normalizeEmail } from "../lib/invitations.mjs";
import { createPrismaClient } from "../lib/prisma-client.mjs";

const email = normalizeEmail(process.argv[2] || "");
let prisma;

async function bootstrapPlatformAdmin() {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Usage: npm run admin:bootstrap -- verified-user@example.com");
  }

  await prisma.$transaction(
    async (transaction) => {
      await transaction.$executeRaw`SELECT pg_advisory_xact_lock(73142061)`;

      const existingAdmin = await transaction.user.findFirst({
        where: { platformRole: "PLATFORM_ADMIN" },
        select: { id: true },
      });

      if (existingAdmin) {
        throw new Error("Platform administrator bootstrap has already been used.");
      }

      const user = await transaction.user.findUnique({
        where: { email },
        select: { id: true, emailVerified: true, platformRole: true },
      });

      if (!user?.emailVerified) {
        throw new Error("Sign in with this verified email address before bootstrapping.");
      }

      if (user.platformRole !== "USER") {
        throw new Error("This account does not have the default platform role.");
      }

      const updated = await transaction.user.updateMany({
        where: { id: user.id, platformRole: "USER" },
        data: { platformRole: "PLATFORM_ADMIN" },
      });

      if (updated.count !== 1) {
        throw new Error("The account role changed before bootstrap completed.");
      }

      await transaction.auditLog.create({
        data: {
          actorUserId: user.id,
          action: "platform_admin.bootstrapped",
          entityType: "user",
          entityId: user.id,
        },
      });
    },
    { isolationLevel: "Serializable" },
  );
}

try {
  prisma = createPrismaClient();
  await bootstrapPlatformAdmin();
  console.log("The platform administrator was bootstrapped.");
} catch (error) {
  console.error(
    error instanceof Error ? error.message : "Platform administrator bootstrap failed.",
  );
  process.exitCode = 1;
} finally {
  await prisma?.$disconnect();
}
