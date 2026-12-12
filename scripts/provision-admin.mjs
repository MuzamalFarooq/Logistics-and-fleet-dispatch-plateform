import { createPrismaClient } from "../lib/prisma-client.mjs";
import { provisionSuperAdmin } from "../lib/super-admin-provisioning.mjs";

function loadOptionalEnvFile(path) {
  if (typeof process.loadEnvFile !== "function") {
    return;
  }

  try {
    process.loadEnvFile(path);
  } catch (error) {
    if (error?.code !== "ENOENT") {
      throw error;
    }
  }
}

loadOptionalEnvFile(".env.local");
loadOptionalEnvFile(".env");

const confirmPromote = process.argv.includes("--confirm-promote");
let prisma;

try {
  prisma = createPrismaClient({
    connectionString: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL,
  });
  const result = await provisionSuperAdmin({
    prisma,
    env: process.env,
    confirmPromote,
  });

  const statusMessages = {
    created: "Super Admin account provisioned successfully.",
    preserved: "Existing Super Admin account verified and preserved.",
    elevated: "Existing account explicitly elevated to Super Admin.",
  };

  console.log(statusMessages[result.action] || "Super Admin provisioning completed.");
  console.log(`Account ID: ${result.user.id}`);
  console.log(`Role: ${result.user.platformRole}`);
} catch (error) {
  console.error(
    error instanceof Error ? error.message : "Super Admin provisioning failed.",
  );
  process.exitCode = 1;
} finally {
  await prisma?.$disconnect();
}
