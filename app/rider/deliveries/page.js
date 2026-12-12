import Link from "next/link";
import { Suspense } from "react";
import { RiderGuard } from "@/components/rider/RiderGuard";
import { Button } from "@/components/shared/Button";
import { AdminPageSkeleton } from "@/components/super-admin/AdminSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { listRiderDeliveries } from "@/lib/rider-data";
import { formatShipmentStatus } from "@/lib/shipment-workflow.mjs";

export const metadata = {
  title: "Assigned Deliveries | CargoNex Rider",
};

const DELIVERY_FILTERS = [
  { key: "ALL", label: "All" },
  { key: "ASSIGNED", label: "Assigned" },
  { key: "ACCEPTED", label: "Accepted" },
  { key: "AT_PICKUP", label: "At pickup" },
  { key: "PICKED_UP", label: "Picked up" },
  { key: "IN_TRANSIT", label: "In transit" },
  { key: "ARRIVING", label: "Arriving" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "FAILED", label: "Failed" },
  { key: "CANCELLED", label: "Cancelled" },
];

function formatDateTime(val) {
  if (!val) return "Not scheduled";
  return new Date(val).toLocaleString();
}

async function RiderDeliveriesContent({ searchParams }) {
  const params = await searchParams;
  const organizationId =
    typeof params?.organizationId === "string" ? params.organizationId : null;
  const search = typeof params?.search === "string" ? params.search : "";
  const statusFilter = typeof params?.status === "string" ? params.status : "ALL";
  const sort = typeof params?.sort === "string" ? params.sort : "priority";
  const page = Number(params?.page || "1");

  return (
    <RiderGuard callbackPath="/rider/deliveries" organizationId={organizationId}>
      {async (context) => {
        const result = await listRiderDeliveries({
          organizationId: context.organization.id,
          riderProfileId: context.riderProfile.id,
          search,
          statusFilter,
          sort,
          page,
          pageSize: 12,
        });

        const orgParam = encodeURIComponent(context.organization.id);

        function buildFilterHref(nextStatus, nextPage = 1) {
          const qs = new URLSearchParams();
          qs.set("organizationId", context.organization.id);
          if (nextStatus && nextStatus !== "ALL") qs.set("status", nextStatus);
          if (search) qs.set("search", search);
          if (sort) qs.set("sort", sort);
          if (nextPage > 1) qs.set("page", String(nextPage));
          return `/rider/deliveries?${qs.toString()}`;
        }

        return (
          <div className="rider-page">
            <header className="rider-page-head">
              <div>
                <h1>Assigned Deliveries</h1>
                <p>
                  {result.totalCount} total shipment{result.totalCount === 1 ? "" : "s"} assigned in{" "}
                  {context.organization.name}.
                </p>
              </div>
            </header>

            <Card as="section" title="Search & Filter">
              <form action="/rider/deliveries" className="rider-filter-form" method="GET">
                <input name="organizationId" type="hidden" value={context.organization.id} />
                <input name="status" type="hidden" value={statusFilter} />

                <div className="field">
                  <label htmlFor="deliveries-search">Search shipments</label>
                  <input
                    defaultValue={search}
                    id="deliveries-search"
                    name="search"
                    placeholder="Order reference, customer, or address..."
                    type="search"
                  />
                </div>

                <div className="field">
                  <label htmlFor="deliveries-sort">Sort by</label>
                  <select defaultValue={sort} id="deliveries-sort" name="sort">
                    <option value="priority">Priority & deadline</option>
                    <option value="pickup">Expected pickup time</option>
                    <option value="delivery">Expected delivery time</option>
                    <option value="recent">Recently updated</option>
                  </select>
                </div>

                <Button type="submit" variant="primary">
                  Apply
                </Button>
              </form>

              <nav aria-label="Status filters" className="rider-filter-pills">
                {DELIVERY_FILTERS.map((f) => (
                  <Link
                    key={f.key}
                    className="rider-filter-pill"
                    data-active={statusFilter === f.key ? "true" : "false"}
                    href={buildFilterHref(f.key, 1)}
                  >
                    {f.label}
                  </Link>
                ))}
              </nav>
            </Card>

            {result.items.length === 0 ? (
              <Card as="section">
                <p className="admin-subtext">
                  No assigned shipments match the selected filter criteria.
                </p>
              </Card>
            ) : (
              <div className="rider-shipment-list">
                {result.items.map((shipment) => (
                  <Card key={shipment.id} as="article" className="rider-shipment-card">
                    <div className="rider-shipment-card__head">
                      <div>
                        <span className="admin-subtext">
                          ID: {shipment.id} • Ref: {shipment.referenceNumber}
                        </span>
                        <h2>{shipment.customerName}</h2>
                      </div>
                      <div className="rider-badge-line">
                        <Badge variant="role">{shipment.priority}</Badge>
                        <Badge status={shipment.status} variant="status">
                          {formatShipmentStatus(shipment.status)}
                        </Badge>
                      </div>
                    </div>

                    <dl className="rider-shipment-grid">
                      <div>
                        <dt>Pickup address</dt>
                        <dd>{shipment.pickupAddress}</dd>
                        <dd className="admin-subtext">
                          Contact: {shipment.pickupContactName || "Pickup desk"}{" "}
                          {shipment.pickupContactPhone ? `(${shipment.pickupContactPhone})` : ""}
                        </dd>
                      </div>
                      <div>
                        <dt>Delivery address</dt>
                        <dd>{shipment.deliveryAddress}</dd>
                        <dd className="admin-subtext">
                          Recipient: {shipment.deliveryContactName || shipment.customerName}{" "}
                          {shipment.deliveryContactPhone || shipment.customerPhone
                            ? `(${shipment.deliveryContactPhone || shipment.customerPhone})`
                            : ""}
                        </dd>
                      </div>
                      <div>
                        <dt>Package & Vehicle</dt>
                        <dd>
                          {shipment.packageQuantity} pcs —{" "}
                          {shipment.packageDescription || "Standard freight"}
                        </dd>
                        <dd className="admin-subtext">
                          Vehicle:{" "}
                          {shipment.assignedVehicle
                            ? `${shipment.assignedVehicle.registrationNumber} (${shipment.assignedVehicle.vehicleType})`
                            : "Rider default"}
                        </dd>
                      </div>
                      <div>
                        <dt>Schedule</dt>
                        <dd>Pickup: {formatDateTime(shipment.expectedPickupAt)}</dd>
                        <dd className="admin-subtext">
                          Delivery: {formatDateTime(shipment.expectedDeliveryAt)}
                        </dd>
                      </div>
                    </dl>

                    {shipment.specialInstructions ? (
                      <p className="rider-instructions">
                        <strong>Instructions:</strong> {shipment.specialInstructions}
                      </p>
                    ) : null}

                    <div className="rider-card-actions">
                      <Button
                        href={`/rider/deliveries/${shipment.id}?organizationId=${orgParam}`}
                        variant="primary"
                      >
                        Open delivery workflow
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {result.totalPages > 1 ? (
              <nav aria-label="Deliveries pagination" className="rider-pagination">
                {result.page > 1 ? (
                  <Button href={buildFilterHref(statusFilter, result.page - 1)} variant="secondary">
                    Previous
                  </Button>
                ) : null}
                <span>
                  Page {result.page} of {result.totalPages}
                </span>
                {result.page < result.totalPages ? (
                  <Button href={buildFilterHref(statusFilter, result.page + 1)} variant="secondary">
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

export default function RiderDeliveriesPage({ searchParams }) {
  return (
    <Suspense fallback={<AdminPageSkeleton label="Loading assigned deliveries" />}>
      <RiderDeliveriesContent searchParams={searchParams} />
    </Suspense>
  );
}
