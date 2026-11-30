import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { InvitationAcceptanceForm } from "@/components/invitation-acceptance-form";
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
    <Suspense fallback={<div className="surface-panel loading-surface" aria-label="Loading invitation" />}>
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
    <main className="auth-page">
      <section className="auth-copy" aria-labelledby="invite-title">
        <Link className="brand" href="/dashboard">
          <span className="brand-mark" aria-hidden="true">
            F
          </span>
          <span>Fleet operations</span>
        </Link>
        <h1 id="invite-title">Join {invitation.organization.name}.</h1>
        <p>
          You’ve been invited as a {invitation.role.toLowerCase()}. Sign in with
          the invited email address to continue.
        </p>
      </section>
      <section className="surface-panel auth-panel" aria-labelledby="invite-panel-title">
        <h2 id="invite-panel-title">Workspace invitation</h2>
        <p>
          Invitation for <strong>{invitation.email}</strong>
        </p>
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
          <Link
            className="button button-wide"
            href={`/login?callbackUrl=${encodeURIComponent(invitePath)}`}
          >
            Sign in to accept
          </Link>
        )}
        <p className="auth-footnote">
          This invitation expires{" "}
          {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
            invitation.expiresAt,
          )}
          .
        </p>
      </section>
    </main>
  );
}
