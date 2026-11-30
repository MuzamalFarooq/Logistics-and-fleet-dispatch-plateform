"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { loginSchema } from "@/lib/auth-validation.mjs";

export function LoginForm({ callbackUrl, notice }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState(
    notice || { kind: "idle", message: "" },
  );

  async function handleSubmit(event) {
    event.preventDefault();
    const parsed = loginSchema.safeParse({ email, password });

    if (!parsed.success) {
      setStatus({
        kind: "error",
        message: parsed.error.issues[0]?.message || "Check your email and password.",
      });
      return;
    }

    setStatus({ kind: "loading", message: "Signing you in…" });

    try {
      const result = await signIn("credentials", {
        email: parsed.data.email,
        password: parsed.data.password,
        callbackUrl,
        redirect: false,
      });

      if (!result?.ok || !result.url) {
        setStatus({
          kind: "error",
          message: "Invalid email or password. If this is an older account, reset your password first.",
        });
        return;
      }

      window.location.assign(result.url);
    } catch {
      setStatus({
        kind: "error",
        message: "Sign-in could not be completed. Check your connection and try again.",
      });
    }
  }

  const isPending = status.kind === "loading";

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="signin-email">Email address</label>
        <input
          autoComplete="email"
          disabled={isPending}
          id="signin-email"
          maxLength={320}
          name="email"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
      </div>
      <div className="field">
        <div className="field-heading">
          <label htmlFor="signin-password">Password</label>
          <Link className="auth-inline-link" href="/forgot-password">
            Forgot password?
          </Link>
        </div>
        <div className="password-input-wrap">
          <input
            autoComplete="current-password"
            disabled={isPending}
            id="signin-password"
            maxLength={72}
            name="password"
            onChange={(event) => setPassword(event.target.value)}
            required
            type={showPassword ? "text" : "password"}
            value={password}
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
      </div>
      <button className="button button-wide" disabled={isPending} type="submit">
        {isPending ? "Signing in…" : "Sign in"}
      </button>
      <p
        className="form-message"
        data-kind={status.kind === "idle" || status.kind === "loading" ? "" : status.kind}
        role="status"
        aria-live="polite"
      >
        {status.message}
      </p>
    </form>
  );
}
