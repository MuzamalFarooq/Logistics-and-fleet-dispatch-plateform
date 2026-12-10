import { Suspense } from "react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AdminPageSkeleton } from "@/components/super-admin/AdminSkeleton";
import { PlansManagerClient } from "@/components/super-admin/PlansManagerClient";
import { SuperAdminGuard } from "@/components/super-admin/SuperAdminGuard";
import { listSubscriptionPlans } from "@/lib/super-admin-data";

export const metadata = {
  title: "Plans & Subscriptions",
};

export default function SuperAdminPlansPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton label="Loading subscription plans" />}>
      <SuperAdminGuard callbackPath="/super-admin/plans">
        <PlansContent />
      </SuperAdminGuard>
    </Suspense>
  );
}

async function PlansContent() {
  const data = await listSubscriptionPlans();

  return (
    <div className="admin-page">
      <SectionHeading
        description="Configure subscription plans, pricing, limits, and organization entitlements while preserving historical subscription snapshots."
        title="Plans & subscriptions"
        variant="page"
      />
      <PlansManagerClient
        organizations={data.organizations}
        plans={data.plans}
      />
    </div>
  );
}
