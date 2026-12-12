import assert from "node:assert/strict";
import test from "node:test";
import bcrypt from "bcryptjs";
import { getSafeCallbackUrl } from "../lib/auth-redirects.mjs";
import {
  canModifyTargetUser,
  isPlatformAdminRole,
  isValidOrganizationStatusTransition,
  validateOrganizationStatusChange,
} from "../lib/super-admin-policy.mjs";
import {
  provisionSuperAdmin,
  validateSuperAdminCredentials,
} from "../lib/super-admin-provisioning.mjs";
import {
  assignOrganizationPlanSchema,
  organizationStatusMutationSchema,
  platformSettingsSchema,
  subscriptionPlanSchema,
} from "../lib/super-admin-validation.mjs";

function createMockPrisma(initialUsers = []) {
  const users = initialUsers.map((user) => ({ ...user }));
  const auditLogs = [];
  let seq = 1;

  const tx = {
    user: {
      async findUnique({ where }) {
        if (where.email) {
          return users.find((user) => user.email === where.email) || null;
        }
        if (where.id) {
          return users.find((user) => user.id === where.id) || null;
        }
        return null;
      },
      async create({ data }) {
        const created = {
          id: `user-${seq++}`,
          authVersion: 0,
          ...data,
        };
        users.push(created);
        return { ...created };
      },
      async update({ where, data }) {
        const index = users.findIndex((user) => user.id === where.id);
        if (index < 0) {
          throw new Error("User not found");
        }
        const current = users[index];
        const next = { ...current };
        for (const [key, value] of Object.entries(data)) {
          if (value && typeof value === "object" && "increment" in value) {
            next[key] = (current[key] || 0) + value.increment;
          } else {
            next[key] = value;
          }
        }
        users[index] = next;
        return { ...next };
      },
    },
    auditLog: {
      async create({ data }) {
        const entry = { id: `audit-${seq++}`, ...data };
        auditLogs.push(entry);
        return entry;
      },
    },
  };

  return {
    users,
    auditLogs,
    async $transaction(callback) {
      return callback(tx);
    },
  };
}

test("provisioning creates a Super Admin with hashed password when none exists", async () => {
  const mockPrisma = createMockPrisma();
  const env = {
    SUPER_ADMIN_EMAIL: "  Admin@CargoNex.Test ",
    SUPER_ADMIN_PASSWORD: "Strong-Unique-Password-2026!",
    SUPER_ADMIN_NAME: "CargoNex Admin",
  };

  const result = await provisionSuperAdmin({ prisma: mockPrisma, env });

  assert.equal(result.action, "created");
  assert.equal(result.user.email, "admin@cargonex.test");
  assert.equal(result.user.platformRole, "PLATFORM_ADMIN");
  assert.equal(mockPrisma.users.length, 1);
  assert.notEqual(mockPrisma.users[0].passwordHash, env.SUPER_ADMIN_PASSWORD);
  assert.equal(
    await bcrypt.compare(env.SUPER_ADMIN_PASSWORD, mockPrisma.users[0].passwordHash),
    true,
  );
  assert.ok(mockPrisma.users[0].emailVerified instanceof Date);
  assert.equal(mockPrisma.auditLogs[0].action, "platform_admin.provisioned");
});

test("re-running provisioning is idempotent and preserves existing Super Admin password", async () => {
  const originalHash = await bcrypt.hash("Original-Super-Admin-Pass-1", 4);
  const mockPrisma = createMockPrisma([
    {
      id: "admin-1",
      email: "admin@cargonex.test",
      name: "CargoNex Admin",
      passwordHash: originalHash,
      platformRole: "PLATFORM_ADMIN",
      emailVerified: new Date("2026-01-01T00:00:00Z"),
    },
  ]);

  const result = await provisionSuperAdmin({
    prisma: mockPrisma,
    env: {
      SUPER_ADMIN_EMAIL: "admin@cargonex.test",
      SUPER_ADMIN_PASSWORD: "Different-New-Password-2026!",
    },
  });

  assert.equal(result.action, "preserved");
  assert.equal(mockPrisma.users.length, 1);
  assert.equal(mockPrisma.users[0].passwordHash, originalHash);
  assert.equal(mockPrisma.auditLogs.length, 0);
});

