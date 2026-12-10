"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CreditCard,
  FileText,
  LayoutDashboard,
  Menu,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { BrandMark } from "@/components/shared/BrandMark";
import { SignOutButton } from "@/components/sign-out-button";

const NAV_ITEMS = [
  { href: "/super-admin", label: "Overview", icon: LayoutDashboard, exact: true },
  {
    href: "/super-admin/organizations",
    label: "Organizations",
    icon: Building2,
    exact: false,
  },
  {
    href: "/super-admin/plans",
    label: "Plans & Subscriptions",
    icon: CreditCard,
    exact: false,
  },
  {
    href: "/super-admin/settings",
    label: "Platform Settings",
    icon: Settings,
    exact: false,
  },
  {
    href: "/super-admin/audit-logs",
    label: "Audit Logs",
    icon: FileText,
    exact: false,
  },
];

export function SuperAdminShell({ admin, children }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setSidebarOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  function isActive(item) {
    if (item.exact) {
      return pathname === item.href;
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  return (
    <div className="admin-shell">
      <a className="landing-skip-link" href="#super-admin-main">
        Skip to content
      </a>

      <header className="admin-topbar">
        <div className="admin-topbar__left">
          <button
            aria-controls="super-admin-sidebar"
            aria-expanded={sidebarOpen}
            aria-label={sidebarOpen ? "Close navigation" : "Open navigation"}
            className="admin-menu-button"
            onClick={() => setSidebarOpen((open) => !open)}
            type="button"
          >
            {sidebarOpen ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>
          <BrandMark href="/super-admin" label="CargoNex Admin" variant="app" />
        </div>

        <div className="admin-topbar__right">
          <span className="admin-identity">
            <ShieldCheck size={16} aria-hidden="true" />
            <span>{admin.name || admin.email}</span>
          </span>
          <SignOutButton />
        </div>
      </header>

      <div className="admin-frame">
        <aside
          id="super-admin-sidebar"
          className={`admin-sidebar${sidebarOpen ? " is-open" : ""}`}
          aria-label="Platform administration navigation"
        >
          <nav className="admin-nav">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`admin-nav__link${active ? " is-active" : ""}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="admin-sidebar__footer">
            <p className="admin-sidebar__role">Platform Administrator</p>
            <p className="admin-sidebar__email">{admin.email}</p>
          </div>
        </aside>

        <main id="super-admin-main" className="admin-main">
          {children}
        </main>
      </div>
    </div>
  );
}
