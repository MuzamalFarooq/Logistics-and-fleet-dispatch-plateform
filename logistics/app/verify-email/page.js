import { Suspense } from "react";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { LoadingSurface } from "@/components/shared/LoadingSurface";
import { VerifyEmailForm } from "@/components/verify-email-form";

export const metadata = {
  title: "Verify your email",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export default function VerifyEmailPage({ searchParams }) {
  return (
    <Suspense fallback={<LoadingSurface label="Loading email verification" />}>
      <VerifyEmailContent searchParams={searchParams} />
    </Suspense>
  );
}

async function VerifyEmailContent({ searchParams }) {
  const query = await searchParams;
  const token = typeof query?.token === "string" ? query.token : "";

  return (
    <AuthLayout
      description="Verify your email address to activate your Fleet Operations account."
      panelDescription="This confirmation link expires after 24 hours."
      panelTitle="Verify your email"
      panelTitleId="verify-email-heading"
      title="One last step."
      titleId="verify-email-title"
    >
      <VerifyEmailForm token={token} />
    </AuthLayout>
  );
}