test("provisioning refuses silent elevation of an existing ordinary user", async () => {
  const userHash = await bcrypt.hash("Ordinary-User-Pass-1234", 4);
  const mockPrisma = createMockPrisma([
    {
      id: "user-1",
      email: "admin@cargonex.test",
      name: "Regular User",
      passwordHash: userHash,
      platformRole: "USER",
      emailVerified: new Date(),
    },
  ]);

  await assert.rejects(
    () =>
      provisionSuperAdmin({
        prisma: mockPrisma,
        env: {
          SUPER_ADMIN_EMAIL: "admin@cargonex.test",
          SUPER_ADMIN_PASSWORD: "Strong-Unique-Password-2026!",
        },
      }),
    /Refusing silent privilege escalation/,
  );

  assert.equal(mockPrisma.users[0].platformRole, "USER");
  assert.equal(mockPrisma.users[0].passwordHash, userHash);

  const promoted = await provisionSuperAdmin({
    prisma: mockPrisma,
    confirmPromote: true,
    env: {
      SUPER_ADMIN_EMAIL: "admin@cargonex.test",
      SUPER_ADMIN_PASSWORD: "Strong-Unique-Password-2026!",
    },
  });

  assert.equal(promoted.action, "elevated");
  assert.equal(mockPrisma.users[0].platformRole, "PLATFORM_ADMIN");
  assert.equal(
    mockPrisma.auditLogs[0].action,
    "platform_admin.provisioned_elevated",
  );
});

test("credential validator rejects weak, missing, or oversized passwords", () => {
  assert.throws(
    () => validateSuperAdminCredentials({ SUPER_ADMIN_EMAIL: "", SUPER_ADMIN_PASSWORD: "" }),
    /must be configured/,
  );
  assert.throws(
    () =>
      validateSuperAdminCredentials({
        SUPER_ADMIN_EMAIL: "admin@cargonex.test",
        SUPER_ADMIN_PASSWORD: "short",
      }),
    /at least 12 characters/,
  );
  assert.throws(
    () =>
      validateSuperAdminCredentials({
        SUPER_ADMIN_EMAIL: "admin@cargonex.test",
        SUPER_ADMIN_PASSWORD: "a".repeat(73),
      }),
    /72 bytes or fewer/,
  );
});

test("Super Admin authorization policy separates platform admin from organization roles", () => {
  assert.equal(isPlatformAdminRole("PLATFORM_ADMIN"), true);
  assert.equal(isPlatformAdminRole("USER"), false);
  assert.equal(isPlatformAdminRole("OWNER"), false);
  assert.equal(isPlatformAdminRole("ADMIN"), false);
  assert.equal(isPlatformAdminRole("DISPATCHER"), false);
  assert.equal(isPlatformAdminRole("DRIVER"), false);

  assert.equal(
    canModifyTargetUser({ actorUserId: "admin-1", targetUserId: "admin-1" }),
    false,
  );
  assert.equal(
    canModifyTargetUser({ actorUserId: "admin-1", targetUserId: "user-2" }),
    true,
  );
});

