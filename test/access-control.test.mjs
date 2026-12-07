import assert from "node:assert/strict";
import test from "node:test";
import {
  canAccessOrganization,
  hasOrganizationPermission,
} from "../lib/permissions.mjs";

test("membership grants access only to its own organization", () => {
  const membership = { organizationId: "org-one", role: "OWNER" };

  assert.equal(
    canAccessOrganization(membership, "org-one", "members:invite"),
    true,
  );
  assert.equal(
    canAccessOrganization(membership, "org-two", "members:invite"),
    false,
  );
});

test("roles receive only their assigned member permissions", () => {
  assert.equal(hasOrganizationPermission("ADMIN", "members:invite"), true);
  assert.equal(hasOrganizationPermission("VIEWER", "members:read"), true);
  assert.equal(hasOrganizationPermission("VIEWER", "members:invite"), false);
  assert.equal(hasOrganizationPermission("DRIVER", "members:read"), false);
  assert.equal(hasOrganizationPermission("UNKNOWN", "members:invite"), false);
});
