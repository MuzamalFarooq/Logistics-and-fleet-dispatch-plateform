import { Suspense } from "react";
import { Button } from "@/components/shared/Button";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AdminPageSkeleton } from "@/components/super-admin/AdminSkeleton";
import { AuditLogDetailClient } from "@/components/super-admin/AuditLogDetailClient";
import { SuperAdminGuard } from "@/components/super-admin/SuperAdminGuard";
import { listAuditLogs } from "@/lib/super-admin-data";

export const metadata = {
  title: "Audit Logs",
};

export default function SuperAdminAuditLogsPage({ searchParams }) {
  return (
    <Suspense fallback={<AdminPageSkeleton label="Loading platform audit logs" />}>
      <SuperAdminGuard callbackPath="/super-admin/audit-logs">
        <AuditLogsContent searchParams={searchParams} />
      </SuperAdminGuard>
    </Suspense>
  );
}

async function AuditLogsContent({ searchParams }) {
  const query = await searchParams;
  const search = typeof query?.search === "string" ? query.search : "";
  const action = typeof query?.action === "string" ? query.action : "";
  const entityType = typeof query?.entityType === "string" ? query.entityType : "";
  const dateFrom = typeof query?.dateFrom === "string" ? query.dateFrom : "";
  const dateTo = typeof query?.dateTo === "string" ? query.dateTo : "";
  const page = Number(query?.page || "1") || 1;

  const data = await listAuditLogs({
    search,
    action,
    entityType,
    dateFrom,
    dateTo,
    page,
  });

  function buildPageHref(nextPage) {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (action) params.set("action", action);
    if (entityType) params.set("entityType", entityType);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);
    params.set("page", String(nextPage));
    return `/super-admin/audit-logs?${params.toString()}`;
  }

  return (
    <div className="admin-page">
      <SectionHeading
        description="Immutable server-generated record of platform governance, organization lifecycle changes, subscription updates, and authentication events."
        title="Platform audit logs"
        variant="page"
      />

      <section className="surface-panel workspace-panel">
        <form className="admin-filter-bar" method="get">
          <div className="field">
            <label htmlFor="audit-search">Search action, actor, org, or reason</label>
            <input
              defaultValue={search}
              id="audit-search"
              name="search"
              placeholder="Search audit events…"
              type="search"
            />
          </div>

          <div className="field">
            <label htmlFor="audit-action">Action</label>
            <select defaultValue={action} id="audit-action" name="action">
              <option value="">All actions</option>
              {data.filterOptions.actions.map((actionItem) => (
                <option key={actionItem} value={actionItem}>
                  {actionItem}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="audit-entity">Entity type</label>
            <select defaultValue={entityType} id="audit-entity" name="entityType">
              <option value="">All entities</option>
              {data.filterOptions.entityTypes.map((entityItem) => (
                <option key={entityItem} value={entityItem}>
                  {entityItem}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="audit-from">From</label>
            <input defaultValue={dateFrom} id="audit-from" name="dateFrom" type="date" />
          </div>

          <div className="field">
            <label htmlFor="audit-to">To</label>
            <input defaultValue={dateTo} id="audit-to" name="dateTo" type="date" />
          </div>

          <div className="admin-filter-actions">
            <Button className="admin-button--compact" type="submit">
              Filter
            </Button>
            <Button
              className="admin-button--compact"
              href="/super-admin/audit-logs"
              variant="secondary"
            >
              Reset
            </Button>
          </div>
        </form>
      </section>

      <section className="surface-panel workspace-panel">
        <div className="admin-panel-head">
          <h2>Recorded events ({data.totalCount})</h2>
          <span className="admin-meta-text">
            Page {data.page} of {data.totalPages}
          </span>
        </div>

        {data.items.length === 0 ? (
          <p className="empty-state">
            No audit events match the selected filters.
          </p>
        ) : (
          <div className="table-scroll">
            <table className="members-table">
              <thead>
                <tr>
                  <th scope="col">Action</th>
                  <th scope="col">Actor</th>
                  <th scope="col">Target</th>
                  <th scope="col">Organization</th>
                  <th scope="col">Reason</th>
                  <th scope="col">Timestamp</th>
                  <th scope="col">Details</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((entry) => (
                  <tr key={entry.id}>
                    <td>
                      <span className="member-name">{entry.action}</span>
                    </td>
                    <td>
                      <span className="member-name">
                        {entry.actorUser?.email || "System"}
                      </span>
                    </td>
                    <td>
                      <span>{entry.entityType}</span>
                      {entry.entityId ? (
                        <span className="member-email">{entry.entityId}</span>
                      ) : null}
                    </td>
                    <td>{entry.organization?.name || "Platform"}</td>
                    <td>{entry.reason || "—"}</td>
                    <td>
                      {new Intl.DateTimeFormat("en", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(entry.createdAt)}
                    </td>
                    <td>
                      <AuditLogDetailClient
                        entry={{
                          ...entry,
                          createdAt: entry.createdAt.toISOString(),
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data.totalPages > 1 ? (
          <div className="admin-pagination">
            {data.page > 1 ? (
              <Button
                className="admin-button--compact"
                href={buildPageHref(data.page - 1)}
                variant="secondary"
              >
                Previous
              </Button>
            ) : null}
            {data.page < data.totalPages ? (
              <Button
                className="admin-button--compact"
                href={buildPageHref(data.page + 1)}
                variant="secondary"
              >
                Next
              </Button>
            ) : null}
          </div>
        ) : null}
      </section>
    </div>
  );
}
