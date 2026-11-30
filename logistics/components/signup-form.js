"use client";

import Link from "next/link";
import { useState } from "react";
import { registrationFormSchema } from "@/lib/auth-validation.mjs";

export function SignupForm() {
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [status, setStatus] = useState({ kind: "idle", message: "" });
  const [isPending, setIsPending] = useState(false);

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const parsed = registrationFormSchema.safeParse(values);

    if (!parsed.success) {
      setStatus({
        kind: "error",
        message: parsed.error.issues[0]?.message || "Check the information entered.",
      });
      return;
    }

    setIsPending(true);
    setStatus({ kind: "loading", message: "Creating your account…" });

    let response;

    try {
      response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: parsed.data.name,
          email: parsed.data.email,
          password: parsed.data.password,
        }),
      });
    } catch {
      setStatus({
        kind: "error",
        message: "Registration could not be completed. Check your connection and try again.",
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
        message: result.error || "Registration could not be completed. Please try again.",
      });
      setIsPending(false);
      return;
    }

    setStatus({ kind: "success", message: result.message });
    setIsPending(false);
  }

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      {status.kind === "success" ? (
        <div className="auth-success-panel" role="status">
          <strong>Check your inbox</strong>
          <p>{status.message}</p>
        </div>
      ) : (
        <>
          <div className="field">
            <label htmlFor="signup-name">Full name</label>
            <input
              autoComplete="name"
              disabled={isPending}
              id="signup-name"
              maxLength={120}
              minLength={2}
              name="name"
              onChange={updateField}
              required
              value={values.name}
            />
          </div>
          <div className="field">
            <label htmlFor="signup-email">Email address</label>
            <input
              autoComplete="email"
              disabled={isPending}
              id="signup-email"
              maxLength={320}
              name="email"
              onChange={updateField}
              required
              type="email"
              value={values.email}
            />
          </div>
          <div className="field">
            <label htmlFor="signup-password">Password</label>
            <div className="password-input-wrap">
              <input
                autoComplete="new-password"
                disabled={isPending}
                id="signup-password"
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
                disabled={isPending}
                onClick={() => setShowPassword((visible) => !visible)}
                type="button"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <span className="field-hint">Use at least 12 characters.</span>
          </div>
          <div className="field">
            <label htmlFor="signup-confirm-password">Confirm password</label>
            <div className="password-input-wrap">
              <input
                autoComplete="new-password"
                disabled={isPending}
                id="signup-confirm-password"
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
                disabled={isPending}
                onClick={() => setShowConfirmation((visible) => !visible)}
                type="button"
              >
                {showConfirmation ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          <button className="button button-wide" disabled={isPending} type="submit">
            {isPending ? "Creating account…" : "Create account"}
          </button>
          <p
            className="form-message"
            data-kind={status.kind === "idle" || status.kind === "loading" ? "" : status.kind}
            role="status"
            aria-live="polite"
          >
            {status.message}
          </p>
        </>
      )}
      <p className="auth-footnote">
        Already have an account? <Link className="auth-inline-link" href="/login">Sign in</Link>
      </p>
    </form>
  );
}
