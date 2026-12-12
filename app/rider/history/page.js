import { Suspense } from "react";
import { RiderGuard } from "@/components/rider/RiderGuard";
import { Button } from "@/components/shared/Button";
import { AdminPageSkeleton } from "@/components/super-admin/AdminSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { listRiderDeliveries } from "@/lib/rider-data";
import { formatShipmentStatus } from "@/lib/shipment-workflow.mjs";

export const metadata = {
  title: "Delivery History | CargoNex Rider",
};

async function RiderHistoryContent({ searchParams }) {
  const params = await searchParams;
  const organizationId =
    typeof params?.organizationId === "string" ? params.organizationId : null;
  const dateFrom = typeof params?.dateFrom === "string" ? params.dateFrom : "";
  const dateTo = typeof params?.dateTo === "string" ? params.dateTo : "";
  const page = Number(params?.page || "1");

  return (
    <RiderGuard callbackPath="/rider/history" organizationId={organizationId}>
      {async (context) => {
        const result = await listRiderDeliveries({
          organizationId: context.organization.id,
          riderProfileId: context.riderProfile.id,
          mode: "history",
          sort: "recent",
          dateFrom,
          dateTo,
          page,
          pageSize: 15,
        });

        function buildPageHref(targetPage) {
          const qs = new URLSearchParams();
          qs.set("organizationId", context.organization.id);
          if (dateFrom) qs.set("dateFrom", dateFrom);
          if (dateTo) qs.set("dateTo", dateTo);
          if (targetPage > 1) qs.set("page", String(targetPage));
          return `/rider/history?${qs.toString()}`;
        }

        return (
          <div className="rider-page">
            <header className="rider-page-head">
              <div>
                <h1>Delivery History</h1>
                <p>
                  Completed, failed, returned, and cancelled shipments in{" "}
                  {context.organization.name}.
                </p>
              </div>
            </header>

            <Card as="section" title="Date Filter">
              <form action="/rider/history" className="rider-filter-form" method="GET">
                <input name="organizationId" type="hidden" value={context.organization.id} />

                <div className="field">
                  <label htmlFor="history-from">From date</label>
                  <input defaultValue={dateFrom} id="history-from" name="dateFrom" type="date" />
                </div>

                <div className="field">
                  <label htmlFor="history-to">To date</label>
                  <input defaultValue={dateTo} id="history-to" name="dateTo" type="date" />
                </div>

                <Button type="submit" variant="primary">
                  Filter history
                </Button>
                <Button
                  href={`/rider/history?organizationId=${encodeURIComponent(context.organization.id)}`}
                  variant="quiet"
                >
                  Reset
                </Button>
              </form>
            </Card>

            {result.items.length === 0 ? (
              <Card as="section">
                <p className="admin-subtext">
                  No completed or closed deliveries matched your filter range.
                </p>
              </Card>
            ) : (
              <Card as="section" title={`Closed Deliveries (${result.totalCount})`}>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Shipment</th>
                        <th>Route</th>
                        <th>Outcome</th>
                        <th>Recipient / Reason</th>
                        <th>Evidence</th>
                        <th>Completed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.items.map((shipment) => (
                        <tr key={shipment.id}>
                          <td>
                            <Button
                              href={`/rider/deliveries/${shipment.id}?organizationId=${encodeURIComponent(context.organization.id)}`}
                              variant="quiet"
                            >
                              {shipment.referenceNumber}
                            </Button>
                            <div className="admin-subtext">{shipment.customerName}</div>
                          </td>
                          <td>
                            <div>{shipment.pickupAddress}</div>
                            <div className="admin-subtext">→ {shipment.deliveryAddress}</div>
                          </td>
                          <td>
                            <Badge status={shipment.status} variant="status">
                              {formatShipmentStatus(shipment.status)}
                            </Badge>
                          </td>
                          <td>
                            {shipment.recipientName ? (
                              <div>Signed: {shipment.recipientName}</div>
                            ) : null}
                            {shipment.failureReason ? (
                              <div className="admin-subtext">{shipment.failureReason}</div>
                            ) : (
                              !shipment.recipientName && <span className="admin-subtext">—</span>
                            )}
                          </td>
                          <td>{shipment.evidence.length} files</td>
                          <td>
                            {new Date(shipment.deliveredAt || shipment.updatedAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {result.totalPages > 1 ? (
              <nav aria-label="History pagination" className="rider-pagination">
                {result.page > 1 ? (
                  <Button href={buildPageHref(result.page - 1)} variant="secondary">
                    Previous
                  </Button>
                ) : null}
                <span>
                  Page {result.page} of {result.totalPages}
                </span>
                {result.page < result.totalPages ? (
                  <Button href={buildPageHref(result.page + 1)} variant="secondary">
                    Next
                  </Button>
                ) : null}
              </nav>
            ) : null}
          </div>
        );
      }}
    </RiderGuard>
  );
}

export default function RiderHistoryPage({ searchParams }) {
  return (
    <Suspense fallback={<AdminPageSkeleton label="Loading delivery history" />}>
      <RiderHistoryContent searchParams={searchParams} />
    </Suspense>
  );
}
