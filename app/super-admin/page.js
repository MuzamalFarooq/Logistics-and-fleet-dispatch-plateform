import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/shared/Button";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AdminPageSkeleton } from "@/components/super-admin/AdminSkeleton";
import { SuperAdminGuard } from "@/components/super-admin/SuperAdminGuard";
import { getPlatformMetrics } from "@/lib/super-admin-data";

export const metadata = {
  title: "Overview",
};

const RANGE_OPTIONS = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "all", label: "All time" },
];

export default function SuperAdminOverviewPage({ searchParams }) {
  return (
    <Suspense fallback={<AdminPageSkeleton label="Loading platform overview" />}>
      <SuperAdminGuard callbackPath="/super-admin">
        <OverviewContent searchParams={searchParams} />
      </SuperAdminGuard>
    </Suspense>
  );
}

async function OverviewContent({ searchParams }) {
  const query = await searchParams;
  const range = typeof query?.range === "string" ? query.range : "30d";
  const metrics = await getPlatformMetrics({ range });
  const maxPlanCount = Math.max(
    1,
    ...metrics.subscriptions.byPlan.map((item) => item.count),
  );

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <SectionHeading
          description="Database-backed platform totals, organization lifecycle status, and recent administrative activity."
          title="Platform overview"
          variant="page"
        />

        <form className="admin-range-form" method="get">
          <label className="admin-range-label" htmlFor="overview-range">
            Date range
          </label>
          <select
            className="admin-select"
            defaultValue={metrics.range}
            id="overview-range"
            name="range"
          >
            {RANGE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <Button className="admin-button--compact" type="submit" variant="secondary">
            Apply
          </Button>
        </form>
      </div>

      <section aria-label="Organization metrics">
        <dl className="admin-metric-grid">
          <div className="admin-metric-card">
            <dt>Total organizations</dt>
            <dd>{metrics.organizations.total}</dd>
            <span className="admin-metric-note">
              {metrics.organizations.newInRange} registered in selected range
            </span>
          </div>
          <div className="admin-metric-card">
            <dt>Active organizations</dt>
            <dd>{metrics.organizations.active}</dd>
            <span className="admin-metric-note">Approved and operational</span>
          </div>
          <div className="admin-metric-card">
            <dt>Pending approval</dt>
            <dd>{metrics.organizations.pending}</dd>
            <span className="admin-metric-note">Awaiting platform review</span>
          </div>
          <div className="admin-metric-card">
            <dt>Suspended / deactivated</dt>
            <dd>
              {metrics.organizations.suspended + metrics.organizations.deactivated}
            </dd>
            <span className="admin-metric-note">
              {metrics.organizations.suspended} suspended,{" "}
              {metrics.organizations.deactivated} deactivated
            </span>
          </div>
        </dl>
      </section>

      <section aria-label="User and subscription metrics">
        <dl className="admin-metric-grid">
          <div className="admin-metric-card">
            <dt>Registered users</dt>
            <dd>{metrics.users.total}</dd>
            <span className="admin-metric-note">
              {metrics.users.verified} email verified ({metrics.users.newInRange} in range)
            </span>
          </div>
          <div className="admin-metric-card">
            <dt>Active users (30d)</dt>
            <dd>{metrics.users.active30d}</dd>
            <span className="admin-metric-note">Signed in within the last 30 days</span>
          </div>
          <div className="admin-metric-card">
            <dt>Active subscriptions</dt>
            <dd>{metrics.subscriptions.active}</dd>
            <span className="admin-metric-note">
              Across {metrics.subscriptions.byPlan.length} plans
            </span>
          </div>
          <div className="admin-metric-card">
            <dt>Operational &amp; billing records</dt>
            <dd>Not active</dd>
            <span className="admin-metric-note">
              Fleet, shipment, and payment tables are planned for a future phase
            </span>
          </div>
        </dl>
      </section>

      <div className="admin-two-col">
        <section className="surface-panel workspace-panel">
          <div className="admin-panel-head">
            <h2>Subscription distribution by plan</h2>
            <Link className="auth-inline-link" href="/super-admin/plans">
              Manage plans
            </Link>
          </div>
          {metrics.subscriptions.byPlan.length === 0 ? (
            <p className="empty-state">
              No active organization subscriptions exist yet.
            </p>
          ) : (
            <ul className="admin-bar-list">
              {metrics.subscriptions.byPlan.map((entry) => (
                <li key={entry.planId} className="admin-bar-item">
                  <div className="admin-bar-item__meta">
                    <span>{entry.planName}</span>
                    <strong>{entry.count}</strong>
                  </div>
                  <div className="admin-bar-track" aria-hidden="true">
                    <div
                      className="admin-bar-fill"
                      style={{
                        width: `${Math.max(8, Math.round((entry.count / maxPlanCount) * 100))}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="surface-panel workspace-panel">
          <div className="admin-panel-head">
            <h2>Recent platform activity</h2>
            <Link className="auth-inline-link" href="/super-admin/audit-logs">
              View audit logs
            </Link>
          </div>
          {metrics.recentAuditLogs.length === 0 ? (
            <p className="empty-state">No audit events recorded yet.</p>
          ) : (
            <ul className="admin-activity-list">
              {metrics.recentAuditLogs.map((log) => (
                <li key={log.id} className="admin-activity-item">
                  <div>
                    <span className="member-name">{log.action}</span>
                    <span className="member-email">
                      {log.actorUser?.email || "System"}
                      {log.organization ? ` on ${log.organization.name}` : ""}
                    </span>
                  </div>
                  <time dateTime={log.createdAt.toISOString()}>
                    {new Intl.DateTimeFormat("en", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(log.createdAt)}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
