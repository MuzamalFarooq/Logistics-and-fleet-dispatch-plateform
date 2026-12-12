"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createInvitationAction } from "@/app/actions/invitations";
import { Button } from "@/components/shared/Button";
import { FormMessage } from "@/components/ui/FormMessage";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

const initialState = {};

const roleOptions = [
  { value: "ADMIN", label: "Admin" },
  { value: "DISPATCHER", label: "Dispatcher" },
  { value: "RIDER", label: "Rider" },
  { value: "DRIVER", label: "Driver" },
  { value: "VIEWER", label: "Viewer" },
];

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
      <Input
        autoComplete="email"
        disabled={isPending}
        id="invite-email"
        label="Email address"
        maxLength={320}
        name="email"
        required
        type="email"
      />
      <Select
        defaultValue="VIEWER"
        disabled={isPending}
        hint="Owners and admins can invite members and manage access."
        id="invite-role"
        label="Workspace role"
        name="role"
        options={roleOptions}
      />
      <Button loading={isPending} loadingText="Sending invitation…" type="submit">
        Send invitation
      </Button>
      <FormMessage
        kind={state.error ? "error" : state.success ? "success" : "idle"}
        message={state.error || state.success || ""}
      />
    </form>
  );
}
