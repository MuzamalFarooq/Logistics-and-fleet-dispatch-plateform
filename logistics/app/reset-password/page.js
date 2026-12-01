import { Suspense } from "react";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { ResetPasswordForm } from "@/components/reset-password-form";
import { LoadingSurface } from "@/components/shared/LoadingSurface";

export const metadata = {
  title: "Set a new password",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage({ searchParams }) {
  return (
    <Suspense fallback={<LoadingSurface label="Loading password reset" />}>
      <ResetPasswordContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ResetPasswordContent({ searchParams }) {
  const query = await searchParams;
  const token = typeof query?.token === "string" ? query.token : "";

  return (
    <AuthLayout
      description="Use a unique password to keep your workspace secure."
      panelDescription="Your reset link can only be used once."
      panelTitle="Set a new password"
      panelTitleId="new-password-heading"
      title="Choose a new password."
      titleId="new-password-title"
    >
      <ResetPasswordForm token={token} />
    </AuthLayout>
  );
}
