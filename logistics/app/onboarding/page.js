import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { OrganizationForm } from "@/components/organization-form";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { getUserMemberships } from "@/lib/workspace";

export const metadata = {
  title: "Create a workspace",
};

export default function OnboardingPage() {
  return (
    <Suspense fallback={<div className="surface-panel loading-surface" aria-label="Loading setup" />}>
      <OnboardingContent />
    </Suspense>
  );
}

async function OnboardingContent() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const memberships = await getUserMemberships(session.user.id);

  if (memberships.length > 0) {
    redirect("/dashboard");
  }

  return (
    <main className="auth-page">
      <section className="auth-copy" aria-labelledby="onboarding-title">
        <Link className="brand" href="/dashboard">
          <span className="brand-mark" aria-hidden="true">
            F
          </span>
          <span>Fleet operations</span>
        </Link>
        <h1 id="onboarding-title">Start with your workspace.</h1>
        <p>
          Give your organization a name. You can invite your team after setup.
        </p>
      </section>
      <section className="surface-panel auth-panel" aria-labelledby="workspace-form-title">
        <h2 id="workspace-form-title">Create an organization</h2>
        <p>You’ll be the owner and can manage member access.</p>
        <OrganizationForm />
      </section>
    </main>
  );
}
