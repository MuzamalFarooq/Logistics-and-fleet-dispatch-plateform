import { Suspense } from "react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AdminPageSkeleton } from "@/components/super-admin/AdminSkeleton";
import { PlatformSettingsClient } from "@/components/super-admin/PlatformSettingsClient";
import { SuperAdminGuard } from "@/components/super-admin/SuperAdminGuard";
import { getPlatformSettingsData } from "@/lib/super-admin-data";

export const metadata = {
  title: "Platform Settings",
};

export default function SuperAdminSettingsPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton label="Loading platform settings" />}>
      <SuperAdminGuard callbackPath="/super-admin/settings">
        <SettingsContent />
      </SuperAdminGuard>
    </Suspense>
  );
}

async function SettingsContent() {
  const { settings, plans } = await getPlatformSettingsData();

  return (
    <div className="admin-page">
      <SectionHeading
        description="Manage platform branding, support contacts, organization registration and approval rules, maintenance mode, and default workspace limits."
        title="Platform settings"
        variant="page"
      />
      {settings.updatedAt ? (
        <p className="field-hint">
          Last updated{" "}
          {new Intl.DateTimeFormat("en", {
            dateStyle: "medium",
            timeStyle: "short",
          }).format(settings.updatedAt)}
          {settings.updatedBy?.email ? ` by ${settings.updatedBy.email}` : ""}.
        </p>
      ) : null}
      <PlatformSettingsClient initialSettings={settings} plans={plans} />
    </div>
  );
}
