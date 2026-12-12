import { ArrowRight, Bell, CheckCircle2, MapPin, Package, Phone, Truck } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { RiderGuard } from "@/components/rider/RiderGuard";
import { Button } from "@/components/shared/Button";
import { AdminPageSkeleton } from "@/components/super-admin/AdminSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { getRiderDashboardData } from "@/lib/rider-data";
import { formatShipmentStatus } from "@/lib/shipment-workflow.mjs";

export const metadata = {
  title: "Rider Dashboard | CargoNex",
};

function formatKm(meters) {
  if (!Number.isFinite(meters) || meters <= 0) {
    return "0.0 km";
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

async function RiderDashboardContent({ searchParams }) {
  const params = await searchParams;
  const organizationId =
    typeof params?.organizationId === "string" ? params.organizationId : null;

  return (
    <RiderGuard callbackPath="/rider/dashboard" organizationId={organizationId}>
      {async (context) => {
        const data = await getRiderDashboardData({
          organizationId: context.organization.id,
          riderProfileId: context.riderProfile.id,
          userId: context.user.id,
        });

        const orgQuery = `?organizationId=${encodeURIComponent(context.organization.id)}`;
        const { stats, activeShipment, todaysAssignments, recentHistory, dispatchContacts } = data;

        return (
          <div className="rider-page">
            <header className="rider-page-head">
              <div>
                <h1>Rider Dashboard</h1>
                <p>
                  {context.organization.name} dispatch overview for{" "}
                  {context.user.name || context.user.email}.
                </p>
              </div>
              <div className="rider-head-actions">
                <Button href={`/rider/deliveries${orgQuery}`} variant="primary">
                  <Package size={15} aria-hidden="true" />
                  <span>View assigned orders</span>
                </Button>
                <Button href={`/rider/notifications${orgQuery}`} variant="secondary">
                  <Bell size={15} aria-hidden="true" />
                  <span>Contact dispatcher ({data.unreadNotificationsCount})</span>
                </Button>
              </div>
            </header>

            <section aria-label="Rider delivery statistics" className="rider-metric-grid">
              <div className="rider-metric-tile">
                <span>Total assigned</span>
                <strong>{stats.totalAssigned}</strong>
              </div>
              <div className="rider-metric-tile">
                <span>Pending pickups</span>
                <strong>{stats.pendingPickups}</strong>
              </div>
              <div className="rider-metric-tile">
                <span>Pickups completed</span>
                <strong>{stats.pickupsCompleted}</strong>
              </div>
              <div className="rider-metric-tile">
                <span>In progress</span>
                <strong>{stats.deliveriesInProgress}</strong>
              </div>
              <div className="rider-metric-tile">
                <span>Delivered</span>
                <strong>{stats.deliveredCount}</strong>
              </div>
              <div className="rider-metric-tile">
                <span>Failed</span>
                <strong>{stats.failedCount}</strong>
              </div>
              <div className="rider-metric-tile">
                <span>Delivered today</span>
                <strong>{stats.todayDeliveredCount}</strong>
              </div>
              <div className="rider-metric-tile">
                <span>Distance tracked</span>
                <strong>{formatKm(stats.totalDistanceMeters)}</strong>
              </div>
            </section>

            <div className="rider-dashboard-grid">
              <Card as="section" title="Active Delivery">
                {activeShipment ? (
                  <div className="rider-active-card">
                    <div className="rider-active-card__top">
                      <div>
                        <strong>{activeShipment.referenceNumber}</strong>
                        <span className="admin-subtext">{activeShipment.customerName}</span>
                      </div>
                      <Badge status={activeShipment.status} variant="status">
                        {formatShipmentStatus(activeShipment.status)}
                      </Badge>
                    </div>

                    <dl className="rider-route-dl">
                      <div>
                        <dt>Pickup</dt>
                        <dd>{activeShipment.pickupAddress}</dd>
                      </div>
                      <div>
                        <dt>Delivery</dt>
                        <dd>{activeShipment.deliveryAddress}</dd>
                      </div>
                      <div>
                        <dt>Packages</dt>
                        <dd>
                          {activeShipment.packageQuantity} •{" "}
                          {activeShipment.packageDescription || "Standard consignment"}
                        </dd>
                      </div>
                    </dl>

                    <div className="rider-card-actions">
                      <Button
                        href={`/rider/deliveries/${activeShipment.id}${orgQuery}`}
                        variant="primary"
                      >
                        <MapPin size={15} aria-hidden="true" />
                        <span>Open pickup / delivery workflow</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="rider-empty-inline">
                    <p>No active shipment in transit right now. Accept an assigned order to begin.</p>
                    <Button href={`/rider/deliveries${orgQuery}`} variant="secondary">
                      Browse assigned deliveries
                    </Button>
                  </div>
                )}
              </Card>

              <Card as="section" title="Performance Overview & Quick Actions">
                <div className="rider-perf-summary">
                  <div>
                    <span>Completion rate</span>
                    <strong>
                      {stats.completionRate !== null ? `${stats.completionRate}%` : "Pending data"}
                    </strong>
                  </div>
                  <div>
                    <span>Successful orders</span>
                    <strong>{stats.deliveredCount}</strong>
                  </div>
                  <div>
                    <span>Vehicle</span>
                    <strong>
                      {context.riderProfile.assignedVehicle
                        ? `${context.riderProfile.assignedVehicle.registrationNumber} (${context.riderProfile.assignedVehicle.vehicleType})`
                        : "Unassigned"}
                    </strong>
                  </div>
                </div>

                <div className="rider-quick-actions">
                  <Link className="rider-quick-link" href={`/rider/deliveries?status=ASSIGNED&organizationId=${encodeURIComponent(context.organization.id)}`}>
                    <span>Review new assignments</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                  <Link className="rider-quick-link" href={`/rider/deliveries?status=AT_PICKUP&organizationId=${encodeURIComponent(context.organization.id)}`}>
                    <span>Start or confirm pickup</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                  <Link className="rider-quick-link" href={`/rider/deliveries?status=IN_TRANSIT&organizationId=${encodeURIComponent(context.organization.id)}`}>
                    <span>Confirm delivery & upload proof</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                  <Link className="rider-quick-link" href={`/rider/profile${orgQuery}`}>
                    <span>View vehicle & license info</span>
                    <Truck size={14} aria-hidden="true" />
                  </Link>
                </div>

                {dispatchContacts.length > 0 ? (
                  <div className="rider-dispatch-contacts">
                    <span className="admin-subtext">Dispatch contacts:</span>
                    <div className="rider-contact-row">
                      {dispatchContacts.slice(0, 3).map((contact) => (
                        <Link
                          key={contact.user.id}
                          className="rider-contact-chip"
                          href={`/rider/notifications${orgQuery}`}
                        >
                          <Phone size={13} aria-hidden="true" />
                          <span>{contact.user.name || contact.user.email}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </Card>
            </div>

            <Card as="section" title="Today's Assignments">
              {todaysAssignments.length === 0 ? (
                <p className="admin-subtext">
                  No open shipments are currently assigned to your profile.
                </p>
              ) : (
                <div className="rider-assignment-list">
                  {todaysAssignments.map((shipment) => (
                    <article key={shipment.id} className="rider-assignment-row">
                      <div className="rider-assignment-row__info">
                        <div className="rider-badge-line">
                          <strong>{shipment.referenceNumber}</strong>
                          <Badge status={shipment.status} variant="status">
                            {formatShipmentStatus(shipment.status)}
                          </Badge>
                          <Badge variant="role">{shipment.priority}</Badge>
                        </div>
                        <p className="admin-subtext">
                          {shipment.customerName} • Pickup: {shipment.pickupAddress} → Delivery:{" "}
                          {shipment.deliveryAddress}
                        </p>
                      </div>
                      <Button
                        href={`/rider/deliveries/${shipment.id}${orgQuery}`}
                        variant="secondary"
                      >
                        Manage
                      </Button>
                    </article>
                  ))}
                </div>
              )}
            </Card>

            <Card as="section" title="Recent Activity">
              {recentHistory.length === 0 ? (
                <p className="admin-subtext">No status transitions recorded yet.</p>
              ) : (
                <ul className="rider-timeline">
                  {recentHistory.map((entry) => (
                    <li key={entry.id}>
                      <div className="rider-timeline__head">
                        <strong>
                          <CheckCircle2 size={14} aria-hidden="true" />{" "}
                          {entry.shipment.referenceNumber}: {formatShipmentStatus(entry.toStatus)}
                        </strong>
                        <span className="admin-subtext">
                          {new Date(entry.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="admin-subtext">
                        {entry.shipment.deliveryAddress}
                        {entry.notes ? ` — ${entry.notes}` : ""}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        );
      }}
    </RiderGuard>
  );
}

export default function RiderDashboardPage({ searchParams }) {
  return (
    <Suspense fallback={<AdminPageSkeleton label="Loading rider dashboard" />}>
      <RiderDashboardContent searchParams={searchParams} />
    </Suspense>
  );
}
