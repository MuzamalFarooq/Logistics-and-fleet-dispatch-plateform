import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { InvitationAcceptanceForm } from "@/components/invitation-acceptance-form";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button } from "@/components/shared/Button";
import { LoadingSurface } from "@/components/shared/LoadingSurface";
import { SwitchAccountButton } from "@/components/switch-account-button";
import { authOptions } from "@/lib/auth";
import {
  hashInvitationToken,
  isValidInvitationToken,
  normalizeEmail,
} from "@/lib/invitations.mjs";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "Workspace invitation",
  robots: { index: false, follow: false },
};

export default function InvitationPage({ params }) {
  return (
    <Suspense
      fallback={
        <LoadingSurface
          initialMessage="Preparing logistics workspace..."
          label="Loading invitation"
          variant="fullscreen"
        />
      }
    >
      <InvitationContent params={params} />
    </Suspense>
  );
}

async function InvitationContent({ params }) {
  const { token } = await params;

  if (!isValidInvitationToken(token)) {
    notFound();
  }

  const invitation = await prisma.invitation.findUnique({
    where: { tokenHash: hashInvitationToken(token) },
    select: {
      organizationId: true,
      email: true,
      role: true,
      status: true,
      expiresAt: true,
      organization: { select: { name: true } },
    },
  });

  if (
    !invitation ||
    invitation.status !== "SENT" ||
    invitation.expiresAt <= new Date()
  ) {
    notFound();
  }

  const session = await getServerSession(authOptions);
  const invitePath = `/invite/${token}`;

  return (
    <AuthLayout
      brandHref="/dashboard"
      description={`You’ve been invited as a ${invitation.role.toLowerCase()}. Sign in with the invited email address to continue.`}
      footnote={
        <>
          This invitation expires{" "}
          {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
            invitation.expiresAt,
          )}
          .
        </>
      }
      panelDescription={
        <>
          Invitation for <strong>{invitation.email}</strong>
        </>
      }
      panelTitle="Workspace invitation"
      panelTitleId="invite-panel-title"
      title={`Join ${invitation.organization.name}.`}
      titleId="invite-title"
    >
      {session?.user?.id &&
      normalizeEmail(session.user.email || "") === invitation.email ? (
        <InvitationAcceptanceForm token={token} />
      ) : session?.user?.id ? (
        <div className="form-stack">
          <p className="empty-state">
            You’re signed in with a different email address.
          </p>
          <SwitchAccountButton callbackUrl={invitePath} />
        </div>
      ) : (
        <Button
          href={`/login?callbackUrl=${encodeURIComponent(invitePath)}`}
          wide
        >
          Sign in to accept
        </Button>
      )}
    </AuthLayout>
  );
}
