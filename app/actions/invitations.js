"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sendOrganizationInvitation } from "@/lib/email";
import { canAccessOrganization, isRiderRole } from "@/lib/permissions.mjs";
import {
  createInvitationToken,
  hashInvitationToken,
  isValidInvitationToken,
  normalizeEmail,
} from "@/lib/invitations.mjs";
import { prisma } from "@/lib/prisma";
import { invitationInputSchema } from "@/lib/validation";
import { getOrganizationMembership } from "@/lib/workspace";

const invitationLifetime = 7 * 24 * 60 * 60 * 1000;

export async function createInvitationAction(_previousState, formData) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return { error: "Your session expired. Sign in again to continue." };
  }

  const parsed = invitationInputSchema.safeParse({
    organizationId: formData.get("organizationId"),
    email: formData.get("email"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { organizationId, role } = parsed.data;
  const email = normalizeEmail(parsed.data.email);
  const [membership, settings] = await Promise.all([
    getOrganizationMembership(session.user.id, organizationId),
    prisma.platformSetting.findUnique({
      where: { id: "default" },
      select: { maintenanceMode: true, defaultMaxMembersPerOrg: true },
    }),
  ]);

  if (settings?.maintenanceMode) {
    return { error: "Platform maintenance is active. Invitations are temporarily paused." };
  }

  if (
    !membership ||
    !canAccessOrganization(membership, organizationId, "members:invite")
  ) {
    return { error: "You do not have permission to invite members to this workspace." };
  }

  if (membership.organization.status !== "ACTIVE") {
    return {
      error: `This workspace is ${membership.organization.status.toLowerCase()} and cannot send invitations.`,
    };
  }

  const now = new Date();
  const [memberCount, pendingInviteCount, activeSubscription] = await Promise.all([
    prisma.membership.count({ where: { organizationId } }),
    prisma.invitation.count({
      where: { organizationId, status: "SENT", expiresAt: { gt: now } },
    }),
    prisma.subscription.findFirst({
      where: { organizationId, status: { in: ["ACTIVE", "TRIALING"] } },
      orderBy: { createdAt: "desc" },
      select: { plan: { select: { maxUsers: true } } },
    }),
  ]);

  const maxMembers =
    activeSubscription?.plan?.maxUsers ?? settings?.defaultMaxMembersPerOrg ?? 25;

  if (maxMembers > 0 && memberCount + pendingInviteCount >= maxMembers) {
    return {
      error: `Workspace member limit (${maxMembers}) reached. Upgrade your plan or revoke pending invitations.`,
    };
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (
    existingUser &&
    (await prisma.membership.findUnique({
      where: {
        organizationId_userId: {
          organizationId,
          userId: existingUser.id,
        },
      },
      select: { userId: true },
    }))
  ) {
    return { error: "That person is already a workspace member." };
  }

  const activeInvitation = await prisma.invitation.findFirst({
    where: {
      organizationId,
      email,
      status: "SENT",
      expiresAt: { gt: now },
    },
    select: { id: true },
  });

  if (activeInvitation) {
    return { error: "An active invitation already exists for that email address." };
  }

  const token = createInvitationToken();
  const invitation = await prisma.invitation.create({
    data: {
      organizationId,
      email,
      role,
      tokenHash: hashInvitationToken(token),
      invitedById: session.user.id,
      expiresAt: new Date(now.getTime() + invitationLifetime),
    },
    select: { id: true },
  });

  try {
    const applicationUrl = process.env.NEXTAUTH_URL;

    if (!applicationUrl) {
      throw new Error("Application URL is not configured.");
    }

    const origin = new URL(applicationUrl);

    if (
      origin.protocol !== "https:" &&
      !(origin.protocol === "http:" && origin.hostname === "localhost")
    ) {
      throw new Error("Application URL must use HTTPS.");
    }

    await sendOrganizationInvitation({
      email,
      organizationName: membership.organization.name,
      role,
      url: new URL(`/invite/${token}`, origin.origin).toString(),
    });
  } catch (error) {
    console.error("Invitation email delivery failed.", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });

    await prisma.invitation.updateMany({
      where: { id: invitation.id, status: "PENDING" },
      data: { status: "FAILED" },
    });

    return { error: "The invitation could not be emailed. Check email configuration and try again." };
  }

  let sent;

  try {
    sent = await prisma.$transaction(async (transaction) => {
      const result = await transaction.invitation.updateMany({
        where: { id: invitation.id, status: "PENDING" },
        data: { status: "SENT", sentAt: new Date() },
      });

      if (result.count !== 1) {
        return false;
      }

      await transaction.auditLog.create({
        data: {
          organizationId,
          actorUserId: session.user.id,
          action: "member.invitation_sent",
          entityType: "invitation",
          entityId: invitation.id,
          metadata: { role },
        },
      });

      return true;
    });
  } catch (error) {
    console.error("Invitation finalization failed after email delivery.", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });

    let invitationInvalidated = false;

    try {
      const invalidated = await prisma.invitation.updateMany({
        where: { id: invitation.id, status: "PENDING" },
        data: { status: "FAILED" },
      });

      invitationInvalidated = invalidated.count === 1;

      if (!invitationInvalidated) {
        console.error("The delivered invitation could not be invalidated.");
      }
    } catch (cleanupError) {
      console.error("Failed to invalidate a delivered invitation.", {
        errorName:
          cleanupError instanceof Error ? cleanupError.name : "UnknownError",
      });
    }

    return invitationInvalidated
      ? {
          error:
            "The email was sent, but its invitation was invalidated. You can safely send a new invitation.",
        }
      : {
          error:
            "The email may have been sent, but its invitation status could not be confirmed. Contact support before retrying.",
        };
  }

  return sent
    ? { success: "Invitation sent.", successAt: new Date().toISOString() }
    : { error: "The invitation is no longer available. Please try again." };
}

export async function acceptInvitationAction(_previousState, formData) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id || !session.user.email) {
    return { error: "Sign in with the email address that received this invitation." };
  }

  const token = formData.get("token");

  if (!isValidInvitationToken(token)) {
    return { error: "This invitation link is invalid or has expired." };
  }

  const invitation = await prisma.invitation.findUnique({
    where: { tokenHash: hashInvitationToken(token) },
    select: {
      id: true,
      organizationId: true,
      email: true,
      role: true,
      status: true,
      expiresAt: true,
      organization: { select: { status: true } },
    },
  });

  if (
    !invitation ||
    invitation.status !== "SENT" ||
    invitation.expiresAt <= new Date()
  ) {
    return { error: "This invitation link is invalid or has expired." };
  }

  if (invitation.organization?.status !== "ACTIVE") {
    return { error: "This workspace is not currently active." };
  }

  if (normalizeEmail(session.user.email) !== invitation.email) {
    return { error: `Sign in with ${invitation.email} to accept this invitation.` };
  }

  const acceptedAt = new Date();
  const accepted = await prisma.$transaction(async (transaction) => {
    const updated = await transaction.invitation.updateMany({
      where: {
        id: invitation.id,
        status: "SENT",
        expiresAt: { gt: acceptedAt },
      },
      data: {
        status: "ACCEPTED",
        acceptedAt,
        acceptedById: session.user.id,
      },
    });

    if (updated.count !== 1) {
      return false;
    }

    await transaction.membership.createMany({
      data: [
        {
          organizationId: invitation.organizationId,
          userId: session.user.id,
          role: invitation.role,
        },
      ],
      skipDuplicates: true,
    });

    if (isRiderRole(invitation.role)) {
      await transaction.riderProfile.upsert({
        where: {
          organizationId_userId: {
            organizationId: invitation.organizationId,
            userId: session.user.id,
          },
        },
        create: {
          organizationId: invitation.organizationId,
          userId: session.user.id,
          status: "ACTIVE",
        },
        update: {},
      });
    }

    await transaction.auditLog.create({
      data: {
        organizationId: invitation.organizationId,
        actorUserId: session.user.id,
        action: "member.invitation_accepted",
        entityType: "invitation",
        entityId: invitation.id,
        metadata: { role: invitation.role },
      },
    });

    return true;
  });

  return accepted
    ? { organizationId: invitation.organizationId }
    : { error: "This invitation has already been used or has expired." };
}
