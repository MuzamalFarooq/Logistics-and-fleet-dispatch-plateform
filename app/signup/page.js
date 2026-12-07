import { Suspense } from "react";
import { AuthLegalNotice } from "@/components/auth-legal-notice";
import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { LoadingSurface } from "@/components/shared/LoadingSurface";
import { SignupForm } from "@/components/signup-form";
import { getSafeCallbackUrl } from "@/lib/auth-redirects.mjs";

export const metadata = {
  title: "Create an account",
};

export default function SignupPage({ searchParams }) {
  return (
    <Suspense fallback={<LoadingSurface label="Loading sign up" />}>
      <SignupPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SignupPageContent({ searchParams }) {
  const query = await searchParams;
  const callbackUrl = getSafeCallbackUrl(query?.callbackUrl);

  return (
    <AuthLayout
      asideText="Start with one account, then invite the people who keep things moving."
      asideTitle="Built for your team."
      description="Create a secure workspace for your fleet team and give every person the access they need."
      panelDescription="Use your work email or continue with Google."
      panelTitle="Create your account"
      panelTitleId="create-account-heading"
      title="Bring your operation into focus."
      titleId="signup-title"
    >
      <SignupForm />
      <div className="auth-divider"><span>or</span></div>
      <GoogleSignInButton callbackUrl={callbackUrl} />
      <AuthLegalNotice mode="signup" />
    </AuthLayout>
  );
}
