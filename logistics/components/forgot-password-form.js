"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/shared/Button";
import { FormMessage } from "@/components/ui/FormMessage";
import { Input } from "@/components/ui/Input";
import { forgotPasswordSchema } from "@/lib/auth-validation.mjs";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState({ kind: "idle", message: "" });
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const parsed = forgotPasswordSchema.safeParse({ email });

    if (!parsed.success) {
      setStatus({
        kind: "error",
        message: parsed.error.issues[0]?.message || "Enter a valid email address.",
      });
      return;
    }

    setIsPending(true);
    setStatus({ kind: "loading", message: "Sending request…" });

    let response;

    try {
      response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: parsed.data.email }),
      });
    } catch {
      setStatus({
        kind: "error",
        message: "Your request could not be completed. Check your connection and try again.",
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
        : { kind: "error", message: result.error || "The request could not be completed." },
    );
    setIsPending(false);
  }

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <Input
        autoComplete="email"
        disabled={isPending}
        id="reset-email"
        label="Email address"
        maxLength={320}
        onChange={(event) => setEmail(event.target.value)}
        required
        type="email"
        value={email}
      />
      <Button
        loading={isPending}
        loadingText="Sending request…"
        type="submit"
        wide
      >
        Send password reset link
      </Button>
      <FormMessage kind={status.kind} message={status.message} />
      <p className="auth-footnote">
        Remember your password? <Link className="auth-inline-link" href="/login">Back to sign in</Link>
      </p>
    </form>
  );
}
