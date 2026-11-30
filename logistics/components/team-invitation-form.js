"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createInvitationAction } from "@/app/actions/invitations";

const initialState = {};

export function TeamInvitationForm({ organizationId }) {
  const [state, formAction, isPending] = useActionState(
    createInvitationAction,
    initialState,
  );
  const router = useRouter();

  useEffect(() => {
    if (state.successAt) {
      router.refresh();
    }
  }, [router, state.successAt]);

  return (
    <form action={formAction} className="form-stack">
      <input name="organizationId" type="hidden" value={organizationId} />
      <div className="field">
        <label htmlFor="invite-email">Email address</label>
        <input
          autoComplete="email"
          disabled={isPending}
          id="invite-email"
          maxLength={320}
          name="email"
          required
          type="email"
        />
      </div>
      <div className="field">
        <label htmlFor="invite-role">Workspace role</label>
        <select disabled={isPending} id="invite-role" name="role" defaultValue="VIEWER">
          <option value="ADMIN">Admin</option>
          <option value="DISPATCHER">Dispatcher</option>
          <option value="DRIVER">Driver</option>
          <option value="VIEWER">Viewer</option>
        </select>
        <span className="field-hint">
          Owners and admins can invite members and manage access.
        </span>
      </div>
      <button className="button" disabled={isPending} type="submit">
        {isPending ? "Sending invitation…" : "Send invitation"}
      </button>
      <p
        className="form-message"
        data-kind={state.error ? "error" : state.success ? "success" : ""}
        role="status"
        aria-live="polite"
      >
        {state.error || state.success || ""}
      </p>
    </form>
  );
}
