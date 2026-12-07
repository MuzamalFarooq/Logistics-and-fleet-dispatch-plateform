"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/shared/Button";

export function SignOutButton() {
  return (
    <Button
      onClick={() => signOut({ callbackUrl: "/login" })}
      variant="sign-out"
    >
      Sign out
    </Button>
  );
}
