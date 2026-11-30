"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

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
      <button
        className="button button-secondary button-wide google-button"
        disabled={isPending}
        onClick={handleSignIn}
        type="button"
      >
        <span aria-hidden="true" className="google-mark">G</span>
        {isPending ? "Connecting to Google…" : "Continue with Google"}
      </button>
      <p
        className="form-message"
        data-kind={error ? "error" : ""}
        role="status"
        aria-live="polite"
      >
        {error}
      </p>
    </div>
  );
}
