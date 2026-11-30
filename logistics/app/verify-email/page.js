import { VerifyEmailForm } from "@/components/verify-email-form";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = {
  title: "Verify your email",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export default function VerifyEmailPage({ searchParams }) {
  return (
    <Suspense fallback={<div className="surface-panel loading-surface" aria-label="Loading email verification" />}>
      <VerifyEmailContent searchParams={searchParams} />
    </Suspense>
  );
}

async function VerifyEmailContent({ searchParams }) {
  const query = await searchParams;
  const token = typeof query?.token === "string" ? query.token : "";

  return (
    <main className="auth-page">
      <section className="auth-copy" aria-labelledby="verify-email-title">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">F</span>
          <span>Fleet operations</span>
        </Link>
        <h1 id="verify-email-title">One last step.</h1>
        <p>Verify your email address to activate your Fleet Operations account.</p>
      </section>
      <section className="surface-panel auth-panel" aria-labelledby="verify-email-heading">
        <h2 id="verify-email-heading">Verify your email</h2>
        <p>This confirmation link expires after 24 hours.</p>
        <VerifyEmailForm token={token} />
      </section>
    </main>
  );
}
