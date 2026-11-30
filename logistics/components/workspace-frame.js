import Link from "next/link";
import { SignOutButton } from "@/components/sign-out-button";

export function WorkspaceFrame({ children }) {
  return (
    <div className="workspace-shell">
      <header className="workspace-header">
        <Link className="brand" href="/dashboard">
          <span className="brand-mark" aria-hidden="true">
            F
          </span>
          <span>Fleet operations</span>
        </Link>
        <nav className="workspace-nav" aria-label="Workspace">
          <Link href="/dashboard">Overview</Link>
          <Link href="/team">Team</Link>
        </nav>
        <SignOutButton />
      </header>
      {children}
    </div>
  );
}
