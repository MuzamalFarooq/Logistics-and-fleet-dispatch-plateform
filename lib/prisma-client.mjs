import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

export function createPrismaClient(options = {}) {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL must be configured before using the database.");
  }

  return new PrismaClient({
    ...options,
    adapter: new PrismaPg({ connectionString }),
  });
}
