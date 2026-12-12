"use client";

import { useActionState } from "react";
import { updateRiderProfileAction } from "@/app/actions/rider";
import { Button } from "@/components/shared/Button";
import { FormMessage } from "@/components/ui/FormMessage";
import { Input } from "@/components/ui/Input";

export function RiderProfileForm({ organizationId, user, riderProfile }) {
  const [state, formAction, isPending] = useActionState(updateRiderProfileAction, null);

  return (
    <form action={formAction} className="rider-profile-form">
      <input name="organizationId" type="hidden" value={organizationId} />

      <Input
        defaultValue={user.name || ""}
        id="rider-name"
        label="Full name"
        name="name"
        required
      />

      <Input
        defaultValue={riderProfile.phone || ""}
        id="rider-phone"
        label="Phone number"
        name="phone"
        placeholder="+1 555 010 2020"
      />

      <Input
        defaultValue={riderProfile.licenseNumber || ""}
        id="rider-license"
        label="Driver license / permit number"
        name="licenseNumber"
      />

      <Input
        defaultValue={riderProfile.emergencyContact || ""}
        hint="Shared only with authorized organization dispatchers and administrators."
        id="rider-emergency"
        label="Emergency contact"
        name="emergencyContact"
        placeholder="Name and phone number"
      />

      {state?.error ? <FormMessage variant="error">{state.error}</FormMessage> : null}
      {state?.success ? <FormMessage variant="success">{state.success}</FormMessage> : null}

      <Button loading={isPending} loadingText="Saving profile..." type="submit" variant="primary">
        Save personal details
      </Button>
    </form>
  );
}
