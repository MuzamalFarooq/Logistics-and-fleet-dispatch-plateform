import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Button } from "@/components/shared/Button";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AdminPageSkeleton } from "@/components/super-admin/AdminSkeleton";
import { OrganizationActionsClient } from "@/components/super-admin/OrganizationActionsClient";
import { SuperAdminGuard } from "@/components/super-admin/SuperAdminGuard";
import {
  getOrganizationDetail,
  listSubscriptionPlans,
} from "@/lib/super-admin-data";
import { formatMoneyCents } from "@/lib/super-admin-policy.mjs";

export const metadata = {
  title: "Organization details",
};

export default function SuperAdminOrganizationDetailPage({ params }) {
  return (
    <Suspense fallback={<AdminPageSkeleton label="Loading organization details" />}>
      <OrganizationDetailGate params={params} />
    </Suspense>
  );
}

async function OrganizationDetailGate({ params }) {
  const { organizationId } = await params;

  return (
    <SuperAdminGuard callbackPath={`/super-admin/organizations/${organizationId}`}>
      <OrganizationDetailContent organizationId={organizationId} />
    </SuperAdminGuard>
  );
}

async function OrganizationDetailContent({ organizationId }) {
  const [organization, planData] = await Promise.all([
    getOrganizationDetail(organizationId),
    listSubscriptionPlans(),
  ]);

  if (!organization) {
    notFound();
  }

  const activePlans = planData.plans.filter((plan) => plan.isActive);

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <SectionHeading
          description={`Organization ID: ${organization.id} (slug: ${organization.slug})`}
          title={organization.name}
          variant="page"
        />
        <Button
          className="admin-button--compact"
          href="/super-admin/organizations"
          variant="secondary"
        >
          Back to organizations
        </Button>
      </div>

      <dl className="workspace-facts">
        <div>
          <dt>Status</dt>
          <dd>
            <span
              className="status-tag"
              data-status={organization.status.toLowerCase()}
            >
              {organization.status.toLowerCase()}
            </span>
          </dd>
        </div>
        <div>
          <dt>Owner</dt>
          <dd>{organization.owner?.email}</dd>
        </div>
        <div>
          <dt>Members &amp; invitations</dt>
          <dd>
            {organization._count.memberships} members,{" "}
            {organization._count.invitations} invitations
          </dd>
        </div>
      </dl>

      {organization.statusReason ? (
        <section className="surface-panel workspace-panel">
          <h2>Latest status reason</h2>
          <p>{organization.statusReason}</p>
          {organization.statusUpdatedBy ? (
            <p className="field-hint">
              Updated by {organization.statusUpdatedBy.email}
              {organization.statusUpdatedAt
                ? ` on ${new Intl.DateTimeFormat("en", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(organization.statusUpdatedAt)}`
                : ""}
            </p>
          ) : null}
        </section>
      ) : null}

      <section className="surface-panel workspace-panel">
        <h2>Lifecycle &amp; subscription controls</h2>
        <OrganizationActionsClient organization={organization} plans={activePlans} />
      </section>

      <section className="surface-panel workspace-panel">
        <h2>Subscription history ({organization.subscriptions.length})</h2>
        {organization.subscriptions.length === 0 ? (
          <p className="empty-state">No subscription records on this organization.</p>
        ) : (
          <div className="table-scroll">
            <table className="members-table">
              <thead>
                <tr>
                  <th scope="col">Plan snapshot</th>
                  <th scope="col">Price snapshot</th>
                  <th scope="col">Status</th>
                  <th scope="col">Started</th>
                  <th scope="col">Canceled</th>
                </tr>
              </thead>
              <tbody>
                {organization.subscriptions.map((sub) => (
                  <tr key={sub.id}>
                    <td>{sub.planNameSnapshot}</td>
                    <td>
                      {formatMoneyCents(sub.priceCentsSnapshot, sub.currencySnapshot)}{" "}
                      / {sub.billingIntervalSnapshot.toLowerCase()}
                    </td>
                    <td>
                      <span
                        className="status-tag"
                        data-status={sub.status.toLowerCase()}
                      >
                        {sub.status.toLowerCase()}
                      </span>
                    </td>
                    <td>
                      {new Intl.DateTimeFormat("en", {
                        dateStyle: "medium",
                      }).format(sub.startedAt)}
                    </td>
                    <td>
                      {sub.canceledAt
                        ? new Intl.DateTimeFormat("en", {
                            dateStyle: "medium",
                          }).format(sub.canceledAt)
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="surface-panel workspace-panel">
        <h2>Recent organization audit trail ({organization.auditLogs.length})</h2>
        {organization.auditLogs.length === 0 ? (
          <p className="empty-state">No audit logs recorded for this organization.</p>
        ) : (
          <div className="table-scroll">
            <table className="members-table">
              <thead>
                <tr>
                  <th scope="col">Action</th>
                  <th scope="col">Actor</th>
                  <th scope="col">Reason</th>
                  <th scope="col">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {organization.auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td>{log.action}</td>
                    <td>{log.actorUser?.email || "System"}</td>
                    <td>{log.reason || "—"}</td>
                    <td>
                      {new Intl.DateTimeFormat("en", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(log.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
