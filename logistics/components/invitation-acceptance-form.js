"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { acceptInvitationAction } from "@/app/actions/invitations";

const initialState = {};

export function InvitationAcceptanceForm({ token }) {
  const [state, formAction, isPending] = useActionState(
    acceptInvitationAction,
    initialState,
  );
  const router = useRouter();

  useEffect(() => {
    if (state.organizationId) {
      router.replace(
        `/dashboard?organizationId=${encodeURIComponent(state.organizationId)}`,
      );
    }
  }, [router, state.organizationId]);

  return (
    <form action={formAction} className="form-stack">
      <input name="token" type="hidden" value={token} />
      <button className="button" disabled={isPending} type="submit">
        {isPending ? "Joining workspace…" : "Accept invitation"}
      </button>
      <p
        className="form-message"
        data-kind={state.error ? "error" : ""}
        role="status"
        aria-live="polite"
      >
        {state.error || ""}
      </p>
    </form>
  );
}
