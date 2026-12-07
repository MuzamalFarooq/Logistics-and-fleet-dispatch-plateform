"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { acceptInvitationAction } from "@/app/actions/invitations";
import { Button } from "@/components/shared/Button";
import { FormMessage } from "@/components/ui/FormMessage";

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
      <Button loading={isPending} loadingText="Joining workspace…" type="submit">
        Accept invitation
      </Button>
      <FormMessage
        kind={state.error ? "error" : "idle"}
        message={state.error || ""}
      />
    </form>
  );
}
