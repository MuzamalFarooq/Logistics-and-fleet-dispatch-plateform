"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

export function LoginForm({ callbackUrl }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState({ kind: "idle", message: "" });

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus({ kind: "loading", message: "Sending your sign-in link…" });

    try {
      const result = await signIn("email", {
        email: email.trim().toLowerCase(),
        callbackUrl,
        redirect: false,
      });

      if (!result || result.error) {
        setStatus({
          kind: "error",
          message: "The sign-in link could not be sent. Check your email and try again.",
        });
        return;
      }

      setStatus({
        kind: "success",
        message: "If the address can receive email, a sign-in link is on its way.",
      });
    } catch {
      setStatus({
        kind: "error",
        message: "The sign-in link could not be sent. Check your connection and try again.",
      });
    }
  }

  const isPending = status.kind === "loading";

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="signin-email">Work email</label>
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
      <button className="button button-wide" disabled={isPending} type="submit">
        {isPending ? "Sending link…" : "Email me a sign-in link"}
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
