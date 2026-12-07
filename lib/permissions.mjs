const rolePermissions = {
  OWNER: new Set(["members:read", "members:invite", "members:manage"]),
  ADMIN: new Set(["members:read", "members:invite", "members:manage"]),
  DISPATCHER: new Set(["members:read"]),
  DRIVER: new Set(),
  VIEWER: new Set(["members:read"]),
};

export const INVITABLE_ROLES = Object.freeze([
  "ADMIN",
  "DISPATCHER",
  "DRIVER",
  "VIEWER",
]);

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
