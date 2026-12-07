import { normalizeEmail } from "../lib/invitations.mjs";
import { createOrganizationSlug } from "../lib/organizations.mjs";
import { createPrismaClient } from "../lib/prisma-client.mjs";

const email = normalizeEmail(process.argv[2] || "");
const name = (process.argv[3] || "").trim();
let prisma;

async function seedDevelopmentWorkspace() {
  if (process.env.NODE_ENV === "production" || process.env.ALLOW_DEMO_SEED !== "true") {
    throw new Error("Seeding requires ALLOW_DEMO_SEED=true outside production.");
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Usage: npm run db:seed -- verified-user@example.com \"Organization name\"");
  }

  if (name.length < 2 || name.length > 120) {
    throw new Error("Organization name must contain 2 to 120 characters.");
  }

  await prisma.$transaction(async (transaction) => {
    const user = await transaction.user.findUnique({
      where: { email },
      select: { id: true, emailVerified: true },
    });

    if (!user?.emailVerified) {
      throw new Error("The seed owner must already have a verified account.");
    }

    const existingMembership = await transaction.membership.findFirst({
      where: { userId: user.id },
      select: { organizationId: true },
    });

    if (existingMembership) {
      throw new Error("The seed owner already belongs to a workspace; refusing to duplicate it.");
    }

    const organization = await transaction.organization.create({
      data: {
        name,
        slug: createOrganizationSlug(name),
        ownerId: user.id,
      },
      select: { id: true, slug: true },
    });

    await transaction.membership.create({
      data: {
        organizationId: organization.id,
        userId: user.id,
        role: "OWNER",
      },
    });

    await transaction.auditLog.create({
      data: {
        organizationId: organization.id,
        actorUserId: user.id,
        action: "organization.seeded",
        entityType: "organization",
        entityId: organization.id,
        metadata: { slug: organization.slug },
      },
    });
  });
}

try {
  prisma = createPrismaClient();
  await seedDevelopmentWorkspace();
  console.log("The development workspace was created.");
} catch (error) {
  console.error(error instanceof Error ? error.message : "Development seed failed.");
  process.exitCode = 1;
} finally {
  await prisma?.$disconnect();
}
