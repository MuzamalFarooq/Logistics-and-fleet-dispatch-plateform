"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/shared/BrandMark";
import { SignOutButton } from "@/components/sign-out-button";

const workspaceNavItems = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dispatch", label: "Dispatch" },
  { href: "/team", label: "Team" },
];

export function DashboardHeader({
  navItems = workspaceNavItems,
  brandLabel = "Fleet operations",
}) {
  const pathname = usePathname();

  return (
    <header className="workspace-header">
      <BrandMark href="/dashboard" label={brandLabel} variant="app" />
      <nav className="workspace-nav" aria-label="Workspace">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={pathname === item.href ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <SignOutButton />
    </header>
  );
}
