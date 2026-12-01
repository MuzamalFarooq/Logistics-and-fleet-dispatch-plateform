"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { Button } from "@/components/shared/Button";
import { FormMessage } from "@/components/ui/FormMessage";

export function GoogleSignInButton({ callbackUrl }) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  async function handleSignIn() {
    setIsPending(true);
    setError("");

    try {
      const result = await signIn("google", {
        callbackUrl,
        redirect: false,
      });

      if (result?.error || !result?.url) {
        setError("Google sign-in is unavailable. Please try again or use your password.");
        setIsPending(false);
        return;
      }

      window.location.assign(result.url);
    } catch {
      setError("Google sign-in could not be completed. Check your connection and try again.");
      setIsPending(false);
    }
  }

  return (
    <div>
      <Button
        className="google-button"
        loading={isPending}
        loadingText="Connecting to Google…"
        onClick={handleSignIn}
        variant="secondary"
        wide
      >
        {!isPending ? (
          <span aria-hidden="true" className="google-mark">
            G
          </span>
        ) : null}
        {isPending ? "Connecting to Google…" : "Continue with Google"}
      </Button>
      <FormMessage kind={error ? "error" : "idle"} message={error} />
    </div>
  );
}
