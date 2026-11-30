"use client";

import Link from "next/link";
import { useState } from "react";
import { resetPasswordFormSchema } from "@/lib/auth-validation.mjs";

export function ResetPasswordForm({ token }) {
  const [values, setValues] = useState({ password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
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
        <p className="form-message" data-kind="success" role="status">
          {status.message}
        </p>
        <Link className="button button-wide" href="/login">Continue to sign in</Link>
      </div>
    );
  }

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="new-password">New password</label>
        <div className="password-input-wrap">
          <input
            autoComplete="new-password"
            disabled={isPending || !token}
            id="new-password"
            maxLength={72}
            minLength={12}
            name="password"
            onChange={updateField}
            required
            type={showPassword ? "text" : "password"}
            value={values.password}
          />
          <button
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="password-toggle"
            disabled={isPending || !token}
            onClick={() => setShowPassword((visible) => !visible)}
            type="button"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        <span className="field-hint">Use at least 12 characters.</span>
      </div>
      <div className="field">
        <label htmlFor="confirm-new-password">Confirm new password</label>
        <div className="password-input-wrap">
          <input
            autoComplete="new-password"
            disabled={isPending || !token}
            id="confirm-new-password"
            maxLength={72}
            name="confirmPassword"
            onChange={updateField}
            required
            type={showConfirmation ? "text" : "password"}
            value={values.confirmPassword}
          />
          <button
            aria-label={showConfirmation ? "Hide password confirmation" : "Show password confirmation"}
            className="password-toggle"
            disabled={isPending || !token}
            onClick={() => setShowConfirmation((visible) => !visible)}
            type="button"
          >
            {showConfirmation ? "Hide" : "Show"}
          </button>
        </div>
      </div>
      <button className="button button-wide" disabled={isPending || !token} type="submit">
        {isPending ? "Updating password…" : "Set new password"}
      </button>
      <p
        className="form-message"
        data-kind={status.kind === "idle" || status.kind === "loading" ? "" : status.kind}
        role="status"
        aria-live="polite"
      >
        {status.message}
      </p>
      <p className="auth-footnote">
        Need a fresh link? <Link className="auth-inline-link" href="/forgot-password">Request another reset</Link>
      </p>
    </form>
  );
}
