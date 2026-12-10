import { redirect } from "next/navigation";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { SuperAdminShell } from "@/components/super-admin/SuperAdminShell";
import { Card } from "@/components/ui/Card";
import { getSuperAdminContext } from "@/lib/super-admin-auth";

export async function SuperAdminGuard({ callbackPath = "/super-admin", children }) {
  const context = await getSuperAdminContext();

  if (!context.authenticated) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackPath)}`);
  }

  if (!context.authorized || !context.admin) {
    return (
      <Container as="main" variant="workspace">
        <Card as="section" className="workspace-panel notice-panel">
          <h1>Platform administration access denied</h1>
          <p>
            This console is restricted to verified CargoNex Platform
            Administrators. Your account does not have Super Admin privileges.
          </p>
          <div className="admin-inline-actions">
            <Button href="/dashboard" variant="secondary">
              Go to workspace overview
            </Button>
            <Button href="/" variant="secondary">
              Return home
            </Button>
          </div>
        </Card>
      </Container>
    );
  }

  return (
    <SuperAdminShell admin={context.admin}>
      {typeof children === "function" ? children(context.admin) : children}
    </SuperAdminShell>
  );
}
