"use client";

import { CheckCircle2, AlertCircle, X } from "lucide-react";

export function AdminToast({ kind = "success", message, onDismiss }) {
  if (!message) {
    return null;
  }

  return (
    <div
      className="admin-toast"
      data-kind={kind === "error" ? "error" : "success"}
      role="status"
      aria-live="polite"
    >
      <span className="admin-toast__icon" aria-hidden="true">
        {kind === "error" ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
      </span>
      <span className="admin-toast__text">{message}</span>
      {onDismiss ? (
        <button
          aria-label="Dismiss notification"
          className="admin-toast__close"
          onClick={onDismiss}
          type="button"
        >
          <X size={16} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
