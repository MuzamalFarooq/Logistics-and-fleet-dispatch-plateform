"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createOrganizationAction } from "@/app/actions/organizations";

const initialState = {};

export function OrganizationForm() {
  const [state, formAction, isPending] = useActionState(
    createOrganizationAction,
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
      <div className="field">
        <label htmlFor="organization-name">Organization name</label>
        <input
          autoComplete="organization"
          disabled={isPending}
          id="organization-name"
          maxLength={120}
          minLength={2}
          name="name"
          required
        />
      </div>
      <button className="button button-wide" disabled={isPending} type="submit">
        {isPending ? "Creating workspace…" : "Create workspace"}
      </button>
      <p
        className="form-message"
        data-kind={state.error ? "error" : "success"}
        role="status"
        aria-live="polite"
      >
        {state.error || ""}
      </p>
    </form>
  );
}
