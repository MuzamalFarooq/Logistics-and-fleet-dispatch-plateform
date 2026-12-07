"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/shared/Button";
import { FormMessage } from "@/components/ui/FormMessage";
import { Input, PasswordInput } from "@/components/ui/Input";
import { registrationFormSchema } from "@/lib/auth-validation.mjs";

export function SignupForm() {
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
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
          <Input
            autoComplete="name"
            disabled={isPending}
            id="signup-name"
            label="Full name"
            maxLength={120}
            minLength={2}
            name="name"
            onChange={updateField}
            required
            value={values.name}
          />
          <Input
            autoComplete="email"
            disabled={isPending}
            id="signup-email"
            label="Email address"
            maxLength={320}
            name="email"
            onChange={updateField}
            required
            type="email"
            value={values.email}
          />
          <PasswordInput
            autoComplete="new-password"
            disabled={isPending}
            hint="Use at least 12 characters."
            id="signup-password"
            label="Password"
            maxLength={72}
            minLength={12}
            name="password"
            onChange={updateField}
            required
            value={values.password}
          />
          <PasswordInput
            autoComplete="new-password"
            disabled={isPending}
            hideLabel="Hide password confirmation"
            id="signup-confirm-password"
            label="Confirm password"
            maxLength={72}
            name="confirmPassword"
            onChange={updateField}
            required
            showLabel="Show password confirmation"
            value={values.confirmPassword}
          />
          <Button
            loading={isPending}
            loadingText="Creating account…"
            type="submit"
            wide
          >
            Create account
          </Button>
          <FormMessage kind={status.kind} message={status.message} />
        </>
      )}
      <p className="auth-footnote">
        Already have an account? <Link className="auth-inline-link" href="/login">Sign in</Link>
      </p>
    </form>
  );
}
