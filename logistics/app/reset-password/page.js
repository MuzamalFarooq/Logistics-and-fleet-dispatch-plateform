import { ResetPasswordForm } from "@/components/reset-password-form";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = {
  title: "Set a new password",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage({ searchParams }) {
  return (
    <Suspense fallback={<div className="surface-panel loading-surface" aria-label="Loading password reset" />}>
      <ResetPasswordContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ResetPasswordContent({ searchParams }) {
  const query = await searchParams;
  const token = typeof query?.token === "string" ? query.token : "";

  return (
    <main className="auth-page">
      <section className="auth-copy" aria-labelledby="new-password-title">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">F</span>
          <span>Fleet operations</span>
        </Link>
        <h1 id="new-password-title">Choose a new password.</h1>
        <p>Use a unique password to keep your workspace secure.</p>
      </section>
      <section className="surface-panel auth-panel" aria-labelledby="new-password-heading">
        <h2 id="new-password-heading">Set a new password</h2>
        <p>Your reset link can only be used once.</p>
        <ResetPasswordForm token={token} />
      </section>
    </main>
  );
}
