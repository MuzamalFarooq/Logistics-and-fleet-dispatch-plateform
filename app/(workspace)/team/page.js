import { Suspense } from "react";
import { redirect, notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { LoadingSurface } from "@/components/shared/LoadingSurface";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { TeamInvitationForm } from "@/components/team-invitation-form";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { WorkspacePicker } from "@/components/workspace/WorkspacePicker";
import { authOptions } from "@/lib/auth";
import { canAccessOrganization } from "@/lib/permissions.mjs";
import { prisma } from "@/lib/prisma";
import { isPlatformAdminRole } from "@/lib/super-admin-policy.mjs";
import { getOrganizationMembership, getUserMemberships } from "@/lib/workspace";

export const metadata = {
  title: "Team",
};

export default function TeamPage({ searchParams }) {
  return (
    <Suspense
      fallback={
        <LoadingSurface
          initialMessage="Synchronizing operational data..."
          label="Loading team"
          variant="panel"
        />
      }
    >
      <TeamContent searchParams={searchParams} />
    </Suspense>
  );
}

async function TeamContent({ searchParams }) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const [memberships, settings] = await Promise.all([
    getUserMemberships(session.user.id),
    prisma.platformSetting.findUnique({
      where: { id: "default" },
      select: { maintenanceMode: true },
    }),
  ]);

  if (settings?.maintenanceMode && !isPlatformAdminRole(session.user.platformRole)) {
    return (
      <Container as="main" variant="workspace">
        <Card as="section" className="workspace-panel notice-panel">
          <h1>Scheduled maintenance in progress</h1>
          <p>Team management is temporarily paused during platform maintenance.</p>
        </Card>
      </Container>
    );
  }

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
      <WorkspacePicker
        basePath="/team"
        description="Select the organization whose team you want to manage."
        memberships={memberships}
      />
    );
  }

  const membership = await getOrganizationMembership(session.user.id, organizationId);

  if (!membership) {
    notFound();
  }

  if (membership.organization.status !== "ACTIVE") {
    return (
      <Container as="main" variant="workspace">
        <Card as="section" className="workspace-panel notice-panel">
          <h1>Workspace unavailable</h1>
          <p>
            {membership.organization.name} is currently{" "}
            {membership.organization.status.toLowerCase()}. Team changes are disabled.
          </p>
        </Card>
      </Container>
    );
  }

  if (!canAccessOrganization(membership, organizationId, "members:read")) {
    return (
      <Container as="main" variant="workspace">
        <Card as="section" className="workspace-panel notice-panel">
          <h1>Team access is not available</h1>
          <p>Your workspace role does not allow access to the member directory.</p>
          <Button href="/dashboard" variant="secondary">
            Return to overview
          </Button>
        </Card>
      </Container>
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
    <Container as="main" variant="workspace">
      <SectionHeading
        description={`Manage members and invitations for ${membership.organization.name}.`}
        title="Team"
        variant="page"
      />
      {mayInvite ? (
        <Card
          as="section"
          className="workspace-panel"
          title="Invite a teammate"
          titleId="invite-title"
        >
          <p className="field-hint">
            They’ll receive a secure link and join with the role you select.
          </p>
          <div className="team-invite-form">
            <TeamInvitationForm organizationId={organizationId} />
          </div>
        </Card>
      ) : null}
      <Card
        as="section"
        className="workspace-panel"
        title="Members"
        titleId="members-title"
      >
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
                      <Badge variant="role">{member.role.toLowerCase()}</Badge>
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
      </Card>
      <Card
        as="section"
        className="workspace-panel"
        title="Pending invitations"
        titleId="invitations-title"
      >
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
                      <Badge variant="role">{invitation.role.toLowerCase()}</Badge>
                    </td>
                    <td>
                      {new Intl.DateTimeFormat("en", {
                        dateStyle: "medium",
                      }).format(invitation.expiresAt)}
                    </td>
                    <td>
                      <Badge status="sent" variant="status">
                        Sent
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </Container>
  );
}
