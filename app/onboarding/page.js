import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { OrganizationForm } from "@/components/organization-form";
import { LoadingSurface } from "@/components/shared/LoadingSurface";
import { authOptions } from "@/lib/auth";
import { getUserMemberships } from "@/lib/workspace";

export const metadata = {
  title: "Create a workspace",
};

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <LoadingSurface
          initialMessage="Preparing logistics workspace..."
          label="Loading setup"
          variant="fullscreen"
        />
      }
    >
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
    <AuthLayout
      brandHref="/dashboard"
      description="Give your organization a name. You can invite your team after setup."
      panelDescription="You’ll be the owner and can manage member access."
      panelTitle="Create an organization"
      panelTitleId="workspace-form-title"
      title="Start with your workspace."
      titleId="onboarding-title"
    >
      <OrganizationForm />
    </AuthLayout>
  );
}
