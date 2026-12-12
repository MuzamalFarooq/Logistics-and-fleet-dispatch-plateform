import { ArrowLeft } from "lucide-react";
import { Suspense } from "react";
import { DeliveryMapPanel } from "@/components/rider/DeliveryMapPanel";
import { RiderGuard } from "@/components/rider/RiderGuard";
import { ShipmentWorkflowPanel } from "@/components/rider/ShipmentWorkflowPanel";
import { Button } from "@/components/shared/Button";
import { AdminPageSkeleton } from "@/components/super-admin/AdminSkeleton";
import { Card } from "@/components/ui/Card";
import { prisma } from "@/lib/prisma";
import { getRiderDeliveryDetail } from "@/lib/rider-data";
import { formatShipmentStatus } from "@/lib/shipment-workflow.mjs";

export const metadata = {
  title: "Shipment Workflow | CargoNex Rider",
};

async function RiderShipmentDetailContent({ params, searchParams }) {
  const [{ shipmentId }, resolvedSearch] = await Promise.all([params, searchParams]);
  const organizationId =
    typeof resolvedSearch?.organizationId === "string"
      ? resolvedSearch.organizationId
      : null;

  return (
    <RiderGuard
      callbackPath={`/rider/deliveries/${shipmentId}`}
      organizationId={organizationId}
    >
      {async (context) => {
        const [shipment, dispatchContacts] = await Promise.all([
          getRiderDeliveryDetail({
            organizationId: context.organization.id,
            riderProfileId: context.riderProfile.id,
            shipmentId,
          }),
          prisma.membership.findMany({
            where: {
              organizationId: context.organization.id,
              role: { in: ["OWNER", "ADMIN", "DISPATCHER"] },
            },
            select: {
              role: true,
              user: { select: { id: true, name: true, email: true } },
            },
            take: 10,
          }),
        ]);

        const orgQuery = `?organizationId=${encodeURIComponent(context.organization.id)}`;

        if (!shipment) {
          return (
            <div className="rider-page">
              <Card as="section" title="Shipment not found">
                <p>
                  This shipment does not exist, belongs to another organization, or is no longer
                  assigned to your rider profile.
                </p>
                <div className="rider-card-actions">
                  <Button href={`/rider/deliveries${orgQuery}`} variant="secondary">
                    <ArrowLeft size={15} aria-hidden="true" />
                    <span>Back to deliveries</span>
                  </Button>
                </div>
              </Card>
            </div>
          );
        }

        const serializedShipment = {
          ...shipment,
          evidence: shipment.evidence.map((e) => ({
            ...e,
            createdAt: e.createdAt.toISOString(),
          })),
          incidents: shipment.incidents.map((inc) => ({
            ...inc,
            createdAt: inc.createdAt.toISOString(),
          })),
          messages: shipment.messages.map((msg) => ({
            ...msg,
            createdAt: msg.createdAt.toISOString(),
          })),
        };

        return (
          <div className="rider-page">
            <header className="rider-page-head">
              <div>
                <Button href={`/rider/deliveries${orgQuery}`} variant="quiet">
                  <ArrowLeft size={15} aria-hidden="true" />
                  <span>All deliveries</span>
                </Button>
                <h1>
                  {shipment.referenceNumber} — {shipment.customerName}
                </h1>
                <p>
                  Shipment ID: {shipment.id} • Status: {formatShipmentStatus(shipment.status)}
                </p>
              </div>
            </header>

            <div className="rider-detail-grid">
              <div className="rider-detail-stack">
                <DeliveryMapPanel shipment={serializedShipment} />

                <Card as="section" title="Consignment & Contacts">
                  <dl className="rider-shipment-grid">
                    <div>
                      <dt>Customer</dt>
                      <dd>{shipment.customerName}</dd>
                      <dd className="admin-subtext">
                        {shipment.customerPhone || "No phone"} •{" "}
                        {shipment.customerEmail || "No email"}
                      </dd>
                    </div>
                    <div>
                      <dt>Assigned vehicle</dt>
                      <dd>
                        {shipment.assignedVehicle
                          ? `${shipment.assignedVehicle.registrationNumber} (${shipment.assignedVehicle.vehicleType})`
                          : "Rider default vehicle"}
                      </dd>
                    </div>
                    <div>
                      <dt>Pickup contact</dt>
                      <dd>{shipment.pickupContactName || "Pickup desk"}</dd>
                      <dd className="admin-subtext">
                        {shipment.pickupContactPhone || "No contact phone"}
                      </dd>
                    </div>
                    <div>
                      <dt>Delivery recipient</dt>
                      <dd>{shipment.deliveryContactName || shipment.customerName}</dd>
                      <dd className="admin-subtext">
                        {shipment.deliveryContactPhone || shipment.customerPhone || "No phone"}
                      </dd>
                    </div>
                    <div>
                      <dt>Package summary</dt>
                      <dd>
                        Qty: {shipment.packageQuantity}
                        {shipment.collectedQuantity !== null
                          ? ` (Collected: ${shipment.collectedQuantity})`
                          : ""}
                      </dd>
                      <dd className="admin-subtext">
                        {shipment.packageDescription || "Standard shipment"}
                      </dd>
                    </div>
                    <div>
                      <dt>Confirmed timestamps</dt>
                      <dd>
                        Pickup:{" "}
                        {shipment.pickedUpAt
                          ? new Date(shipment.pickedUpAt).toLocaleString()
                          : "Pending"}
                      </dd>
                      <dd className="admin-subtext">
                        Delivery:{" "}
                        {shipment.deliveredAt
                          ? new Date(shipment.deliveredAt).toLocaleString()
                          : "Pending"}
                      </dd>
                    </div>
                  </dl>

                  {shipment.specialInstructions ? (
                    <p className="rider-instructions">
                      <strong>Special instructions:</strong> {shipment.specialInstructions}
                    </p>
                  ) : null}
                </Card>

                <Card as="section" title="Status History">
                  {shipment.statusHistory.length === 0 ? (
                    <p className="admin-subtext">No lifecycle transitions recorded yet.</p>
                  ) : (
                    <ul className="rider-timeline">
                      {shipment.statusHistory.map((item) => (
                        <li key={item.id}>
                          <div className="rider-timeline__head">
                            <strong>
                              {item.fromStatus
                                ? `${formatShipmentStatus(item.fromStatus)} → `
                                : ""}
                              {formatShipmentStatus(item.toStatus)}
                            </strong>
                            <span className="admin-subtext">
                              {new Date(item.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="admin-subtext">
                            Actor: {item.actorUser?.name || item.actorUser?.email || "System"}
                            {item.notes ? ` • ${item.notes}` : ""}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              </div>

              <ShipmentWorkflowPanel
                dispatchContacts={dispatchContacts}
                organizationId={context.organization.id}
                shipment={serializedShipment}
              />
            </div>
          </div>
        );
      }}
    </RiderGuard>
  );
}

export default function RiderShipmentDetailPage({ params, searchParams }) {
  return (
    <Suspense fallback={<AdminPageSkeleton label="Loading shipment workflow" />}>
      <RiderShipmentDetailContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
