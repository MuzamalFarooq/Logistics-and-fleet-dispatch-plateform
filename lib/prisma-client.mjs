import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

export function createPrismaClient(options = {}) {
  const { connectionString: explicitConnectionString, ...prismaOptions } = options;
  const connectionString = explicitConnectionString ?? process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL must be configured before using the database.");
  }

  return new PrismaClient({
    ...prismaOptions,
    adapter: new PrismaPg({ connectionString }),
  });
}
