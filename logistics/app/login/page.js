import { AuthLegalNotice } from "@/components/auth-legal-notice";
import { LoginForm } from "@/components/login-form";
import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { getSafeCallbackUrl } from "@/lib/auth-redirects.mjs";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = {
  title: "Sign in",
};

export default function LoginPage({ searchParams }) {
  return (
    <Suspense fallback={<div className="surface-panel loading-surface" aria-label="Loading sign in" />}>
      <LoginPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginPageContent({ searchParams }) {
  const query = await searchParams;
  const callbackUrl = getSafeCallbackUrl(query?.callbackUrl);
  const notice = query?.verified === "1"
    ? { kind: "success", message: "Your email is verified. Sign in to continue." }
    : query?.reset === "1"
      ? { kind: "success", message: "Your password was updated. Sign in with your new password." }
      : query?.error
        ? { kind: "error", message: "Sign-in could not be completed. Check your details and try again." }
        : undefined;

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
          <span>Sign in securely with your password or Google account.</span>
        </div>
      </section>
      <section className="surface-panel auth-panel" aria-labelledby="signin-heading">
        <h2 id="signin-heading">Welcome back</h2>
        <p>Sign in to your Fleet Operations workspace.</p>
        <LoginForm callbackUrl={callbackUrl} notice={notice} />
        <div className="auth-divider"><span>or</span></div>
        <GoogleSignInButton callbackUrl={callbackUrl} />
        <AuthLegalNotice mode="login" />
        <p className="auth-footnote">
          New to Fleet Operations? <Link className="auth-inline-link" href="/signup">Create an account</Link>
        </p>
      </section>
    </main>
  );
}
