"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/shared/Button";
import { FormMessage } from "@/components/ui/FormMessage";

export function VerifyEmailForm({ token }) {
  const [isPending, setIsPending] = useState(false);
  const [status, setStatus] = useState(
    token
      ? { kind: "idle", message: "" }
      : { kind: "error", message: "This verification link is invalid or has expired." },
  );

  async function handleSubmit(event) {
    event.preventDefault();
    setIsPending(true);
    setStatus({ kind: "loading", message: "Verifying your email…" });

    let response;

    try {
      response = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
    } catch {
      setStatus({
        kind: "error",
        message: "Email verification could not be completed. Check your connection and try again.",
      });
      setIsPending(false);
      return;
    }

    let result;

    try {
      result = await response.json();
    } catch {
      setStatus({
        kind: "error",
        message: "The server returned an unexpected response. Please try again.",
      });
      setIsPending(false);
      return;
    }

    setStatus(
      response.ok
        ? { kind: "success", message: result.message }
        : { kind: "error", message: result.error || "This verification link is invalid or has expired." },
    );
    setIsPending(false);
  }

  if (status.kind === "success") {
    return (
      <div className="form-stack">
        <FormMessage kind="success" message={status.message} />
        <Button href="/login" wide>
          Continue to sign in
        </Button>
      </div>
    );
  }

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <Button
        disabled={!token}
        loading={isPending}
        loadingText="Verifying email…"
        type="submit"
        wide
      >
        Verify email address
      </Button>
      <FormMessage kind={status.kind} message={status.message} />
      <p className="auth-footnote">
        Already verified? <Link className="auth-inline-link" href="/login">Sign in</Link>
      </p>
    </form>
  );
}
