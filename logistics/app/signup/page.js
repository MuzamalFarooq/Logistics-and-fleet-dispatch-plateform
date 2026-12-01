import { AuthLegalNotice } from "@/components/auth-legal-notice";
import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { SignupForm } from "@/components/signup-form";
import { getSafeCallbackUrl } from "@/lib/auth-redirects.mjs";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = {
  title: "Create an account",
};

export default function SignupPage({ searchParams }) {
  return (
    <Suspense fallback={<div className="surface-panel loading-surface" aria-label="Loading sign up" />}>
      <SignupPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SignupPageContent({ searchParams }) {
  const query = await searchParams;
  const callbackUrl = getSafeCallbackUrl(query?.callbackUrl);

  return (
    <main className="auth-page">
      <section className="auth-copy" aria-labelledby="signup-title">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">F</span>
          <span>Fleet operations</span>
        </Link>
        <h1 id="signup-title">Bring your operation into focus.</h1>
        <p>
          Create a secure workspace for your fleet team and give every person
          the access they need.
        </p>
        <div className="auth-aside-note">
          <strong>Built for your team.</strong>
          <span>Start with one account, then invite the people who keep things moving.</span>
        </div>
      </section>
      <section className="surface-panel auth-panel" aria-labelledby="create-account-heading">
        <h2 id="create-account-heading">Create your account</h2>
        <p>Use your work email or continue with Google.</p>
        <SignupForm />
        <div className="auth-divider"><span>or</span></div>
        <GoogleSignInButton callbackUrl={callbackUrl} />
        <AuthLegalNotice mode="signup" />
      </section>
    </main>
  );
}
