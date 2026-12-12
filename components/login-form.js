"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { Button } from "@/components/shared/Button";
import { FormMessage } from "@/components/ui/FormMessage";
import { Input, PasswordInput } from "@/components/ui/Input";
import { getSafeCallbackUrl } from "@/lib/auth-redirects.mjs";
import { loginSchema } from "@/lib/auth-validation.mjs";

export function LoginForm({ callbackUrl, notice }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

      window.location.assign(getSafeCallbackUrl(callbackUrl));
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
      <Input
        autoComplete="email"
        disabled={isPending}
        id="signin-email"
        label="Email address"
        maxLength={320}
        name="email"
        onChange={(event) => setEmail(event.target.value)}
        required
        type="email"
        value={email}
      />
      <PasswordInput
        autoComplete="current-password"
        disabled={isPending}
        id="signin-password"
        label="Password"
        labelAction={
          <Link className="auth-inline-link" href="/forgot-password">
            Forgot password?
          </Link>
        }
        maxLength={72}
        name="password"
        onChange={(event) => setPassword(event.target.value)}
        required
        value={password}
      />
      <Button loading={isPending} loadingText="Signing in…" type="submit" wide>
        Sign in
      </Button>
      <FormMessage kind={status.kind} message={status.message} />
    </form>
  );
}
