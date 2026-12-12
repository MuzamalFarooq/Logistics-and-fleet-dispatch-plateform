const rolePermissions = {
  OWNER: new Set([
    "members:read",
    "members:invite",
    "members:manage",
    "dispatch:read",
    "dispatch:manage",
    "riders:manage",
    "vehicles:manage",
    "shipments:manage",
    "evidence:read",
    "incidents:manage",
  ]),
  ADMIN: new Set([
    "members:read",
    "members:invite",
    "members:manage",
    "dispatch:read",
    "dispatch:manage",
    "riders:manage",
    "vehicles:manage",
    "shipments:manage",
    "evidence:read",
    "incidents:manage",
  ]),
  DISPATCHER: new Set([
    "members:read",
    "dispatch:read",
    "dispatch:manage",
    "riders:manage",
    "vehicles:manage",
    "shipments:manage",
    "evidence:read",
    "incidents:manage",
  ]),
  RIDER: new Set([
    "rider:portal",
    "shipments:assigned_read",
    "shipments:assigned_update",
    "rider:profile_update",
    "rider:location_update",
  ]),
  DRIVER: new Set([
    "rider:portal",
    "shipments:assigned_read",
    "shipments:assigned_update",
    "rider:profile_update",
    "rider:location_update",
  ]),
  VIEWER: new Set(["members:read", "dispatch:read"]),
};

export const INVITABLE_ROLES = Object.freeze([
  "ADMIN",
  "DISPATCHER",
  "RIDER",
  "DRIVER",
  "VIEWER",
]);

export const RIDER_ROLES = Object.freeze(["RIDER", "DRIVER"]);

export function isRiderRole(role) {
  return role === "RIDER" || role === "DRIVER";
}

export function hasOrganizationPermission(role, permission) {
  const permissions = Object.hasOwn(rolePermissions, role)
    ? rolePermissions[role]
    : undefined;

  return permissions?.has(permission) ?? false;
}

export function canAccessOrganization(membership, organizationId, permission) {
  return (
    membership?.organizationId === organizationId &&
    hasOrganizationPermission(membership.role, permission)
  );
}
