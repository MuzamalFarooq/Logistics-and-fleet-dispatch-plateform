import { LoginForm } from "@/components/login-form";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = {
  title: "Sign in",
};

function getCallbackUrl(value) {
  if (typeof value !== "string") {
    return "/dashboard";
  }

  if (/^\/invite\/[A-Za-z0-9_-]{43}$/.test(value)) {
    return value;
  }

  return "/dashboard";
}

export default function LoginPage({ searchParams }) {
  return (
    <Suspense fallback={<div className="loading-surface" aria-label="Loading sign in" />}>
      <LoginPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginPageContent({ searchParams }) {
  const query = await searchParams;
  const callbackUrl = getCallbackUrl(query?.callbackUrl);

  return (
    <main className="auth-page">
      <section className="auth-copy" aria-labelledby="login-title">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">
            F
          </span>
          <span>Fleet operations</span>
        </Link>
        <h1 id="login-title">A clearer place to run your fleet.</h1>
        <p>
          Bring your operations team into one workspace and give each person the
          access they need.
        </p>
        <div className="auth-aside-note">
          <strong>Simple access.</strong>
          <span>Sign in with a one-time link sent to your email.</span>
        </div>
      </section>
      <section className="auth-panel" aria-labelledby="signin-heading">
        <h2 id="signin-heading">Sign in or create a workspace</h2>
        <p>Enter your work email to continue.</p>
        <LoginForm callbackUrl={callbackUrl} />
        <p className="auth-footnote">
          New here? After verifying your email, you can create a workspace and
          invite your team.
        </p>
      </section>
    </main>
  );
}
