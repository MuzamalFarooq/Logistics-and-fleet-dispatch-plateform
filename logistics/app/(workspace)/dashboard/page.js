import Link from "next/link";
import { Suspense } from "react";
import { redirect, notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getOrganizationMembership, getUserMemberships } from "@/lib/workspace";

export const metadata = {
  title: "Overview",
};

export default function DashboardPage({ searchParams }) {
  return (
    <Suspense fallback={<div className="surface-panel loading-surface" aria-label="Loading workspace" />}>
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  );
}

async function DashboardContent({ searchParams }) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const memberships = await getUserMemberships(session.user.id);

  if (memberships.length === 0) {
    redirect("/onboarding");
  }

  const query = await searchParams;
  const organizationId =
    typeof query?.organizationId === "string" &&
    query.organizationId.length <= 30
      ? query.organizationId
      : undefined;

  if (!organizationId && memberships.length === 1) {
    redirect(`/dashboard?organizationId=${encodeURIComponent(memberships[0].organizationId)}`);
  }

  if (!organizationId) {
    return (
      <main className="workspace-main">
        <div className="page-heading">
          <div>
            <h1>Choose a workspace</h1>
            <p>Select the organization you want to open.</p>
          </div>
        </div>
        <div className="workspace-picker">
          {memberships.map((membership) => (
            <Link
              className="workspace-choice"
              href={`/dashboard?organizationId=${encodeURIComponent(membership.organizationId)}`}
              key={membership.organizationId}
            >
              <span>
                <strong>{membership.organization.name}</strong>
                <small>Your role: {membership.role.toLowerCase()}</small>
              </span>
              <span aria-hidden="true">Open</span>
            </Link>
          ))}
        </div>
      </main>
    );
  }

  const membership = await getOrganizationMembership(session.user.id, organizationId);

  if (!membership) {
    notFound();
  }

  const [memberCount, pendingInvitationCount] = await Promise.all([
    prisma.membership.count({ where: { organizationId } }),
    prisma.invitation.count({
      where: {
        organizationId,
        status: "SENT",
        expiresAt: { gt: new Date() },
      },
    }),
  ]);

  return (
    <main className="workspace-main">
      <div className="page-heading">
        <div>
          <h1>{membership.organization.name}</h1>
          <p>Your workspace is ready. Manage access for the people who keep things moving.</p>
        </div>
      </div>
      <section className="surface-panel setup-panel" aria-labelledby="setup-title">
        <div>
          <h2 id="setup-title">Bring your team into the workspace</h2>
          <p>
            Invite teammates and assign the access level that matches their
            responsibilities.
          </p>
        </div>
        <Link
          className="button"
          href={`/team?organizationId=${encodeURIComponent(organizationId)}`}
        >
          Manage team
        </Link>
      </section>
      <dl className="workspace-facts">
        <div>
          <dt>Your role</dt>
          <dd>{membership.role.toLowerCase()}</dd>
        </div>
        <div>
          <dt>Members</dt>
          <dd>{memberCount}</dd>
        </div>
        <div>
          <dt>Pending invitations</dt>
          <dd>{pendingInvitationCount}</dd>
        </div>
      </dl>
    </main>
  );
}