test("organization status transitions require valid states and suspension/deactivation reasons", () => {
  assert.equal(isValidOrganizationStatusTransition("PENDING", "ACTIVE"), true);
  assert.equal(isValidOrganizationStatusTransition("ACTIVE", "SUSPENDED"), true);
  assert.equal(isValidOrganizationStatusTransition("SUSPENDED", "ACTIVE"), true);
  assert.equal(isValidOrganizationStatusTransition("DEACTIVATED", "ACTIVE"), true);
  assert.equal(isValidOrganizationStatusTransition("ACTIVE", "PENDING"), false);
  assert.equal(isValidOrganizationStatusTransition("ACTIVE", "ACTIVE"), false);

  assert.equal(
    validateOrganizationStatusChange({
      currentStatus: "ACTIVE",
      nextStatus: "SUSPENDED",
      reason: "bad",
    }).ok,
    false,
  );
  assert.equal(
    validateOrganizationStatusChange({
      currentStatus: "ACTIVE",
      nextStatus: "SUSPENDED",
      reason: "Repeated abuse reports verified",
    }).ok,
    true,
  );
  assert.equal(
    validateOrganizationStatusChange({
      currentStatus: "PENDING",
      nextStatus: "ACTIVE",
      reason: "",
    }).ok,
    true,
  );
});

test("Super Admin callback URLs allow admin console routes and reject external URLs", () => {
  assert.equal(getSafeCallbackUrl("/super-admin"), "/super-admin");
  assert.equal(
    getSafeCallbackUrl("/super-admin/organizations"),
    "/super-admin/organizations",
  );
  assert.equal(getSafeCallbackUrl("/api/auth/post-login"), "/api/auth/post-login");
  assert.equal(getSafeCallbackUrl("/onboarding"), "/onboarding");
  assert.equal(getSafeCallbackUrl("https://evil.example/super-admin"), "/dashboard");
  assert.equal(getSafeCallbackUrl("//evil.example"), "/dashboard");
});

test("provisioning uses $executeRaw for PostgreSQL advisory lock when available", async () => {
  const mockPrisma = createMockPrisma();
  let executeRawCalled = false;
  let queryRawCalled = false;

  const originalTransaction = mockPrisma.$transaction.bind(mockPrisma);
  mockPrisma.$transaction = async (callback) =>
    originalTransaction((tx) =>
      callback({
        ...tx,
        async $executeRaw() {
          executeRawCalled = true;
          return 0;
        },
        async $queryRaw() {
          queryRawCalled = true;
          throw new Error("Should not call $queryRaw when $executeRaw exists");
        },
      }),
    );

  const result = await provisionSuperAdmin({
    prisma: mockPrisma,
    env: {
      SUPER_ADMIN_EMAIL: "locktest@cargonex.test",
      SUPER_ADMIN_PASSWORD: "Strong-Unique-Password-2026!",
    },
  });

  assert.equal(result.action, "created");
  assert.equal(executeRawCalled, true);
  assert.equal(queryRawCalled, false);
});

test("Super Admin validation schemas reject invalid pricing, slugs, and URLs", () => {
  assert.equal(
    subscriptionPlanSchema.safeParse({
      name: "Pro",
      slug: "Bad Slug!",
      priceCents: -10,
      currency: "USD",
      billingInterval: "MONTHLY",
    }).success,
    false,
  );
  assert.equal(
    subscriptionPlanSchema.safeParse({
      name: "Fleet Pro",
      slug: "fleet-pro",
      priceCents: 4900,
      currency: "usd",
      billingInterval: "MONTHLY",
      isActive: true,
      maxUsers: 25,
      maxVehicles: 50,
      maxMonthlyShipments: 500,
      features: ["Priority support"],
    }).success,
    true,
  );
  assert.equal(
    platformSettingsSchema.safeParse({
      platformName: "CargoNex",
      supportEmail: "support@cargonex.muzamal.site",
      supportUrl: "javascript:alert(1)",
      allowOrganizationRegistration: true,
      requireOrganizationApproval: false,
      maintenanceMode: false,
      defaultMaxMembersPerOrg: 25,
      defaultMaxVehiclesPerOrg: 50,
    }).success,
    false,
  );
  assert.equal(
    organizationStatusMutationSchema.safeParse({
      organizationId: "not-a-cuid",
      status: "SUSPENDED",
    }).success,
    false,
  );
  assert.equal(
    assignOrganizationPlanSchema.safeParse({
      organizationId: "not-a-cuid",
      planId: "not-a-cuid",
    }).success,
    false,
  );
});
