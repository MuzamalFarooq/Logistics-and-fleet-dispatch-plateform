"use client";

import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  MessageSquare,
  Phone,
  Send,
} from "lucide-react";
import { useActionState, useState } from "react";
import {
  reportRiderIncidentAction,
  sendRiderMessageAction,
  transitionRiderShipmentAction,
} from "@/app/actions/rider";
import { SignaturePad } from "@/components/rider/SignaturePad";
import { Button } from "@/components/shared/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { FormMessage } from "@/components/ui/FormMessage";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import {
  INCIDENT_CATEGORIES,
  formatShipmentStatus,
  getAllowedNextStatuses,
} from "@/lib/shipment-workflow.mjs";

const STATUS_BUTTON_LABELS = {
  ACCEPTED: "Accept Assignment",
  REJECTED: "Decline Assignment",
  EN_ROUTE_TO_PICKUP: "Start Route to Pickup",
  ARRIVED_AT_PICKUP: "Mark Arrived at Pickup",
  PICKED_UP: "Confirm Package Collection",
  FAILED_PICKUP: "Report Failed Pickup",
  IN_TRANSIT: "Start Delivery Transit",
  ARRIVED_AT_DELIVERY: "Mark Arrived at Delivery",
  DELIVERED: "Confirm Delivery",
  DELIVERY_FAILED: "Mark Delivery Failed",
  RESCHEDULED: "Reschedule Delivery",
};

const INCIDENT_CATEGORY_LABELS = {
  CUSTOMER_UNAVAILABLE: "Customer unavailable",
  INCORRECT_ADDRESS: "Incorrect delivery address",
  PICKUP_CLOSED: "Pickup location closed",
  PACKAGE_DAMAGED: "Package damaged",
  PACKAGE_MISSING: "Package missing",
  VEHICLE_BREAKDOWN: "Vehicle breakdown",
  TRAFFIC_ROUTE: "Traffic or route issue",
  DELIVERY_REFUSED: "Delivery refused",
  OTHER: "Other operational issue",
};

const FAILURE_STATUSES = new Set(["REJECTED", "FAILED_PICKUP", "DELIVERY_FAILED", "RESCHEDULED"]);

