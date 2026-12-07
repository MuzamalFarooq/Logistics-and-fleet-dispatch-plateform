"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/shared/Button";
import { FormMessage } from "@/components/ui/FormMessage";
import { PasswordInput } from "@/components/ui/Input";
import { resetPasswordFormSchema } from "@/lib/auth-validation.mjs";

export function ResetPasswordForm({ token }) {
  const [values, setValues] = useState({ password: "", confirmPassword: "" });
  const [status, setStatus] = useState(
    token
      ? { kind: "idle", message: "" }
      : { kind: "error", message: "This password reset link is invalid or has expired." },
  );
  const [isPending, setIsPending] = useState(false);

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const parsed = resetPasswordFormSchema.safeParse({ ...values, token });

    if (!parsed.success) {
      setStatus({
        kind: "error",
        message: parsed.error.issues[0]?.message || "Check your new password.",
      });
      return;
    }

    setIsPending(true);
    setStatus({ kind: "loading", message: "Updating your password…" });

    let response;

    try {
      response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: parsed.data.password }),
      });
    } catch {
      setStatus({
        kind: "error",
        message: "Your password could not be updated. Check your connection and try again.",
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

    if (!response.ok) {
      setStatus({
        kind: "error",
        message: result.error || "This password reset link is invalid or has expired.",
      });
      setIsPending(false);
      return;
    }

    setStatus({ kind: "success", message: result.message });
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
      <PasswordInput
        autoComplete="new-password"
        disabled={isPending || !token}
        hint="Use at least 12 characters."
        id="new-password"
        label="New password"
        maxLength={72}
        minLength={12}
        name="password"
        onChange={updateField}
        required
        value={values.password}
      />
      <PasswordInput
        autoComplete="new-password"
        disabled={isPending || !token}
        hideLabel="Hide password confirmation"
        id="confirm-new-password"
        label="Confirm new password"
        maxLength={72}
        name="confirmPassword"
        onChange={updateField}
        required
        showLabel="Show password confirmation"
        value={values.confirmPassword}
      />
      <Button
        disabled={!token}
        loading={isPending}
        loadingText="Updating password…"
        type="submit"
        wide
      >
        Set new password
      </Button>
      <FormMessage kind={status.kind} message={status.message} />
      <p className="auth-footnote">
        Need a fresh link? <Link className="auth-inline-link" href="/forgot-password">Request another reset</Link>
      </p>
    </form>
  );
}
