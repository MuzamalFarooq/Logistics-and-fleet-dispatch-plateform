CREATE TYPE "OrganizationStatus" AS ENUM ('PENDING', 'ACTIVE', 'SUSPENDED', 'DEACTIVATED');
CREATE TYPE "BillingInterval" AS ENUM ('MONTHLY', 'YEARLY', 'CUSTOM');
CREATE TYPE "SubscriptionStatus" AS ENUM ('ACTIVE', 'TRIALING', 'PAST_DUE', 'CANCELED', 'INACTIVE');

ALTER TABLE "users"
    ADD COLUMN "last_login_at" TIMESTAMP(3);

ALTER TABLE "organizations"
    ADD COLUMN "status" "OrganizationStatus" NOT NULL DEFAULT 'ACTIVE',
    ADD COLUMN "status_reason" TEXT,
    ADD COLUMN "status_updated_at" TIMESTAMP(3),
    ADD COLUMN "status_updated_by_id" TEXT;

CREATE TABLE "subscription_plans" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "description" TEXT,
    "price_cents" INTEGER NOT NULL DEFAULT 0,
    "currency" VARCHAR(8) NOT NULL DEFAULT 'USD',
    "billing_interval" "BillingInterval" NOT NULL DEFAULT 'MONTHLY',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "max_users" INTEGER,
    "max_vehicles" INTEGER,
    "max_monthly_shipments" INTEGER,
    "features" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "subscription_plans_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "subscriptions" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "plan_id" TEXT NOT NULL,
    "plan_name_snapshot" VARCHAR(80) NOT NULL,
    "price_cents_snapshot" INTEGER NOT NULL,
    "currency_snapshot" VARCHAR(8) NOT NULL DEFAULT 'USD',
    "billing_interval_snapshot" "BillingInterval" NOT NULL DEFAULT 'MONTHLY',
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "current_period_start" TIMESTAMP(3),
    "current_period_end" TIMESTAMP(3),
    "canceled_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "platform_settings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "platform_name" VARCHAR(120) NOT NULL DEFAULT 'CargoNex',
    "support_email" VARCHAR(320),
    "support_url" VARCHAR(320),
    "allow_organization_registration" BOOLEAN NOT NULL DEFAULT true,
    "require_organization_approval" BOOLEAN NOT NULL DEFAULT false,
    "maintenance_mode" BOOLEAN NOT NULL DEFAULT false,
    "default_plan_id" TEXT,
    "default_max_members_per_org" INTEGER NOT NULL DEFAULT 25,
    "default_max_vehicles_per_org" INTEGER NOT NULL DEFAULT 50,
    "updated_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "platform_settings_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "audit_logs"
    ADD COLUMN "reason" TEXT,
    ADD COLUMN "ip_hash" VARCHAR(64);

CREATE INDEX "organizations_status_created_at_idx"
    ON "organizations"("status", "created_at");
CREATE UNIQUE INDEX "subscription_plans_slug_key"
    ON "subscription_plans"("slug");
CREATE INDEX "subscription_plans_is_active_idx"
    ON "subscription_plans"("is_active");
CREATE INDEX "subscriptions_organization_id_status_idx"
    ON "subscriptions"("organization_id", "status");
CREATE INDEX "subscriptions_plan_id_status_idx"
    ON "subscriptions"("plan_id", "status");
CREATE INDEX "audit_logs_created_at_idx"
    ON "audit_logs"("created_at");
CREATE INDEX "audit_logs_action_created_at_idx"
    ON "audit_logs"("action", "created_at");

ALTER TABLE "organizations"
    ADD CONSTRAINT "organizations_status_updated_by_id_fkey"
    FOREIGN KEY ("status_updated_by_id") REFERENCES "users"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "subscriptions"
    ADD CONSTRAINT "subscriptions_organization_id_fkey"
    FOREIGN KEY ("organization_id") REFERENCES "organizations"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "subscriptions"
    ADD CONSTRAINT "subscriptions_plan_id_fkey"
    FOREIGN KEY ("plan_id") REFERENCES "subscription_plans"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "platform_settings"
    ADD CONSTRAINT "platform_settings_default_plan_id_fkey"
    FOREIGN KEY ("default_plan_id") REFERENCES "subscription_plans"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "platform_settings"
    ADD CONSTRAINT "platform_settings_updated_by_id_fkey"
    FOREIGN KEY ("updated_by_id") REFERENCES "users"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