export function ShipmentWorkflowPanel({ organizationId, shipment, dispatchContacts }) {
  const allowedNext = getAllowedNextStatuses(shipment.status);
  const defaultNext = allowedNext.find((s) => !FAILURE_STATUSES.has(s)) || allowedNext[0] || "";

  const [selectedNextStatus, setSelectedNextStatus] = useState(defaultNext);
  const [signatureDataUrl, setSignatureDataUrl] = useState("");
  const [uploadEvidenceType, setUploadEvidenceType] = useState(
    shipment.status === "ARRIVED_AT_PICKUP" ? "PICKUP_PHOTO" : "DELIVERY_PHOTO",
  );
  const [uploadNotes, setUploadNotes] = useState("");
  const [uploadingProof, setUploadingProof] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [evidenceItems, setEvidenceItems] = useState(shipment.evidence || []);

  const [transitionState, transitionAction, isTransitionPending] = useActionState(
    transitionRiderShipmentAction,
    null,
  );
  const [incidentState, incidentAction, isIncidentPending] = useActionState(
    reportRiderIncidentAction,
    null,
  );
  const [messageState, messageAction, isMessagePending] = useActionState(
    sendRiderMessageAction,
    null,
  );

  const needsQuantity = selectedNextStatus === "PICKED_UP";
  const needsRecipient = selectedNextStatus === "DELIVERED";
  const needsFailureReason = FAILURE_STATUSES.has(selectedNextStatus);

  async function handleProofUpload(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fileInput = form.querySelector('input[name="proofFile"]');
    const file = fileInput?.files?.[0] || null;

    if (uploadEvidenceType === "RECIPIENT_SIGNATURE" && !signatureDataUrl) {
      setUploadResult({ kind: "error", text: "Capture the recipient signature before saving." });
      return;
    }

    if (uploadEvidenceType !== "RECIPIENT_SIGNATURE" && !file) {
      setUploadResult({ kind: "error", text: "Select an image file (PNG, JPEG, or WebP) to upload." });
      return;
    }

    setUploadingProof(true);
    setUploadResult(null);

    try {
      const fd = new FormData();
      fd.set("organizationId", organizationId);
      fd.set("shipmentId", shipment.id);
      fd.set("evidenceType", uploadEvidenceType);
      fd.set("notes", uploadNotes);
      if (uploadEvidenceType === "RECIPIENT_SIGNATURE") {
        fd.set("signatureDataUrl", signatureDataUrl);
      } else if (file) {
        fd.set("file", file);
      }

      const res = await fetch("/api/rider/evidence", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setUploadResult({ kind: "error", text: data.error || "Unable to upload delivery proof." });
        return;
      }

      setEvidenceItems((prev) => [data.evidence, ...prev]);
      setUploadNotes("");
      if (fileInput) {
        fileInput.value = "";
      }
      setUploadResult({ kind: "success", text: "Proof recorded securely for this shipment." });
    } catch {
      setUploadResult({ kind: "error", text: "Network error while uploading proof." });
    } finally {
      setUploadingProof(false);
    }
  }

  return (
    <div className="rider-detail-stack">
      <Card as="section" title="Shipment Status & Execution">
        <div className="rider-status-row">
          <div>
            <span className="admin-subtext">Current status</span>
            <div className="rider-badge-line">
              <Badge status={shipment.status} variant="status">
                {formatShipmentStatus(shipment.status)}
              </Badge>
              <Badge variant="role">{shipment.priority} priority</Badge>
            </div>
          </div>
          <div className="rider-contact-pills">
            {shipment.pickupContactPhone ? (
              <a className="btn btn-secondary" href={`tel:${shipment.pickupContactPhone}`}>
                <Phone size={14} aria-hidden="true" />
                <span>Call pickup</span>
              </a>
            ) : null}
            {shipment.deliveryContactPhone || shipment.customerPhone ? (
              <a
                className="btn btn-secondary"
                href={`tel:${shipment.deliveryContactPhone || shipment.customerPhone}`}
              >
                <Phone size={14} aria-hidden="true" />
                <span>Call recipient</span>
              </a>
            ) : null}
          </div>
        </div>

        {allowedNext.length === 0 ? (
          <p className="rider-inline-note">
            This shipment is in a finalized state ({formatShipmentStatus(shipment.status)}). No
            further rider status transitions apply.
          </p>
        ) : (
          <form action={transitionAction} className="rider-workflow-form">
            <input name="organizationId" type="hidden" value={organizationId} />
            <input name="shipmentId" type="hidden" value={shipment.id} />

            <div className="rider-transition-pills" role="group" aria-label="Available next steps">
              {allowedNext.map((statusOption) => (
                <button
                  key={statusOption}
                  aria-pressed={selectedNextStatus === statusOption}
                  className="rider-step-pill"
                  data-selected={selectedNextStatus === statusOption ? "true" : "false"}
                  data-tone={FAILURE_STATUSES.has(statusOption) ? "danger" : "normal"}
                  onClick={() => setSelectedNextStatus(statusOption)}
                  type="button"
                >
                  {STATUS_BUTTON_LABELS[statusOption] || formatShipmentStatus(statusOption)}
                </button>
              ))}
            </div>

            <input name="nextStatus" type="hidden" value={selectedNextStatus} />

            {needsQuantity ? (
              <Input
                defaultValue={String(shipment.packageQuantity || 1)}
                hint={`Expected packages: ${shipment.packageQuantity}`}
                id="collectedQuantity"
                label="Collected package count"
                max={500}
                min={1}
                name="collectedQuantity"
                required
                type="number"
              />
            ) : null}

            {needsRecipient ? (
              <Input
                defaultValue={shipment.deliveryContactName || shipment.customerName}
                id="recipientName"
                label="Recipient name"
                name="recipientName"
                placeholder="Full name of recipient accepting delivery"
                required
              />
            ) : null}

            {needsFailureReason ? (
              <Input
                id="failureReason"
                label="Reason"
                name="failureReason"
                placeholder="Describe why pickup or delivery could not proceed"
                required
              />
            ) : null}

            <div className="field">
              <label htmlFor="transition-notes">Step notes (optional)</label>
              <textarea
                id="transition-notes"
                name="notes"
                placeholder="Gate code verified, handed to reception, condition notes..."
                rows={2}
              />
            </div>

            {transitionState?.error ? (
              <FormMessage variant="error">{transitionState.error}</FormMessage>
            ) : null}
            {transitionState?.success ? (
              <FormMessage variant="success">{transitionState.success}</FormMessage>
            ) : null}

            <Button
              loading={isTransitionPending}
              loadingText="Updating status..."
              type="submit"
              variant={FAILURE_STATUSES.has(selectedNextStatus) ? "secondary" : "primary"}
            >
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>
                {STATUS_BUTTON_LABELS[selectedNextStatus] ||
                  formatShipmentStatus(selectedNextStatus)}
              </span>
            </Button>
          </form>
        )}
      </Card>

      <Card as="section" title="Delivery Proof & Evidence">
        <form className="rider-proof-form" onSubmit={handleProofUpload}>
          <Select
            id="evidenceType"
            label="Proof type"
            name="evidenceType"
            onChange={(e) => setUploadEvidenceType(e.target.value)}
            value={uploadEvidenceType}
          >
            <option value="PICKUP_PHOTO">Pickup photo</option>
            <option value="DELIVERY_PHOTO">Delivery photo</option>
            <option value="RECIPIENT_SIGNATURE">Recipient signature</option>
            <option value="INCIDENT_PHOTO">Incident photo</option>
          </Select>

          {uploadEvidenceType === "RECIPIENT_SIGNATURE" ? (
            <SignaturePad onChange={setSignatureDataUrl} />
          ) : (
            <div className="field">
              <label htmlFor="proofFile">Photo (PNG, JPEG, or WebP, max 1.5 MB)</label>
              <input
                accept="image/png,image/jpeg,image/webp"
                id="proofFile"
                name="proofFile"
                type="file"
              />
            </div>
          )}

          <Input
            id="uploadNotes"
            label="Evidence note (optional)"
            name="uploadNotes"
            onChange={(e) => setUploadNotes(e.target.value)}
            placeholder="Left at main dock, signed by store manager..."
            value={uploadNotes}
          />

          {uploadResult ? (
            <FormMessage variant={uploadResult.kind}>{uploadResult.text}</FormMessage>
          ) : null}

          <Button loading={uploadingProof} loadingText="Saving proof..." type="submit" variant="secondary">
            <Camera size={15} aria-hidden="true" />
            <span>Save evidence</span>
          </Button>
        </form>

        {evidenceItems.length > 0 ? (
          <div className="rider-evidence-grid">
            {evidenceItems.map((item) => (
              <div key={item.id} className="rider-evidence-item">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt={item.evidenceType.replaceAll("_", " ")}
                  src={`/api/rider/evidence/${item.id}?organizationId=${encodeURIComponent(organizationId)}`}
                />
                <div className="rider-evidence-item__meta">
                  <strong>{item.evidenceType.replaceAll("_", " ")}</strong>
                  <span>{new Date(item.createdAt).toLocaleString()}</span>
                  {item.notes ? <span>{item.notes}</span> : null}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="admin-subtext">No proof uploaded for this shipment yet.</p>
        )}
      </Card>

      <Card as="section" title="Report Operational Issue">
        <form action={incidentAction} className="rider-incident-form">
          <input name="organizationId" type="hidden" value={organizationId} />
          <input name="shipmentId" type="hidden" value={shipment.id} />

          <Select defaultValue="CUSTOMER_UNAVAILABLE" id="incident-category" label="Issue category" name="category">
            {INCIDENT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {INCIDENT_CATEGORY_LABELS[category] || category}
              </option>
            ))}
          </Select>

          <Input
            id="incident-reason"
            label="Summary"
            name="reason"
            placeholder="Brief description of the problem"
            required
          />

          <div className="field">
            <label htmlFor="incident-notes">Additional context (optional)</label>
            <textarea
              id="incident-notes"
              name="notes"
              placeholder="Contact attempts, gate security details, vehicle warning..."
              rows={2}
            />
          </div>

          {incidentState?.error ? (
            <FormMessage variant="error">{incidentState.error}</FormMessage>
          ) : null}
          {incidentState?.success ? (
            <FormMessage variant="success">{incidentState.success}</FormMessage>
          ) : null}

          <Button loading={isIncidentPending} loadingText="Sending report..." type="submit" variant="secondary">
            <AlertTriangle size={15} aria-hidden="true" />
            <span>Report problem to dispatch</span>
          </Button>
        </form>

        {shipment.incidents?.length > 0 ? (
          <ul className="rider-timeline">
            {shipment.incidents.map((incident) => (
              <li key={incident.id}>
                <div className="rider-timeline__head">
                  <strong>{INCIDENT_CATEGORY_LABELS[incident.category] || incident.category}</strong>
                  <Badge status={incident.status} variant="status">
                    {incident.status}
                  </Badge>
                </div>
                <p>{incident.reason}</p>
                {incident.resolutionNotes ? (
                  <p className="admin-subtext">Resolution: {incident.resolutionNotes}</p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
      </Card>

      <Card as="section" title="Dispatcher Communication">
        {shipment.messages?.length > 0 ? (
          <ul className="rider-message-list">
            {shipment.messages.map((msg) => (
              <li key={msg.id} className="rider-message-item" data-urgent={msg.isUrgent ? "true" : "false"}>
                <div className="rider-message-item__head">
                  <strong>{msg.sender?.name || msg.sender?.email}</strong>
                  <span>
                    {msg.isUrgent ? "URGENT • " : ""}
                    {new Date(msg.createdAt).toLocaleString()}
                  </span>
                </div>
                <p>{msg.body}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="admin-subtext">No dispatcher messages on this shipment yet.</p>
        )}

        <form action={messageAction} className="rider-message-form">
          <input name="organizationId" type="hidden" value={organizationId} />
          <input name="shipmentId" type="hidden" value={shipment.id} />

          {dispatchContacts?.length > 0 ? (
            <Select id="dispatch-recipient" label="Recipient dispatcher" name="recipientUserId">
              <option value="">All organization dispatchers</option>
              {dispatchContacts.map((c) => (
                <option key={c.user.id} value={c.user.id}>
                  {c.user.name || c.user.email} ({c.role})
                </option>
              ))}
            </Select>
          ) : null}

          <div className="field">
            <label htmlFor="shipment-message-body">Message</label>
            <textarea
              id="shipment-message-body"
              name="body"
              placeholder="Ask dispatch for alternate contact, dock access, or routing..."
              required
              rows={2}
            />
          </div>

          <label className="rider-checkbox-row">
            <input name="isUrgent" type="checkbox" value="true" />
            <span>Mark as urgent operational message</span>
          </label>

          {messageState?.error ? (
            <FormMessage variant="error">{messageState.error}</FormMessage>
          ) : null}
          {messageState?.success ? (
            <FormMessage variant="success">{messageState.success}</FormMessage>
          ) : null}

          <Button loading={isMessagePending} loadingText="Sending..." type="submit" variant="secondary">
            <MessageSquare size={15} aria-hidden="true" />
            <span>Send to dispatch</span>
            <Send size={13} aria-hidden="true" />
          </Button>
        </form>
      </Card>
    </div>
  );
}
