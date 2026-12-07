import assert from "node:assert/strict";
import test from "node:test";
import { createPrismaClient } from "../lib/prisma-client.mjs";

test("Prisma client requires an explicit database URL", () => {
  const previousUrl = process.env.DATABASE_URL;
  delete process.env.DATABASE_URL;

  try {
    assert.throws(
      () => createPrismaClient(),
      /DATABASE_URL must be configured before using the database/,
    );
  } finally {
    if (previousUrl === undefined) {
      delete process.env.DATABASE_URL;
    } else {
      process.env.DATABASE_URL = previousUrl;
    }
  }
});

test("Prisma client can be initialized with the PostgreSQL adapter", async () => {
  const previousUrl = process.env.DATABASE_URL;
  process.env.DATABASE_URL =
    "postgresql://validation:validation@127.0.0.1:5432/validation";

  try {
    const client = createPrismaClient();
    await client.$disconnect();
  } finally {
    if (previousUrl === undefined) {
      delete process.env.DATABASE_URL;
    } else {
      process.env.DATABASE_URL = previousUrl;
    }
  }
});
