import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { OrganizationForm } from "@/components/organization-form";
import { LoadingSurface } from "@/components/shared/LoadingSurface";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isPlatformAdminRole } from "@/lib/super-admin-policy.mjs";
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

  if (isPlatformAdminRole(session.user.platformRole)) {
    redirect("/super-admin");
  }

  const [memberships, settings] = await Promise.all([
    getUserMemberships(session.user.id),
    prisma.platformSetting.findUnique({
      where: { id: "default" },
      select: {
        allowOrganizationRegistration: true,
        maintenanceMode: true,
      },
    }),
  ]);

  if (memberships.length > 0) {
    redirect("/dashboard");
  }

  if (settings?.maintenanceMode) {
    return (
      <AuthLayout
        brandHref="/"
        description="CargoNex is currently undergoing scheduled platform maintenance."
        panelDescription="Workspace creation is temporarily paused while maintenance is active."
        panelTitle="Maintenance in progress"
        panelTitleId="workspace-form-title"
        title="Platform maintenance."
        titleId="onboarding-title"
      >
        <p className="empty-state">
          Please try again shortly or contact platform support if you need urgent assistance.
        </p>
      </AuthLayout>
    );
  }

  if (settings && !settings.allowOrganizationRegistration) {
    return (
      <AuthLayout
        brandHref="/"
        description="New organization registration is currently disabled by the platform administrator."
        panelDescription="You can still join an existing organization through a team invitation link."
        panelTitle="Organization registration closed"
        panelTitleId="workspace-form-title"
        title="Workspace registration paused."
        titleId="onboarding-title"
      >
        <p className="empty-state">
          Ask an existing workspace administrator to invite your email address, or contact support.
        </p>
      </AuthLayout>
    );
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
