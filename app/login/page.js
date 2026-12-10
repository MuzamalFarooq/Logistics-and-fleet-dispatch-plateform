import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getServerSession } from "next-auth";
import { AuthLegalNotice } from "@/components/auth-legal-notice";
import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { LoginForm } from "@/components/login-form";
import { LoadingSurface } from "@/components/shared/LoadingSurface";
import { authOptions } from "@/lib/auth";
import { getSafeCallbackUrl } from "@/lib/auth-redirects.mjs";
import { isPlatformAdminRole } from "@/lib/super-admin-policy.mjs";

export const metadata = {
  title: "Sign in",
};

export default function LoginPage({ searchParams }) {
  return (
    <Suspense fallback={<LoadingSurface label="Loading sign in" />}>
      <LoginPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginPageContent({ searchParams }) {
  const query = await searchParams;
  const session = await getServerSession(authOptions);

  if (session?.user?.id && !query?.error && isPlatformAdminRole(session.user.platformRole)) {
    redirect("/super-admin");
  }

  const callbackUrl = getSafeCallbackUrl(query?.callbackUrl);
  const notice =
    query?.verified === "1"
      ? { kind: "success", message: "Your email is verified. Sign in to continue." }
      : query?.reset === "1"
        ? { kind: "success", message: "Your password was updated. Sign in with your new password." }
        : query?.error
          ? { kind: "error", message: "Sign-in could not be completed. Check your details and try again." }
          : undefined;

  return (
    <AuthLayout
      asideText="Sign in securely with your password or Google account."
      asideTitle="Simple access."
      description="Bring your operations team into one workspace and give each person the access they need."
      footnote={
        <>
          New to Fleet Operations?{" "}
          <Link className="auth-inline-link" href="/signup">
            Create an account
          </Link>
        </>
      }
      panelDescription="Sign in to your Fleet Operations workspace."
      panelTitle="Welcome back"
      panelTitleId="signin-heading"
      title="A clearer place to run your fleet."
      titleId="login-title"
    >
      <LoginForm callbackUrl={callbackUrl} notice={notice} />
      <div className="auth-divider"><span>or</span></div>
      <GoogleSignInButton callbackUrl={callbackUrl} />
      <AuthLegalNotice mode="login" />
    </AuthLayout>
  );
}
