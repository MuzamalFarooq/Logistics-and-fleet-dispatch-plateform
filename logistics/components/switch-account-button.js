"use client";

import { signOut } from "next-auth/react";

export function SwitchAccountButton({ callbackUrl }) {
  return (
    <button
      className="button button-secondary"
      onClick={() =>
        signOut({
          callbackUrl: `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`,
        })
      }
      type="button"
    >
      Switch account
    </button>
  );
}
