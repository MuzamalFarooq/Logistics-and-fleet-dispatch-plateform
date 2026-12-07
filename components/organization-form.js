"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createOrganizationAction } from "@/app/actions/organizations";
import { Button } from "@/components/shared/Button";
import { FormMessage } from "@/components/ui/FormMessage";
import { Input } from "@/components/ui/Input";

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
      <Input
        autoComplete="organization"
        disabled={isPending}
        id="organization-name"
        label="Organization name"
        maxLength={120}
        minLength={2}
        name="name"
        required
      />
      <Button
        loading={isPending}
        loadingText="Creating workspace…"
        type="submit"
        wide
      >
        Create workspace
      </Button>
      <FormMessage
        kind={state.error ? "error" : "success"}
        message={state.error || ""}
      />
    </form>
  );
}
