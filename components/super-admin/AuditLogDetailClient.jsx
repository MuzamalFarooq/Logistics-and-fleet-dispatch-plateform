"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/shared/Button";

export function AuditLogDetailClient({ entry }) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <>
      <Button
        className="admin-button--compact"
        onClick={() => setOpen(true)}
        type="button"
        variant="secondary"
      >
        Inspect
      </Button>

      <dialog
        ref={dialogRef}
        className="admin-dialog admin-dialog--wide"
        aria-labelledby={`audit-dialog-title-${entry.id}`}
        onCancel={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
      >
        <div className="admin-dialog__form">
          <div className="admin-dialog__header">
            <h2 id={`audit-dialog-title-${entry.id}`}>{entry.action}</h2>
            <button
              aria-label="Close event details"
              className="admin-icon-button"
              onClick={() => setOpen(false)}
              type="button"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <dl className="admin-detail-list">
            <div>
              <dt>Event ID</dt>
              <dd>{entry.id}</dd>
            </div>
            <div>
              <dt>Actor</dt>
              <dd>
                {entry.actorUser
                  ? `${entry.actorUser.name || entry.actorUser.email} (${entry.actorUser.email})`
                  : "System"}
              </dd>
            </div>
            <div>
              <dt>Target entity</dt>
              <dd>
                {entry.entityType}
                {entry.entityId ? ` (${entry.entityId})` : ""}
              </dd>
            </div>
            <div>
              <dt>Organization</dt>
              <dd>{entry.organization ? entry.organization.name : "Platform-wide"}</dd>
            </div>
            <div>
              <dt>Reason</dt>
              <dd>{entry.reason || "None recorded"}</dd>
            </div>
            <div>
              <dt>Hashed client IP</dt>
              <dd>{entry.ipHash || "Not recorded"}</dd>
            </div>
            <div>
              <dt>Timestamp</dt>
              <dd>{new Date(entry.createdAt).toISOString()}</dd>
            </div>
          </dl>

          {entry.metadata ? (
            <div className="field">
              <span className="admin-code-label">Recorded state metadata</span>
              <pre className="admin-json-block">
                {JSON.stringify(entry.metadata, null, 2)}
              </pre>
            </div>
          ) : null}

          <div className="admin-dialog__actions">
            <Button onClick={() => setOpen(false)} type="button" variant="secondary">
              Close
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}
