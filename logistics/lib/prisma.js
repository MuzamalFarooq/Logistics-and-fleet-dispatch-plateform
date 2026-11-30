import "server-only";
import { createPrismaClient } from "@/lib/prisma-client.mjs";

const globalForPrisma = globalThis;
const prismaOptions = {
  log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
};

export const prisma =
  globalForPrisma.prisma ?? createPrismaClient(prismaOptions);

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
