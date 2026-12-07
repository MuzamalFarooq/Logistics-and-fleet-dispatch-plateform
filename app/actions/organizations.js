"use server";

import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { createOrganizationSlug } from "@/lib/organizations.mjs";
import { organizationNameSchema } from "@/lib/validation";

export async function createOrganizationAction(_previousState, formData) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return { error: "Your session expired. Sign in again to continue." };
  }

  const parsedName = organizationNameSchema.safeParse(formData.get("name"));

  if (!parsedName.success) {
    return { error: parsedName.error.issues[0].message };
  }

  const name = parsedName.data;
  const slug = createOrganizationSlug(name);

  const organization = await prisma.$transaction(async (transaction) => {
    const createdOrganization = await transaction.organization.create({
      data: {
        name,
        slug,
        ownerId: session.user.id,
      },
      select: { id: true, slug: true },
    });

    await transaction.membership.create({
      data: {
        organizationId: createdOrganization.id,
        userId: session.user.id,
        role: "OWNER",
      },
    });

    await transaction.auditLog.create({
      data: {
        organizationId: createdOrganization.id,
        actorUserId: session.user.id,
        action: "organization.created",
        entityType: "organization",
        entityId: createdOrganization.id,
        metadata: { slug: createdOrganization.slug },
      },
    });

    return createdOrganization;
  });

  return { organizationId: organization.id };
}
