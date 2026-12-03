import "server-only";
import { createPrismaClient } from "@/lib/prisma-client.mjs";

const globalForPrisma = globalThis;
const prismaOptions = {
  log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
};

function getPrismaClient() {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createPrismaClient(prismaOptions);
  }

  return globalForPrisma.prisma;
}

export const prisma = new Proxy(
  {},
  {
    get(_target, property) {
      const client = getPrismaClient();
      const value = Reflect.get(client, property, client);
      return typeof value === "function" ? value.bind(client) : value;
    },
  },
);
