"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/shared/Button";

export function ConfirmActionDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  confirmVariant = "primary",
  requireReason = false,
  reasonLabel = "Reason",
  reasonPlaceholder = "Explain why this administrative action is being taken…",
  isPending = false,
  onCancel,
  onConfirm,
}) {
  const [reason, setReason] = useState("");
  const [validationError, setValidationError] = useState("");
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  function handleClose() {
    setReason("");
    setValidationError("");
    onCancel();
  }

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = reason.trim();

    if (requireReason && trimmed.length < 5) {
      setValidationError("Please enter a reason of at least 5 characters.");
      return;
    }

    setReason("");
    setValidationError("");
    onConfirm(trimmed);
  }

  return (
    <dialog
      ref={dialogRef}
      className="admin-dialog"
      aria-labelledby="confirm-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!isPending) {
          handleClose();
        }
      }}
    >
      <form className="admin-dialog__form" onSubmit={handleSubmit}>
        <div className="admin-dialog__header">
          <h2 id="confirm-dialog-title">{title}</h2>
          <button
            aria-label="Close dialog"
            className="admin-icon-button"
            disabled={isPending}
            onClick={handleClose}
            type="button"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <p className="admin-dialog__description">{description}</p>

        {requireReason ? (
          <div className="field">
            <label htmlFor="admin-action-reason">{reasonLabel}</label>
            <textarea
              id="admin-action-reason"
              className="admin-textarea"
              disabled={isPending}
              maxLength={1000}
              onChange={(event) => setReason(event.target.value)}
              placeholder={reasonPlaceholder}
              required
              rows={3}
              value={reason}
            />
            {validationError ? (
              <span className="admin-field-error" role="alert">
                {validationError}
              </span>
            ) : null}
          </div>
        ) : null}

        <div className="admin-dialog__actions">
          <Button
            disabled={isPending}
            onClick={handleClose}
            type="button"
            variant="secondary"
          >
            Cancel
          </Button>
          <Button
            className={confirmVariant === "danger" ? "admin-button--danger" : ""}
            loading={isPending}
            loadingText="Applying…"
            type="submit"
          >
            {confirmLabel}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
