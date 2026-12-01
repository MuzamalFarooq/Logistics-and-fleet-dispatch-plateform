"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/shared/Button";

export function SwitchAccountButton({ callbackUrl }) {
  return (
    <Button
      onClick={() =>
        signOut({
          callbackUrl: `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`,
        })
      }
      variant="secondary"
    >
      Switch account
    </Button>
  );
}
