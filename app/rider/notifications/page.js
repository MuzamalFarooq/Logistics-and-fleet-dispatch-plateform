import { Suspense } from "react";
import { RiderGuard } from "@/components/rider/RiderGuard";
import { RiderNotificationsClient } from "@/components/rider/RiderNotificationsClient";
import { AdminPageSkeleton } from "@/components/super-admin/AdminSkeleton";
import { listRiderNotifications } from "@/lib/rider-data";

export const metadata = {
  title: "Notifications & Dispatch Messages | CargoNex Rider",
};

async function RiderNotificationsContent({ searchParams }) {
  const params = await searchParams;
  const organizationId =
    typeof params?.organizationId === "string" ? params.organizationId : null;

  return (
    <RiderGuard callbackPath="/rider/notifications" organizationId={organizationId}>
      {async (context) => {
        const data = await listRiderNotifications({
          organizationId: context.organization.id,
          userId: context.user.id,
        });

        const notifications = data.notifications.map((n) => ({
          ...n,
          createdAt: n.createdAt.toISOString(),
        }));
        const messages = data.messages.map((m) => ({
          ...m,
          createdAt: m.createdAt.toISOString(),
        }));

        return (
          <div className="rider-page">
            <header className="rider-page-head">
              <div>
                <h1>Notifications & Dispatch Desk</h1>
                <p>
                  Assignment alerts, instruction updates, and direct dispatcher communication for{" "}
                  {context.organization.name}.
                </p>
              </div>
            </header>

            <RiderNotificationsClient
              dispatchContacts={data.dispatchContacts}
              messages={messages}
              notifications={notifications}
              organizationId={context.organization.id}
            />
          </div>
        );
      }}
    </RiderGuard>
  );
}

export default function RiderNotificationsPage({ searchParams }) {
  return (
    <Suspense fallback={<AdminPageSkeleton label="Loading notifications" />}>
      <RiderNotificationsContent searchParams={searchParams} />
    </Suspense>
  );
}
