import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DispatchConsoleClient } from "@/components/dispatch/DispatchConsoleClient";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { LoadingSurface } from "@/components/shared/LoadingSurface";
import { Card } from "@/components/ui/Card";
import { hasOrganizationPermission } from "@/lib/permissions.mjs";
import { getWorkspaceDispatchContext } from "@/lib/workspace-auth";
import { getDispatchOverviewData } from "@/lib/workspace-dispatch-data";

export const metadata = {
  title: "Dispatch & Fleet Console | CargoNex",
};

async function DispatchContent({ searchParams }) {
  const params = await searchParams;
  const organizationId =
    typeof params?.organizationId === "string" ? params.organizationId : null;

  const auth = await getWorkspaceDispatchContext(organizationId, "dispatch:read");

  if (!auth.authenticated) {
    redirect("/login?callbackUrl=%2Fdispatch");
  }

  if (!auth.authorized) {
    if (auth.reason === "platform_admin_redirect") {
      redirect("/super-admin");
    }
    if (auth.reason === "no_workspace") {
      redirect("/onboarding");
    }
    if (auth.reason === "pick_workspace") {
      redirect("/dashboard");
    }

    return (
      <Container as="main" variant="workspace">
        <Card as="section" className="workspace-panel notice-panel" title="Dispatch access unavailable">
          <p>
            Your role in this workspace does not include organization dispatch console access.
            Riders should use the Rider Portal instead.
          </p>
          <div className="admin-inline-actions">
            <Button href="/rider/dashboard" variant="primary">
              Open Rider Portal
            </Button>
            <Button href="/dashboard" variant="secondary">
              Workspace Overview
            </Button>
          </div>
        </Card>
      </Container>
    );
  }

  const rawData = await getDispatchOverviewData({
    organizationId: auth.organizationId,
  });

  const initialData = {
    vehicles: rawData.vehicles,
    riders: rawData.riders.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
      lastLocationAt: r.lastLocationAt ? r.lastLocationAt.toISOString() : null,
    })),
    shipments: rawData.shipments.map((s) => ({
      ...s,
      createdAt: s.createdAt.toISOString(),
      updatedAt: s.updatedAt.toISOString(),
      evidence: s.evidence.map((e) => ({
        ...e,
        createdAt: e.createdAt.toISOString(),
      })),
    })),
    incidents: rawData.incidents.map((inc) => ({
      ...inc,
      createdAt: inc.createdAt.toISOString(),
    })),
    messages: rawData.messages.map((m) => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
    })),
  };

  const permissions = {
    canManageShipments: hasOrganizationPermission(auth.membership.role, "shipments:manage"),
    canManageRiders: hasOrganizationPermission(auth.membership.role, "riders:manage"),
    canManageVehicles: hasOrganizationPermission(auth.membership.role, "vehicles:manage"),
    canManageIncidents: hasOrganizationPermission(auth.membership.role, "incidents:manage"),
    canManageDispatch: hasOrganizationPermission(auth.membership.role, "dispatch:manage"),
  };

  return (
    <Container as="main" variant="workspace">
      <div className="workspace-stack">
        <header className="rider-page-head">
          <div>
            <h1>Dispatch & Fleet Console</h1>
            <p>
              Manage riders, vehicles, live locations, incidents, and shipment assignments for{" "}
              {auth.membership.organization.name}.
            </p>
          </div>
          <Button
            href={`/dashboard?organizationId=${encodeURIComponent(auth.organizationId)}`}
            variant="secondary"
          >
            Back to overview
          </Button>
        </header>

        <DispatchConsoleClient
          initialData={initialData}
          organizationId={auth.organizationId}
          organizationName={auth.membership.organization.name}
          permissions={permissions}
        />
      </div>
    </Container>
  );
}

export default function DispatchPage({ searchParams }) {
  return (
    <Suspense
      fallback={
        <LoadingSurface
          initialMessage="Loading dispatch console..."
          label="Loading dispatch console"
          variant="panel"
        />
      }
    >
      <DispatchContent searchParams={searchParams} />
    </Suspense>
  );
}
