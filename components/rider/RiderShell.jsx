"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  History,
  LayoutDashboard,
  Menu,
  Package,
  Truck,
  UserCheck,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { RiderTrackingBanner } from "@/components/rider/RiderTrackingBanner";
import { BrandMark } from "@/components/shared/BrandMark";
import { SignOutButton } from "@/components/sign-out-button";

const RIDER_NAV_ITEMS = [
  { href: "/rider/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/rider/deliveries", label: "Deliveries", icon: Package, exact: false },
  { href: "/rider/history", label: "History", icon: History, exact: false },
  { href: "/rider/notifications", label: "Notifications", icon: Bell, exact: false },
  { href: "/rider/profile", label: "Profile & Vehicle", icon: UserCheck, exact: false },
];

export function RiderShell({ context, children }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { user, organization, riderProfile, unreadNotifications = 0 } = context;
  const orgQuery = organization?.id ? `?organizationId=${encodeURIComponent(organization.id)}` : "";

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
    <div className="rider-shell">
      <a className="landing-skip-link" href="#rider-main">
        Skip to content
      </a>

      <header className="rider-topbar">
        <div className="rider-topbar__left">
          <button
            aria-controls="rider-sidebar"
            aria-expanded={sidebarOpen}
            aria-label={sidebarOpen ? "Close rider menu" : "Open rider menu"}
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
          <BrandMark href={`/rider/dashboard${orgQuery}`} label="CargoNex Rider" variant="app" />
          <span className="rider-org-chip" title={organization.name}>
            {organization.name}
          </span>
        </div>

        <div className="rider-topbar__right">
          {riderProfile.assignedVehicle ? (
            <span className="rider-vehicle-chip">
              <Truck size={14} aria-hidden="true" />
              <span>{riderProfile.assignedVehicle.registrationNumber}</span>
            </span>
          ) : null}
          <span className="admin-identity">
            <span>{user.name || user.email}</span>
          </span>
          <SignOutButton />
        </div>
      </header>

      <div className="rider-layout">
        <aside
          aria-label="Rider portal navigation"
          className="rider-sidebar"
          data-open={sidebarOpen ? "true" : "false"}
          id="rider-sidebar"
        >
          <div className="rider-sidebar__org">
            <span className="rider-sidebar__org-label">Organization</span>
            <strong>{organization.name}</strong>
            {riderProfile.employeeCode ? (
              <span className="admin-subtext">ID: {riderProfile.employeeCode}</span>
            ) : null}
          </div>

          <nav className="rider-nav" aria-label="Rider routes">
            {RIDER_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);
              const href = `${item.href}${orgQuery}`;
              const showBadge =
                item.href === "/rider/notifications" && unreadNotifications > 0;

              return (
                <Link
                  key={item.href}
                  aria-current={active ? "page" : undefined}
                  className="rider-nav__link"
                  data-active={active ? "true" : "false"}
                  href={href}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon size={17} aria-hidden="true" />
                  <span>{item.label}</span>
                  {showBadge ? (
                    <span className="rider-nav__badge">{unreadNotifications}</span>
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </aside>

        {sidebarOpen ? (
          <button
            aria-label="Close navigation drawer"
            className="admin-backdrop"
            onClick={() => setSidebarOpen(false)}
            type="button"
          />
        ) : null}

        <main className="rider-main" id="rider-main" tabIndex={-1}>
          <RiderTrackingBanner
            initialLocationAt={riderProfile.lastLocationAt}
            initialState={riderProfile.trackingState}
            organizationId={organization.id}
          />
          {children}
        </main>
      </div>

      <nav className="rider-mobile-nav" aria-label="Mobile quick navigation">
        {RIDER_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          const href = `${item.href}${orgQuery}`;
          const showBadge =
            item.href === "/rider/notifications" && unreadNotifications > 0;

          return (
            <Link
              key={item.href}
              aria-current={active ? "page" : undefined}
              className="rider-mobile-nav__link"
              data-active={active ? "true" : "false"}
              href={href}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{item.label === "Profile & Vehicle" ? "Profile" : item.label}</span>
              {showBadge ? (
                <span className="rider-mobile-nav__dot" aria-label={`${unreadNotifications} unread`} />
              ) : null}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
