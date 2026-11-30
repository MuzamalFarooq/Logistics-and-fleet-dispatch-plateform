import { ForgotPasswordForm } from "@/components/forgot-password-form";
import Link from "next/link";

export const metadata = {
  title: "Forgot password",
};

export default function ForgotPasswordPage() {
  return (
    <main className="auth-page">
      <section className="auth-copy" aria-labelledby="forgot-password-title">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">F</span>
          <span>Fleet operations</span>
        </Link>
        <h1 id="forgot-password-title">Get back to work.</h1>
        <p>
          We’ll send a secure link to set or reset the password for your account.
        </p>
      </section>
      <section className="surface-panel auth-panel" aria-labelledby="forgot-password-heading">
        <h2 id="forgot-password-heading">Reset your password</h2>
        <p>Enter the email address associated with your account.</p>
        <ForgotPasswordForm />
      </section>
    </main>
  );
}
