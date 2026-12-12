import { redirect } from "next/navigation";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { RiderShell } from "@/components/rider/RiderShell";
import { Card } from "@/components/ui/Card";
import { prisma } from "@/lib/prisma";
import { getRiderContext } from "@/lib/rider-auth";

export async function RiderGuard({
  callbackPath = "/rider/dashboard",
  organizationId = null,
  children,
}) {
  const context = await getRiderContext(organizationId);

  if (!context.authenticated) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackPath)}`);
  }

  if (!context.authorized) {
    let heading = "Rider workspace access unavailable";
    let copy =
      "Your account does not currently have an active Rider role in a CargoNex organization.";
    let primaryHref = "/dashboard";
    let primaryLabel = "Go to workspace";

    if (context.reason === "platform_admin_isolated") {
      heading = "Platform Administrator session isolated";
      copy =
        "Super Admin accounts cannot enter organization rider portals. Use your Platform Administration console instead.";
      primaryHref = "/super-admin";
      primaryLabel = "Open Super Admin console";
    } else if (context.reason === "maintenance") {
      heading = "CargoNex maintenance mode active";
      copy = context.supportEmail
        ? `Operations are temporarily paused for platform maintenance. Contact ${context.supportEmail} for urgent dispatch assistance.`
        : "Operations are temporarily paused for platform maintenance. Please check back shortly.";
      primaryHref = "/";
      primaryLabel = "Return home";
    } else if (context.reason === "organization_inactive") {
      heading = "Organization workspace is inactive";
      copy = `${context.organization?.name || "This organization"} is currently ${String(context.organization?.status || "SUSPENDED").toLowerCase()}. ${context.organization?.statusReason || "Contact your organization administrator."}`;
    } else if (context.reason === "rider_inactive") {
      heading = "Rider account unavailable";
      copy = `Your rider status for ${context.organization?.name || "this organization"} is ${String(context.riderStatus || "SUSPENDED").toLowerCase()}. ${context.statusReason || "Contact your dispatcher or organization owner to restore access."}`;
    }

    return (
      <Container as="main" variant="workspace">
        <Card as="section" className="workspace-panel notice-panel">
          <h1>{heading}</h1>
          <p>{copy}</p>
          <div className="admin-inline-actions">
            <Button href={primaryHref} variant="secondary">
              {primaryLabel}
            </Button>
            <Button href="/" variant="quiet">
              Return home
            </Button>
          </div>
        </Card>
      </Container>
    );
  }

  const unreadNotifications = await prisma.riderNotification.count({
    where: {
      organizationId: context.organization.id,
      userId: context.user.id,
      isRead: false,
    },
  });

  const enrichedContext = {
    ...context,
    unreadNotifications,
  };

  return (
    <RiderShell context={enrichedContext}>
      {typeof children === "function" ? children(enrichedContext) : children}
    </RiderShell>
  );
}
