import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/shared/Button";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AdminPageSkeleton } from "@/components/super-admin/AdminSkeleton";
import { OrganizationActionsClient } from "@/components/super-admin/OrganizationActionsClient";
import { SuperAdminGuard } from "@/components/super-admin/SuperAdminGuard";
import { listOrganizations } from "@/lib/super-admin-data";
import { ORGANIZATION_STATUSES } from "@/lib/super-admin-policy.mjs";

export const metadata = {
  title: "Organizations",
};

export default function SuperAdminOrganizationsPage({ searchParams }) {
  return (
    <Suspense fallback={<AdminPageSkeleton label="Loading organizations" />}>
      <SuperAdminGuard callbackPath="/super-admin/organizations">
        <OrganizationsContent searchParams={searchParams} />
      </SuperAdminGuard>
    </Suspense>
  );
}

async function OrganizationsContent({ searchParams }) {
  const query = await searchParams;
  const search = typeof query?.search === "string" ? query.search : "";
  const status = typeof query?.status === "string" ? query.status : "ALL";
  const dateFrom = typeof query?.dateFrom === "string" ? query.dateFrom : "";
  const dateTo = typeof query?.dateTo === "string" ? query.dateTo : "";
  const page = Number(query?.page || "1") || 1;

  const data = await listOrganizations({
    search,
    status,
    dateFrom,
    dateTo,
    page,
  });

  function buildPageHref(nextPage) {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status && status !== "ALL") params.set("status", status);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);
    params.set("page", String(nextPage));
    return `/super-admin/organizations?${params.toString()}`;
  }

  return (
    <div className="admin-page">
      <SectionHeading
        description="Search registered organizations, review pending workspaces, and enforce organization status changes with audited reasons."
        title="Organizations"
        variant="page"
      />

      <section className="surface-panel workspace-panel">
        <form className="admin-filter-bar" method="get">
          <div className="field">
            <label htmlFor="org-search">Search name, owner email, or ID</label>
            <input
              defaultValue={search}
              id="org-search"
              name="search"
              placeholder="Search organizations…"
              type="search"
            />
          </div>

          <div className="field">
            <label htmlFor="org-status">Status</label>
            <select defaultValue={status} id="org-status" name="status">
              <option value="ALL">All statuses</option>
              {ORGANIZATION_STATUSES.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption.toLowerCase()}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="org-from">Registered from</label>
            <input
              defaultValue={dateFrom}
              id="org-from"
              name="dateFrom"
              type="date"
            />
          </div>

          <div className="field">
            <label htmlFor="org-to">Registered to</label>
            <input defaultValue={dateTo} id="org-to" name="dateTo" type="date" />
          </div>

          <div className="admin-filter-actions">
            <Button className="admin-button--compact" type="submit">
              Filter
            </Button>
            <Button
              className="admin-button--compact"
              href="/super-admin/organizations"
              variant="secondary"
            >
              Reset
            </Button>
          </div>
        </form>
      </section>

      <section className="surface-panel workspace-panel">
        <div className="admin-panel-head">
          <h2>Registered workspaces ({data.totalCount})</h2>
          <span className="admin-meta-text">
            Page {data.page} of {data.totalPages}
          </span>
        </div>

        {data.items.length === 0 ? (
          <p className="empty-state">
            No organizations match the current search or status filters.
          </p>
        ) : (
          <div className="table-scroll">
            <table className="members-table">
              <thead>
                <tr>
                  <th scope="col">Organization</th>
                  <th scope="col">Owner</th>
                  <th scope="col">Members</th>
                  <th scope="col">Plan</th>
                  <th scope="col">Status</th>
                  <th scope="col">Registered</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((org) => {
                  const latestSub = org.subscriptions[0];
                  return (
                    <tr key={org.id}>
                      <td>
                        <Link
                          className="admin-table-link"
                          href={`/super-admin/organizations/${org.id}`}
                        >
                          {org.name}
                        </Link>
                        <span className="member-email">{org.id}</span>
                      </td>
                      <td>
                        <span className="member-name">
                          {org.owner?.name || org.owner?.email}
                        </span>
                        <span className="member-email">{org.owner?.email}</span>
                      </td>
                      <td>{org._count.memberships}</td>
                      <td>
                        {latestSub ? (
                          <span>
                            {latestSub.planNameSnapshot} (
                            {latestSub.status.toLowerCase()})
                          </span>
                        ) : (
                          <span className="admin-meta-text">Unassigned</span>
                        )}
                      </td>
                      <td>
                        <span
                          className="status-tag"
                          data-status={org.status.toLowerCase()}
                        >
                          {org.status.toLowerCase()}
                        </span>
                      </td>
                      <td>
                        {new Intl.DateTimeFormat("en", {
                          dateStyle: "medium",
                        }).format(org.createdAt)}
                      </td>
                      <td>
                        <div className="admin-inline-actions">
                          <Button
                            className="admin-button--compact"
                            href={`/super-admin/organizations/${org.id}`}
                            variant="secondary"
                          >
                            Details
                          </Button>
                          <OrganizationActionsClient compact organization={org} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
