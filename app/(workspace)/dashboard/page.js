import { Suspense } from "react";
import { redirect, notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { LoadingSurface } from "@/components/shared/LoadingSurface";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Card } from "@/components/ui/Card";
import { WorkspacePicker } from "@/components/workspace/WorkspacePicker";
import { authOptions } from "@/lib/auth";
import { canAccessOrganization, isRiderRole } from "@/lib/permissions.mjs";
import { prisma } from "@/lib/prisma";
import { isPlatformAdminRole } from "@/lib/super-admin-policy.mjs";
import { getOrganizationMembership, getUserMemberships } from "@/lib/workspace";

export const metadata = {
  title: "Overview",
};

export default function DashboardPage({ searchParams }) {
  return (
    <Suspense
      fallback={
        <LoadingSurface
          initialMessage="Preparing your dashboard..."
          label="Loading workspace"
          variant="panel"
        />
      }
    >
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  );
}

async function DashboardContent({ searchParams }) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const query = await searchParams;
  const organizationId =
    typeof query?.organizationId === "string" &&
    query.organizationId.length <= 30
      ? query.organizationId
      : undefined;

  if (isPlatformAdminRole(session.user.platformRole) && !organizationId) {
    redirect("/super-admin");
  }

  const [memberships, settings] = await Promise.all([
    getUserMemberships(session.user.id),
    prisma.platformSetting.findUnique({
      where: { id: "default" },
      select: { maintenanceMode: true, supportEmail: true },
    }),
  ]);

  if (settings?.maintenanceMode && !isPlatformAdminRole(session.user.platformRole)) {
    return (
      <Container as="main" variant="workspace">
        <Card as="section" className="workspace-panel notice-panel">
          <h1>Scheduled maintenance in progress</h1>
          <p>
            CargoNex workspaces are temporarily paused for platform maintenance.
            {settings.supportEmail ? ` Contact ${settings.supportEmail} for urgent inquiries.` : ""}
          </p>
        </Card>
      </Container>
    );
  }

  if (memberships.length === 0) {
    redirect("/onboarding");
  }

  if (!organizationId && memberships.length === 1) {
    redirect(`/dashboard?organizationId=${encodeURIComponent(memberships[0].organizationId)}`);
  }

  if (!organizationId) {
    return (
      <WorkspacePicker
        basePath="/dashboard"
        description="Select the organization you want to open."
        memberships={memberships}
      />
    );
  }

  const membership = await getOrganizationMembership(session.user.id, organizationId);

  if (!membership) {
    notFound();
  }

  if (isRiderRole(membership.role)) {
    redirect(`/rider/dashboard?organizationId=${encodeURIComponent(organizationId)}`);
  }

  if (membership.organization.status !== "ACTIVE") {
    const statusLabels = {
      PENDING: "Pending platform approval",
      SUSPENDED: "Workspace suspended",
      DEACTIVATED: "Workspace deactivated",
    };

    return (
      <Container as="main" variant="workspace">
        <Card as="section" className="workspace-panel notice-panel">
          <h1>{statusLabels[membership.organization.status] || "Workspace unavailable"}</h1>
          <p>
            {membership.organization.name} is currently{" "}
            {membership.organization.status.toLowerCase()}.
            {membership.organization.statusReason
              ? ` Reason: ${membership.organization.statusReason}`
              : " Contact platform support for assistance."}
          </p>
        </Card>
      </Container>
    );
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
    <Container as="main" variant="workspace">
      <SectionHeading
        description="Your workspace is ready. Manage access for the people who keep things moving."
        title={membership.organization.name}
        variant="page"
      />
      <Card as="section" className="setup-panel" aria-labelledby="setup-title">
        <div>
          <h2 id="setup-title">Bring your team into the workspace</h2>
          <p>
            Invite teammates and assign the access level that matches their
            responsibilities.
          </p>
        </div>
        <div className="admin-inline-actions">
          {canAccessOrganization(membership, organizationId, "dispatch:read") ? (
            <Button href={`/dispatch?organizationId=${encodeURIComponent(organizationId)}`}>
              Open dispatch console
            </Button>
          ) : null}
          <Button
            href={`/team?organizationId=${encodeURIComponent(organizationId)}`}
            variant="secondary"
          >
            Manage team
          </Button>
        </div>
      </Card>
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
    </Container>
  );
}
