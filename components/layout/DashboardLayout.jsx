import { DashboardHeader } from "@/components/layout/DashboardHeader";

export function DashboardLayout({ children, headerProps }) {
  return (
    <div className="workspace-shell">
      <DashboardHeader {...headerProps} />
      {children}
    </div>
  );
}
