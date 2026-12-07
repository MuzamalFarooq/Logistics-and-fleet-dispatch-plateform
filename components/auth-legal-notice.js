import Link from "next/link";

export function AuthLegalNotice({ mode = "login" }) {
  const actionText =
    mode === "signup"
      ? "Creating an account or continuing with Google Sign-In"
      : "Signing in or continuing with Google Sign-In";

  return (
    <p className="auth-legal-note">
      {actionText} is subject to CargoNex&rsquo;s{" "}
      <Link className="auth-inline-link" href="/terms-and-conditions">
        Terms &amp; Conditions
      </Link>{" "}
      and{" "}
      <Link className="auth-inline-link" href="/privacy-policy">
        Privacy Policy
      </Link>
      .
    </p>
  );
}
