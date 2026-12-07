"use client";

import { BadgeCheck, Check, Clock3, ShieldCheck } from "lucide-react";
import { useState } from "react";

const roleAccess = [
  {
    role: "Owner",
    access: "Read, invite, and manage members",
    scope: "Full workspace ownership, member invitations, and role administration.",
  },
  {
    role: "Admin",
    access: "Read, invite, and manage members",
    scope: "Invite teammates, assign roles, and oversee workspace access.",
  },
  {
    role: "Dispatcher",
    access: "Read the member directory",
    scope: "View active workspace members to coordinate future dispatch teams.",
  },
  {
    role: "Driver",
    access: "No member-directory access",
    scope: "Scoped access limited to assigned operations without directory visibility.",
  },
  {
    role: "Viewer",
    access: "Read the member directory",
    scope: "Read-only visibility into workspace membership and roles.",
  },
];

export function RoleAccessPreview() {
  const [selectedRole, setSelectedRole] = useState("Owner");
  const activeItem =
    roleAccess.find((item) => item.role === selectedRole) || roleAccess[0];

  return (
    <figure
      className="surface-panel landing-role-preview"
      data-slot="platform-preview"
      data-kind="product"
      data-motion="parallax"
      aria-labelledby="role-preview-title"
    >
      <div className="landing-role-preview__header">
        <div>
          <p className="landing-preview-kicker">Workspace access</p>
          <h3 id="role-preview-title">Member permissions</h3>
        </div>
        <span className="landing-role-preview__badge">
          <ShieldCheck size={15} aria-hidden="true" />
          Organization-scoped
        </span>
      </div>
      <div className="landing-role-preview__columns" aria-hidden="true">
        <span>Workspace role</span>
        <span>Member directory</span>
      </div>
      <ul className="landing-role-list">
        {roleAccess.map((item) => {
          const canManage = item.role === "Owner" || item.role === "Admin";
          const canRead = item.role === "Dispatcher" || item.role === "Viewer";
          const isSelected = item.role === selectedRole;

          return (
            <li
              className={`landing-role-list__item${isSelected ? " is-selected" : ""}`}
              key={item.role}
            >
              <button
                type="button"
                className="landing-role-list__trigger"
                aria-pressed={isSelected}
                onClick={() => setSelectedRole(item.role)}
                onMouseEnter={() => setSelectedRole(item.role)}
              >
                <span className="landing-role-list__role">{item.role}</span>
                <span
                  className={`landing-role-list__access${canManage ? " is-manage" : ""}${!canManage && !canRead ? " is-limited" : ""}`}
                >
                  {canManage ? (
                    <BadgeCheck size={16} aria-hidden="true" />
                  ) : canRead ? (
                    <Check size={16} aria-hidden="true" />
                  ) : (
                    <span className="landing-role-list__dash" aria-hidden="true">
                      —
                    </span>
                  )}
                  {item.access}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="landing-role-preview__detail" aria-live="polite">
        <strong>{activeItem.role}:</strong> {activeItem.scope}
      </div>
      <div className="landing-role-preview__note">
        <Clock3 size={15} aria-hidden="true" />
        Invitations are single-use and expire after seven days.
      </div>
    </figure>
  );
}
