import { ForgotPasswordForm } from "@/components/forgot-password-form";
import { AuthLayout } from "@/components/layout/AuthLayout";

export const metadata = {
  title: "Forgot password",
};

export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      description="We’ll send a secure link to set or reset the password for your account."
      panelDescription="Enter the email address associated with your account."
      panelTitle="Reset your password"
      panelTitleId="forgot-password-heading"
      title="Get back to work."
      titleId="forgot-password-title"
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
