"use client";

import {
  AlertTriangle,
  MapPin,
  MessageSquare,
  PackagePlus,
  RefreshCw,
  Truck,
  UserPlus,
} from "lucide-react";
import { useActionState, useCallback, useEffect, useState } from "react";
import {
  assignShipmentAction,
  createRiderAccountAction,
  createShipmentAction,
  createVehicleAction,
  resolveIncidentAction,
  sendDispatcherMessageAction,
  updateRiderAdminAction,
} from "@/app/actions/dispatch";
import { Button } from "@/components/shared/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { FormMessage } from "@/components/ui/FormMessage";
import { Input, PasswordInput } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import {
  INCIDENT_STATUSES,
  SHIPMENT_PRIORITIES,
  SHIPMENT_STATUSES,
  formatShipmentStatus,
} from "@/lib/shipment-workflow.mjs";

const TABS = [
  { id: "shipments", label: "Shipments" },
  { id: "riders", label: "Riders & Live Locations" },
  { id: "vehicles", label: "Fleet Vehicles" },
  { id: "incidents", label: "Incidents" },
  { id: "messages", label: "Messages" },
];

export function DispatchConsoleClient({
  organizationId,
  organizationName,
  permissions,
  initialData,
}) {
  const [activeTab, setActiveTab] = useState("shipments");
  const [shipmentSearch, setShipmentSearch] = useState("");
  const [editingRiderId, setEditingRiderId] = useState(null);
  const [liveLocations, setLiveLocations] = useState([]);
  const [locationLoading, setLocationLoading] = useState(false);

  const [createVehicleState, createVehicleDispatch, isCreatingVehicle] = useActionState(
    createVehicleAction,
    null,
  );
  const [createRiderState, createRiderDispatch, isCreatingRider] = useActionState(
    createRiderAccountAction,
    null,
  );
  const [updateRiderState, updateRiderDispatch, isUpdatingRider] = useActionState(
    updateRiderAdminAction,
    null,
  );
  const [createShipmentState, createShipmentDispatch, isCreatingShipment] = useActionState(
    createShipmentAction,
    null,
  );
  const [assignShipmentState, assignShipmentDispatch, isAssigningShipment] = useActionState(
    assignShipmentAction,
    null,
  );
  const [resolveIncidentState, resolveIncidentDispatch, isResolvingIncident] = useActionState(
    resolveIncidentAction,
    null,
  );
  const [messageState, messageDispatch, isSendingMessage] = useActionState(
    sendDispatcherMessageAction,
    null,
  );

  const refreshLiveLocations = useCallback(async () => {
    setLocationLoading(true);
    try {
      const res = await fetch(
        `/api/workspace/riders/locations?organizationId=${encodeURIComponent(organizationId)}`,
      );
      if (!res.ok) {
        return;
      }
      const data = await res.json();
      if (Array.isArray(data.riders)) {
        setLiveLocations(data.riders);
      }
    } finally {
      setLocationLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    if (activeTab !== "riders") {
      return undefined;
    }
    const timer = setInterval(() => {
      refreshLiveLocations();
    }, 20000);
    return () => clearInterval(timer);
  }, [activeTab, refreshLiveLocations]);

  const filteredShipments = initialData.shipments.filter((s) => {
    const q = shipmentSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      s.referenceNumber.toLowerCase().includes(q) ||
      s.customerName.toLowerCase().includes(q) ||
      s.pickupAddress.toLowerCase().includes(q) ||
      s.deliveryAddress.toLowerCase().includes(q)
    );
  });

  const liveByRiderId = new Map(liveLocations.map((r) => [r.id, r]));

  return (
    <div className="dispatch-console">
      <div className="dispatch-tabs" role="tablist" aria-label="Dispatch management sections">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            aria-selected={activeTab === tab.id}
            className="dispatch-tab-btn"
            data-active={activeTab === tab.id ? "true" : "false"}
            onClick={() => {
              setActiveTab(tab.id);
              if (tab.id === "riders") {
                refreshLiveLocations();
              }
            }}
            role="tab"
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "shipments" ? (
        <div className="dispatch-tab-panel">
          {permissions.canManageShipments ? (
            <Card as="section" title="Create & Dispatch Shipment">
              <form action={createShipmentDispatch} className="dispatch-form-grid">
                <input name="organizationId" type="hidden" value={organizationId} />

                <Input
                  id="ship-ref"
                  label="Order / reference number"
                  name="referenceNumber"
                  placeholder="CNX-2041"
                  required
                />
                <Input
                  id="ship-customer"
                  label="Customer name"
                  name="customerName"
                  placeholder="Acme Warehouse"
                  required
                />
                <Input
                  id="ship-customer-phone"
                  label="Customer phone"
                  name="customerPhone"
                  placeholder="+1 555 014 8800"
                />
                <Select defaultValue="NORMAL" id="ship-priority" label="Priority" name="priority">
                  {SHIPMENT_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </Select>
                <Input
                  id="ship-pickup"
                  label="Pickup address"
                  name="pickupAddress"
                  placeholder="100 Logistics Way, Dock 4"
                  required
                />
                <Input
                  id="ship-pickup-contact"
                  label="Pickup contact name"
                  name="pickupContactName"
                />
                <Input
                  id="ship-pickup-phone"
                  label="Pickup contact phone"
                  name="pickupContactPhone"
                />
                <Input
                  id="ship-delivery"
                  label="Delivery address"
                  name="deliveryAddress"
                  placeholder="480 Commerce Blvd, Suite 200"
                  required
                />
                <Input
                  id="ship-delivery-contact"
                  label="Recipient contact name"
                  name="deliveryContactName"
                />
                <Input
                  id="ship-delivery-phone"
                  label="Recipient phone"
                  name="deliveryContactPhone"
                />
                <Input
                  id="ship-desc"
                  label="Package description"
                  name="packageDescription"
                  placeholder="2 pallets medical supplies"
                  required
                />
                <Input
                  defaultValue="1"
                  id="ship-qty"
                  label="Package quantity"
                  max={500}
                  min={1}
                  name="packageQuantity"
                  type="number"
                />
                <Select id="ship-rider" label="Assign rider (optional)" name="assignedRiderId">
                  <option value="">Unassigned (pending rider)</option>
                  {initialData.riders
                    .filter((r) => r.status === "ACTIVE")
                    .map((rider) => (
                      <option key={rider.id} value={rider.id}>
                        {rider.user.name || rider.user.email}
                        {rider.employeeCode ? ` (${rider.employeeCode})` : ""}
                      </option>
                    ))}
                </Select>
                <Select id="ship-vehicle" label="Assign vehicle (optional)" name="assignedVehicleId">
                  <option value="">Use rider default / none</option>
                  {initialData.vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.registrationNumber} ({v.vehicleType})
                    </option>
                  ))}
                </Select>
                <Input
                  id="ship-expected-pickup"
                  label="Expected pickup time"
                  name="expectedPickupAt"
                  type="datetime-local"
                />
                <Input
                  id="ship-expected-delivery"
                  label="Expected delivery time"
                  name="expectedDeliveryAt"
                  type="datetime-local"
                />
                <div className="field dispatch-form-full">
                  <label htmlFor="ship-instructions">Special delivery instructions</label>
                  <textarea
                    id="ship-instructions"
                    name="specialInstructions"
                    placeholder="Signature required at receiving dock B."
                    rows={2}
                  />
                </div>

                {createShipmentState?.error ? (
                  <div className="dispatch-form-full">
                    <FormMessage variant="error">{createShipmentState.error}</FormMessage>
                  </div>
                ) : null}
                {createShipmentState?.success ? (
                  <div className="dispatch-form-full">
                    <FormMessage variant="success">{createShipmentState.success}</FormMessage>
                  </div>
                ) : null}

                <div className="dispatch-form-full">
                  <Button
                    loading={isCreatingShipment}
                    loadingText="Creating shipment..."
                    type="submit"
                    variant="primary"
                  >
                    <PackagePlus size={15} aria-hidden="true" />
                    <span>Create shipment</span>
                  </Button>
                </div>
              </form>
            </Card>
          ) : null}

          <Card as="section" title={`Organization Shipments (${filteredShipments.length})`}>
            <div className="dispatch-toolbar">
              <Input
                id="dispatch-ship-search"
                label="Filter shipments"
                onChange={(e) => setShipmentSearch(e.target.value)}
                placeholder="Reference, customer, or address..."
                value={shipmentSearch}
              />
            </div>

            {assignShipmentState?.error ? (
              <FormMessage variant="error">{assignShipmentState.error}</FormMessage>
            ) : null}
            {assignShipmentState?.success ? (
              <FormMessage variant="success">{assignShipmentState.success}</FormMessage>
            ) : null}

            {filteredShipments.length === 0 ? (
              <p className="admin-subtext">No shipments recorded in {organizationName}.</p>
            ) : (
              <div className="dispatch-card-list">
                {filteredShipments.map((shipment) => (
                  <article key={shipment.id} className="dispatch-shipment-row">
                    <div className="dispatch-shipment-row__main">
                      <div className="rider-badge-line">
                        <strong>{shipment.referenceNumber}</strong>
                        <Badge status={shipment.status} variant="status">
                          {formatShipmentStatus(shipment.status)}
                        </Badge>
                        <Badge variant="role">{shipment.priority}</Badge>
                      </div>
                      <p>
                        <strong>{shipment.customerName}:</strong> {shipment.pickupAddress} →{" "}
                        {shipment.deliveryAddress}
                      </p>
                      <p className="admin-subtext">
                        Rider:{" "}
                        {shipment.assignedRider
                          ? shipment.assignedRider.user.name || shipment.assignedRider.user.email
                          : "Unassigned"}{" "}
                        • Vehicle:{" "}
                        {shipment.assignedVehicle
                          ? shipment.assignedVehicle.registrationNumber
                          : "None"}
                      </p>

                      {shipment.evidence.length > 0 ? (
                        <div className="dispatch-evidence-links">
                          {shipment.evidence.map((ev) => (
                            <a
                              key={ev.id}
                              className="rider-contact-chip"
                              href={`/api/workspace/evidence/${ev.id}?organizationId=${encodeURIComponent(organizationId)}`}
                              rel="noopener noreferrer"
                              target="_blank"
                            >
                              {ev.evidenceType.replaceAll("_", " ")}
                            </a>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    {permissions.canManageShipments ? (
                      <form action={assignShipmentDispatch} className="dispatch-inline-assign">
                        <input name="organizationId" type="hidden" value={organizationId} />
                        <input name="shipmentId" type="hidden" value={shipment.id} />

                        <select
                          aria-label={`Assign rider for ${shipment.referenceNumber}`}
                          defaultValue={shipment.assignedRiderId || ""}
                          name="assignedRiderId"
                        >
                          <option value="">Unassigned</option>
                          {initialData.riders
                            .filter((r) => r.status === "ACTIVE")
                            .map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.user.name || r.user.email}
                              </option>
                            ))}
                        </select>

                        <select
                          aria-label={`Assign vehicle for ${shipment.referenceNumber}`}
                          defaultValue={shipment.assignedVehicleId || ""}
                          name="assignedVehicleId"
                        >
                          <option value="">No vehicle</option>
                          {initialData.vehicles.map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.registrationNumber}
                            </option>
                          ))}
                        </select>

                        <select
                          aria-label={`Update status for ${shipment.referenceNumber}`}
                          defaultValue=""
                          name="nextStatus"
                        >
                          <option value="">Keep status</option>
                          {SHIPMENT_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {formatShipmentStatus(st)}
                            </option>
                          ))}
                        </select>

                        <Button loading={isAssigningShipment} type="submit" variant="secondary">
                          Save
                        </Button>
                      </form>
                    ) : null}
                  </article>
                ))}
              </div>
            )}
          </Card>
        </div>
      ) : null}

      {activeTab === "riders" ? (
        <div className="dispatch-tab-panel">
          {permissions.canManageRiders ? (
            <Card as="section" title="Create Rider Account">
              <form action={createRiderDispatch} className="dispatch-form-grid">
                <input name="organizationId" type="hidden" value={organizationId} />

                <Input id="new-rider-name" label="Full name" name="name" required />
                <Input
                  id="new-rider-email"
                  label="Email address"
                  name="email"
                  required
                  type="email"
                />
                <PasswordInput
                  id="new-rider-password"
                  label="Initial password (min 8 chars)"
                  name="password"
                  required
                />
                <Input
                  id="new-rider-code"
                  label="Employee / Rider ID"
                  name="employeeCode"
                  placeholder="RDR-014"
                />
                <Input id="new-rider-phone" label="Phone" name="phone" />
                <Input id="new-rider-license" label="License number" name="licenseNumber" />
                <Select
                  id="new-rider-vehicle"
                  label="Assigned vehicle"
                  name="assignedVehicleId"
                >
                  <option value="">Unassigned</option>
                  {initialData.vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.registrationNumber} ({v.vehicleType})
                    </option>
                  ))}
                </Select>

                {createRiderState?.error ? (
                  <div className="dispatch-form-full">
                    <FormMessage variant="error">{createRiderState.error}</FormMessage>
                  </div>
                ) : null}
                {createRiderState?.success ? (
                  <div className="dispatch-form-full">
                    <FormMessage variant="success">{createRiderState.success}</FormMessage>
                  </div>
                ) : null}

                <div className="dispatch-form-full">
                  <Button
                    loading={isCreatingRider}
                    loadingText="Provisioning rider..."
                    type="submit"
                    variant="primary"
                  >
                    <UserPlus size={15} aria-hidden="true" />
                    <span>Create rider account</span>
                  </Button>
                </div>
              </form>
            </Card>
          ) : null}

          <Card as="section" title={`Riders & Live Fleet Locations (${initialData.riders.length})`}>
            <div className="rider-section-bar">
              <span className="admin-subtext">
                Live coordinates show only riders actively sharing their location.
              </span>
              <Button
                disabled={locationLoading}
                onClick={refreshLiveLocations}
                type="button"
                variant="secondary"
              >
                <RefreshCw size={14} aria-hidden="true" />
                <span>{locationLoading ? "Refreshing..." : "Refresh live locations"}</span>
              </Button>
            </div>

            {updateRiderState?.error ? (
              <FormMessage variant="error">{updateRiderState.error}</FormMessage>
            ) : null}
            {updateRiderState?.success ? (
              <FormMessage variant="success">{updateRiderState.success}</FormMessage>
            ) : null}

            {initialData.riders.length === 0 ? (
              <p className="admin-subtext">
                No riders belong to this workspace yet. Create a rider above or invite one from
                Team settings.
              </p>
            ) : (
              <div className="dispatch-card-list">
                {initialData.riders.map((rider) => {
                  const live = liveByRiderId.get(rider.id);
                  const isEditing = editingRiderId === rider.id;

                  return (
                    <article key={rider.id} className="dispatch-rider-card">
                      <div className="dispatch-rider-card__top">
                        <div>
                          <div className="rider-badge-line">
                            <strong>{rider.user.name || rider.user.email}</strong>
                            <Badge status={rider.status} variant="status">
                              {rider.status}
                            </Badge>
                            {rider.employeeCode ? (
                              <Badge variant="role">{rider.employeeCode}</Badge>
                            ) : null}
                          </div>
                          <p className="admin-subtext">
                            {rider.user.email} • Phone: {rider.phone || "N/A"} • Vehicle:{" "}
                            {rider.assignedVehicle
                              ? `${rider.assignedVehicle.registrationNumber} (${rider.assignedVehicle.vehicleType})`
                              : "Unassigned"}
                          </p>
                          <p className="admin-subtext">
                            Performance: {rider.performance.delivered} delivered /{" "}
                            {rider.performance.total} total ({rider.performance.failed} failed)
                          </p>
                          <p className="admin-subtext">
                            <MapPin size={13} aria-hidden="true" />{" "}
                            {live?.trackingState === "ACTIVE" && Number.isFinite(live.lastLatitude)
                              ? `Live fix: ${live.lastLatitude.toFixed(4)}, ${live.lastLongitude.toFixed(4)} (${new Date(live.lastLocationAt).toLocaleTimeString()})`
                              : `Tracking: ${live?.trackingState || rider.trackingState}`}
                          </p>
                        </div>

                        {permissions.canManageRiders ? (
                          <Button
                            onClick={() => setEditingRiderId(isEditing ? null : rider.id)}
                            type="button"
                            variant="secondary"
                          >
                            {isEditing ? "Close" : "Manage rider"}
                          </Button>
                        ) : null}
                      </div>

                      {isEditing && permissions.canManageRiders ? (
                        <form action={updateRiderDispatch} className="dispatch-form-grid">
                          <input name="organizationId" type="hidden" value={organizationId} />
                          <input name="riderProfileId" type="hidden" value={rider.id} />

                          <Input
                            defaultValue={rider.user.name || ""}
                            id={`edit-rider-name-${rider.id}`}
                            label="Name"
                            name="name"
                            required
                          />
                          <Input
                            defaultValue={rider.employeeCode || ""}
                            id={`edit-rider-code-${rider.id}`}
                            label="Employee ID"
                            name="employeeCode"
                          />
                          <Input
                            defaultValue={rider.phone || ""}
                            id={`edit-rider-phone-${rider.id}`}
                            label="Phone"
                            name="phone"
                          />
                          <Input
                            defaultValue={rider.licenseNumber || ""}
                            id={`edit-rider-license-${rider.id}`}
                            label="License number"
                            name="licenseNumber"
                          />
                          <Input
                            defaultValue={rider.emergencyContact || ""}
                            id={`edit-rider-emergency-${rider.id}`}
                            label="Emergency contact"
                            name="emergencyContact"
                          />
                          <Select
                            defaultValue={rider.assignedVehicleId || ""}
                            id={`edit-rider-vehicle-${rider.id}`}
                            label="Assigned vehicle"
                            name="assignedVehicleId"
                          >
                            <option value="">Unassigned</option>
                            {initialData.vehicles.map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.registrationNumber} ({v.vehicleType})
                              </option>
                            ))}
                          </Select>
                          <Select
                            defaultValue={rider.status}
                            id={`edit-rider-status-${rider.id}`}
                            label="Account status"
                            name="status"
                          >
                            <option value="ACTIVE">ACTIVE</option>
                            <option value="SUSPENDED">SUSPENDED</option>
                            <option value="DEACTIVATED">DEACTIVATED</option>
                          </Select>
                          <Input
                            defaultValue={rider.statusReason || ""}
                            id={`edit-rider-reason-${rider.id}`}
                            label="Status reason (required when suspending)"
                            name="statusReason"
                          />

                          <div className="dispatch-form-full">
                            <Button
                              loading={isUpdatingRider}
                              loadingText="Saving..."
                              type="submit"
                              variant="primary"
                            >
                              Update rider profile
                            </Button>
                          </div>
                        </form>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      ) : null}

      {activeTab === "vehicles" ? (
        <div className="dispatch-tab-panel">
          {permissions.canManageVehicles ? (
            <Card as="section" title="Register Fleet Vehicle">
              <form action={createVehicleDispatch} className="dispatch-form-grid">
                <input name="organizationId" type="hidden" value={organizationId} />

                <Input
                  id="veh-reg"
                  label="Registration / plate number"
                  name="registrationNumber"
                  placeholder="CNX-VAN-402"
                  required
                />
                <Input
                  id="veh-type"
                  label="Vehicle type"
                  name="vehicleType"
                  placeholder="Cargo Van / Motorbike / Box Truck"
                  required
                />
                <Input
                  id="veh-cap"
                  label="Capacity label"
                  name="capacityLabel"
                  placeholder="1,500 kg / 12 pallets"
                />
                <Input
                  id="veh-weight"
                  label="Max weight (kg)"
                  name="maxWeightKg"
                  placeholder="1500"
                  type="number"
                />

                {createVehicleState?.error ? (
                  <div className="dispatch-form-full">
                    <FormMessage variant="error">{createVehicleState.error}</FormMessage>
                  </div>
                ) : null}
                {createVehicleState?.success ? (
                  <div className="dispatch-form-full">
                    <FormMessage variant="success">{createVehicleState.success}</FormMessage>
                  </div>
                ) : null}

                <div className="dispatch-form-full">
                  <Button loading={isCreatingVehicle} type="submit" variant="primary">
                    <Truck size={15} aria-hidden="true" />
                    <span>Add vehicle</span>
                  </Button>
                </div>
              </form>
            </Card>
          ) : null}

          <Card as="section" title={`Fleet Vehicles (${initialData.vehicles.length})`}>
            {initialData.vehicles.length === 0 ? (
              <p className="admin-subtext">No fleet vehicles registered yet.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Registration</th>
                      <th>Type</th>
                      <th>Capacity</th>
                      <th>Status</th>
                      <th>Assigned Riders / Shipments</th>
                    </tr>
                  </thead>
                  <tbody>
                    {initialData.vehicles.map((v) => (
                      <tr key={v.id}>
                        <td>
                          <strong>{v.registrationNumber}</strong>
                        </td>
                        <td>{v.vehicleType}</td>
                        <td>
                          {v.capacityLabel || "Standard"}
                          {v.maxWeightKg ? ` (${v.maxWeightKg} kg)` : ""}
                        </td>
                        <td>
                          <Badge status={v.status} variant="status">
                            {v.status}
                          </Badge>
                        </td>
                        <td>
                          {v._count.assignedRiders} riders • {v._count.shipments} shipments
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      ) : null}

      {activeTab === "incidents" ? (
        <div className="dispatch-tab-panel">
          <Card as="section" title={`Operational Incidents (${initialData.incidents.length})`}>
            {resolveIncidentState?.error ? (
              <FormMessage variant="error">{resolveIncidentState.error}</FormMessage>
            ) : null}
            {resolveIncidentState?.success ? (
              <FormMessage variant="success">{resolveIncidentState.success}</FormMessage>
            ) : null}

            {initialData.incidents.length === 0 ? (
              <p className="admin-subtext">No delivery incidents reported.</p>
            ) : (
              <div className="dispatch-card-list">
                {initialData.incidents.map((incident) => (
                  <article key={incident.id} className="dispatch-shipment-row">
                    <div>
                      <div className="rider-badge-line">
                        <strong>
                          <AlertTriangle size={14} aria-hidden="true" /> {incident.category}
                        </strong>
                        <Badge status={incident.status} variant="status">
                          {incident.status}
                        </Badge>
                        {incident.shipment ? (
                          <Badge variant="role">{incident.shipment.referenceNumber}</Badge>
                        ) : null}
                      </div>
                      <p>{incident.reason}</p>
                      <p className="admin-subtext">
                        Reported by {incident.reportedBy?.name || incident.reportedBy?.email} on{" "}
                        {new Date(incident.createdAt).toLocaleString()}
                      </p>
                      {incident.notes ? <p className="admin-subtext">{incident.notes}</p> : null}
                    </div>

                    {permissions.canManageIncidents ? (
                      <form action={resolveIncidentDispatch} className="dispatch-inline-assign">
                        <input name="organizationId" type="hidden" value={organizationId} />
                        <input name="incidentId" type="hidden" value={incident.id} />

                        <select defaultValue={incident.status} name="status">
                          {INCIDENT_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>

                        <input
                          defaultValue={incident.resolutionNotes || ""}
                          name="resolutionNotes"
                          placeholder="Resolution notes..."
                          type="text"
                        />

                        <Button loading={isResolvingIncident} type="submit" variant="secondary">
                          Update
                        </Button>
                      </form>
                    ) : null}
                  </article>
                ))}
              </div>
            )}
          </Card>
        </div>
      ) : null}

      {activeTab === "messages" ? (
        <div className="dispatch-tab-panel">
          {permissions.canManageDispatch ? (
            <Card as="section" title="Message a Rider">
              <form action={messageDispatch} className="rider-message-form">
                <input name="organizationId" type="hidden" value={organizationId} />

                <Select id="disp-msg-rider" label="Recipient rider" name="recipientUserId" required>
                  <option value="">Select rider…</option>
                  {initialData.riders.map((r) => (
                    <option key={r.user.id} value={r.user.id}>
                      {r.user.name || r.user.email}
                    </option>
                  ))}
                </Select>

                <Select id="disp-msg-shipment" label="Related shipment (optional)" name="shipmentId">
                  <option value="">General dispatch message</option>
                  {initialData.shipments.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.referenceNumber}: {s.customerName}
                    </option>
                  ))}
                </Select>

                <div className="field">
                  <label htmlFor="disp-msg-body">Message</label>
                  <textarea
                    id="disp-msg-body"
                    name="body"
                    placeholder="Gate security updated, ask for warehouse manager..."
                    required
                    rows={3}
                  />
                </div>

                <label className="rider-checkbox-row">
                  <input name="isUrgent" type="checkbox" value="true" />
                  <span>Mark as urgent</span>
                </label>

                {messageState?.error ? (
                  <FormMessage variant="error">{messageState.error}</FormMessage>
                ) : null}
                {messageState?.success ? (
                  <FormMessage variant="success">{messageState.success}</FormMessage>
                ) : null}

                <Button loading={isSendingMessage} type="submit" variant="primary">
                  <MessageSquare size={15} aria-hidden="true" />
                  <span>Send dispatch message</span>
                </Button>
              </form>
            </Card>
          ) : null}

          <Card as="section" title="Recent Dispatch Communication">
            {initialData.messages.length === 0 ? (
              <p className="admin-subtext">No dispatch messages exchanged yet.</p>
            ) : (
              <ul className="rider-message-list">
                {initialData.messages.map((m) => (
                  <li key={m.id} className="rider-message-item" data-urgent={m.isUrgent ? "true" : "false"}>
                    <div className="rider-message-item__head">
                      <strong>
                        {m.sender?.name || m.sender?.email}
                        {m.recipient ? ` → ${m.recipient.name || m.recipient.email}` : ""}
                        {m.shipment ? ` (${m.shipment.referenceNumber})` : ""}
                      </strong>
                      <span>{new Date(m.createdAt).toLocaleString()}</span>
                    </div>
                    <p>{m.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      ) : null}
    </div>
  );
}
