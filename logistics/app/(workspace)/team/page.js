import Link from "next/link";
import { Suspense } from "react";
import { redirect, notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { TeamInvitationForm } from "@/components/team-invitation-form";
import { authOptions } from "@/lib/auth";
import { canAccessOrganization } from "@/lib/permissions.mjs";
import { prisma } from "@/lib/prisma";
import { getOrganizationMembership, getUserMemberships } from "@/lib/workspace";

export const metadata = {
  title: "Team",
};

export default function TeamPage({ searchParams }) {
  return (
    <Suspense fallback={<div className="surface-panel loading-surface" aria-label="Loading team" />}>
      <TeamContent searchParams={searchParams} />
    </Suspense>
  );
}

async function TeamContent({ searchParams }) {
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
    redirect(`/team?organizationId=${encodeURIComponent(memberships[0].organizationId)}`);
  }

  if (!organizationId) {
    return (
      <main className="workspace-main">
        <div className="page-heading">
          <div>
            <h1>Choose a workspace</h1>
            <p>Select the organization whose team you want to manage.</p>
          </div>
        </div>
        <div className="workspace-picker">
          {memberships.map((membership) => (
            <Link
              className="workspace-choice"
              href={`/team?organizationId=${encodeURIComponent(membership.organizationId)}`}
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

  if (!canAccessOrganization(membership, organizationId, "members:read")) {
    return (
      <main className="workspace-main">
        <section className="surface-panel workspace-panel notice-panel">
          <h1>Team access is not available</h1>
          <p>Your workspace role does not allow access to the member directory.</p>
          <Link className="button button-secondary" href="/dashboard">
            Return to overview
          </Link>
        </section>
      </main>
    );
  }

  const now = new Date();
  const [members, invitations] = await Promise.all([
    prisma.membership.findMany({
      where: { organizationId },
      select: {
        userId: true,
        role: true,
        joinedAt: true,
        user: { select: { name: true, email: true } },
      },
      orderBy: [{ role: "asc" }, { joinedAt: "asc" }],
    }),
    prisma.invitation.findMany({
      where: {
        organizationId,
        status: "SENT",
        expiresAt: { gt: now },
      },
      select: { id: true, email: true, role: true, expiresAt: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  const mayInvite = canAccessOrganization(
    membership,
    organizationId,
    "members:invite",
  );

  return (
    <main className="workspace-main">
      <div className="page-heading">
        <div>
          <h1>Team</h1>
          <p>Manage members and invitations for {membership.organization.name}.</p>
        </div>
      </div>
      {mayInvite ? (
        <section className="surface-panel workspace-panel" aria-labelledby="invite-title">
          <h2 id="invite-title">Invite a teammate</h2>
          <p className="field-hint">
            They’ll receive a secure link and join with the role you select.
          </p>
          <div className="team-invite-form">
            <TeamInvitationForm organizationId={organizationId} />
          </div>
        </section>
      ) : null}
      <section className="surface-panel workspace-panel" aria-labelledby="members-title">
        <h2 id="members-title">Members</h2>
        {members.length === 0 ? (
          <p className="empty-state">No members are in this workspace yet.</p>
        ) : (
          <div className="table-scroll">
            <table className="members-table">
              <thead>
                <tr>
                  <th scope="col">Member</th>
                  <th scope="col">Role</th>
                  <th scope="col">Joined</th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr key={member.userId}>
                    <td>
                      <span className="member-name">
                        {member.user.name || member.user.email}
                      </span>
                      {member.user.name ? (
                        <span className="member-email">{member.user.email}</span>
                      ) : null}
                    </td>
                    <td>
                      <span className="role-tag">{member.role.toLowerCase()}</span>
                    </td>
                    <td>
                      {new Intl.DateTimeFormat("en", {
                        dateStyle: "medium",
                      }).format(member.joinedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section className="surface-panel workspace-panel" aria-labelledby="invitations-title">
        <h2 id="invitations-title">Pending invitations</h2>
        {invitations.length === 0 ? (
          <p className="empty-state">
            No active invitations. Invitations expire seven days after they are sent.
          </p>
        ) : (
          <div className="table-scroll">
            <table className="members-table">
              <thead>
                <tr>
                  <th scope="col">Email</th>
                  <th scope="col">Role</th>
                  <th scope="col">Expires</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {invitations.map((invitation) => (
                  <tr key={invitation.id}>
                    <td>{invitation.email}</td>
                    <td>
                      <span className="role-tag">{invitation.role.toLowerCase()}</span>
                    </td>
                    <td>
                      {new Intl.DateTimeFormat("en", {
                        dateStyle: "medium",
                      }).format(invitation.expiresAt)}
                    </td>
                    <td>
                      <span className="status-tag" data-status="sent">
                        Sent
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
