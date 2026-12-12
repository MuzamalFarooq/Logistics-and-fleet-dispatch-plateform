ALTER TYPE "OrganizationRole" ADD VALUE IF NOT EXISTS 'RIDER';

CREATE TYPE "RiderAccountStatus" AS ENUM ('ACTIVE', 'SUSPENDED', 'DEACTIVATED');
CREATE TYPE "VehicleStatus" AS ENUM ('ACTIVE', 'MAINTENANCE', 'INACTIVE');
CREATE TYPE "ShipmentStatus" AS ENUM (
    'ASSIGNED',
    'ACCEPTED',
    'EN_ROUTE_TO_PICKUP',
    'ARRIVED_AT_PICKUP',
    'PICKED_UP',
    'IN_TRANSIT',
    'ARRIVED_AT_DELIVERY',
    'DELIVERED',
    'REJECTED',
    'FAILED_PICKUP',
    'DELIVERY_FAILED',
    'RESCHEDULED',
    'CANCELLED',
    'RETURNED'
);
CREATE TYPE "ShipmentPriority" AS ENUM ('LOW', 'NORMAL', 'HIGH', 'URGENT');
CREATE TYPE "EvidenceType" AS ENUM ('PICKUP_PHOTO', 'DELIVERY_PHOTO', 'SIGNATURE', 'INCIDENT_PHOTO');
CREATE TYPE "IncidentCategory" AS ENUM (
    'CUSTOMER_UNAVAILABLE',
    'INCORRECT_ADDRESS',
    'PICKUP_CLOSED',
    'PACKAGE_DAMAGED',
    'PACKAGE_MISSING',
    'VEHICLE_BREAKDOWN',
    'TRAFFIC_ROUTE',
    'DELIVERY_REFUSED',
    'OTHER'
);
CREATE TYPE "IncidentStatus" AS ENUM ('OPEN', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED');
CREATE TYPE "LocationTrackingState" AS ENUM ('ACTIVE', 'PAUSED', 'STOPPED');
CREATE TYPE "RiderNotificationType" AS ENUM (
    'ASSIGNMENT',
    'REASSIGNMENT',
    'PICKUP_UPDATED',
    'DELIVERY_UPDATED',
    'CANCELLED',
    'DISPATCHER_MESSAGE',
    'URGENT'
);

CREATE TABLE "vehicles" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "registration_number" VARCHAR(40) NOT NULL,
    "vehicle_type" VARCHAR(60) NOT NULL,
    "capacity_label" VARCHAR(80),
    "max_weight_kg" INTEGER,
    "status" "VehicleStatus" NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "vehicles_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "rider_profiles" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "employee_code" VARCHAR(40),
    "phone" VARCHAR(40),
    "license_number" VARCHAR(80),
    "emergency_contact" VARCHAR(160),
    "status" "RiderAccountStatus" NOT NULL DEFAULT 'ACTIVE',
    "status_reason" TEXT,
    "assigned_vehicle_id" TEXT,
    "tracking_state" "LocationTrackingState" NOT NULL DEFAULT 'STOPPED',
    "last_known_lat" DOUBLE PRECISION,
    "last_known_lng" DOUBLE PRECISION,
    "last_location_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "rider_profiles_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "shipments" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "reference_number" VARCHAR(60) NOT NULL,
    "assigned_rider_id" TEXT,
    "assigned_vehicle_id" TEXT,
    "created_by_id" TEXT,
    "status" "ShipmentStatus" NOT NULL DEFAULT 'ASSIGNED',
    "priority" "ShipmentPriority" NOT NULL DEFAULT 'NORMAL',
    "customer_name" VARCHAR(120) NOT NULL,
    "customer_phone" VARCHAR(40),
    "customer_email" VARCHAR(320),
    "pickup_address" VARCHAR(320) NOT NULL,
    "pickup_lat" DOUBLE PRECISION,
    "pickup_lng" DOUBLE PRECISION,
    "pickup_contact_name" VARCHAR(120),
    "pickup_contact_phone" VARCHAR(40),
    "delivery_address" VARCHAR(320) NOT NULL,
    "delivery_lat" DOUBLE PRECISION,
    "delivery_lng" DOUBLE PRECISION,
    "delivery_contact_name" VARCHAR(120),
    "delivery_contact_phone" VARCHAR(40),
    "package_description" VARCHAR(320) NOT NULL,
    "package_quantity" INTEGER NOT NULL DEFAULT 1,
    "collected_quantity" INTEGER,
    "special_instructions" TEXT,
    "expected_pickup_at" TIMESTAMP(3),
    "expected_delivery_at" TIMESTAMP(3),
    "accepted_at" TIMESTAMP(3),
    "arrived_at_pickup_at" TIMESTAMP(3),
    "picked_up_at" TIMESTAMP(3),
    "in_transit_at" TIMESTAMP(3),
    "arrived_at_delivery_at" TIMESTAMP(3),
    "delivered_at" TIMESTAMP(3),
    "recipient_name" VARCHAR(120),
    "failure_reason" TEXT,
    "distance_meters" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "shipments_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "delivery_status_history" (
    "id" TEXT NOT NULL,
    "shipment_id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "actor_user_id" TEXT,
    "previous_status" "ShipmentStatus",
    "new_status" "ShipmentStatus" NOT NULL,
    "notes" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "delivery_status_history_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "delivery_evidence" (
    "id" TEXT NOT NULL,
    "shipment_id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "uploaded_by_id" TEXT,
    "evidence_type" "EvidenceType" NOT NULL,
    "file_name" VARCHAR(200) NOT NULL,
    "mime_type" VARCHAR(80) NOT NULL,
    "byte_size" INTEGER NOT NULL,
    "file_data" BYTEA NOT NULL,
    "notes" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "delivery_evidence_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "delivery_incidents" (
    "id" TEXT NOT NULL,
    "shipment_id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "reported_by_id" TEXT,
    "category" "IncidentCategory" NOT NULL,
    "status" "IncidentStatus" NOT NULL DEFAULT 'OPEN',
    "reason" TEXT NOT NULL,
    "notes" TEXT,
    "resolution_notes" TEXT,
    "resolved_by_id" TEXT,
    "resolved_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "delivery_incidents_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "rider_locations" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "rider_profile_id" TEXT NOT NULL,
    "shipment_id" TEXT,
    "state" "LocationTrackingState" NOT NULL DEFAULT 'ACTIVE',
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "accuracy_meters" DOUBLE PRECISION,
    "speed_mps" DOUBLE PRECISION,
    "heading_deg" DOUBLE PRECISION,
    "recorded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "rider_locations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "rider_notifications" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "shipment_id" TEXT,
    "type" "RiderNotificationType" NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "message" TEXT NOT NULL,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "read_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "rider_notifications_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "dispatch_messages" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "shipment_id" TEXT,
    "sender_user_id" TEXT NOT NULL,
    "recipient_user_id" TEXT,
    "body" TEXT NOT NULL,
    "is_urgent" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "dispatch_messages_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "vehicles_organization_id_registration_number_key"
    ON "vehicles"("organization_id", "registration_number");
CREATE INDEX "vehicles_organization_id_status_idx"
    ON "vehicles"("organization_id", "status");

CREATE UNIQUE INDEX "rider_profiles_organization_id_user_id_key"
    ON "rider_profiles"("organization_id", "user_id");
CREATE INDEX "rider_profiles_organization_id_status_idx"
    ON "rider_profiles"("organization_id", "status");
CREATE INDEX "rider_profiles_user_id_idx"
    ON "rider_profiles"("user_id");

CREATE UNIQUE INDEX "shipments_organization_id_reference_number_key"
    ON "shipments"("organization_id", "reference_number");
CREATE INDEX "shipments_organization_id_status_idx"
    ON "shipments"("organization_id", "status");
CREATE INDEX "shipments_assigned_rider_id_status_idx"
    ON "shipments"("assigned_rider_id", "status");
CREATE INDEX "shipments_organization_id_created_at_idx"
    ON "shipments"("organization_id", "created_at");

CREATE INDEX "delivery_status_history_shipment_id_created_at_idx"
    ON "delivery_status_history"("shipment_id", "created_at");
CREATE INDEX "delivery_status_history_organization_id_created_at_idx"
    ON "delivery_status_history"("organization_id", "created_at");

CREATE INDEX "delivery_evidence_shipment_id_evidence_type_idx"
    ON "delivery_evidence"("shipment_id", "evidence_type");
CREATE INDEX "delivery_evidence_organization_id_created_at_idx"
    ON "delivery_evidence"("organization_id", "created_at");

CREATE INDEX "delivery_incidents_organization_id_status_created_at_idx"
    ON "delivery_incidents"("organization_id", "status", "created_at");
CREATE INDEX "delivery_incidents_shipment_id_created_at_idx"
    ON "delivery_incidents"("shipment_id", "created_at");

CREATE INDEX "rider_locations_rider_profile_id_recorded_at_idx"
    ON "rider_locations"("rider_profile_id", "recorded_at");
CREATE INDEX "rider_locations_organization_id_recorded_at_idx"
    ON "rider_locations"("organization_id", "recorded_at");
CREATE INDEX "rider_locations_shipment_id_recorded_at_idx"
    ON "rider_locations"("shipment_id", "recorded_at");

CREATE INDEX "rider_notifications_user_id_is_read_created_at_idx"
    ON "rider_notifications"("user_id", "is_read", "created_at");
CREATE INDEX "rider_notifications_organization_id_created_at_idx"
    ON "rider_notifications"("organization_id", "created_at");

CREATE INDEX "dispatch_messages_organization_id_created_at_idx"
    ON "dispatch_messages"("organization_id", "created_at");
CREATE INDEX "dispatch_messages_shipment_id_created_at_idx"
    ON "dispatch_messages"("shipment_id", "created_at");

ALTER TABLE "vehicles"
    ADD CONSTRAINT "vehicles_organization_id_fkey"
    FOREIGN KEY ("organization_id") REFERENCES "organizations"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "rider_profiles"
    ADD CONSTRAINT "rider_profiles_organization_id_fkey"
    FOREIGN KEY ("organization_id") REFERENCES "organizations"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rider_profiles"
    ADD CONSTRAINT "rider_profiles_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rider_profiles"
    ADD CONSTRAINT "rider_profiles_assigned_vehicle_id_fkey"
    FOREIGN KEY ("assigned_vehicle_id") REFERENCES "vehicles"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "shipments"
    ADD CONSTRAINT "shipments_organization_id_fkey"
    FOREIGN KEY ("organization_id") REFERENCES "organizations"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "shipments"
    ADD CONSTRAINT "shipments_assigned_rider_id_fkey"
    FOREIGN KEY ("assigned_rider_id") REFERENCES "rider_profiles"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "shipments"
    ADD CONSTRAINT "shipments_assigned_vehicle_id_fkey"
    FOREIGN KEY ("assigned_vehicle_id") REFERENCES "vehicles"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "shipments"
    ADD CONSTRAINT "shipments_created_by_id_fkey"
    FOREIGN KEY ("created_by_id") REFERENCES "users"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "delivery_status_history"
    ADD CONSTRAINT "delivery_status_history_shipment_id_fkey"
    FOREIGN KEY ("shipment_id") REFERENCES "shipments"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "delivery_status_history"
    ADD CONSTRAINT "delivery_status_history_organization_id_fkey"
    FOREIGN KEY ("organization_id") REFERENCES "organizations"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "delivery_status_history"
    ADD CONSTRAINT "delivery_status_history_actor_user_id_fkey"
    FOREIGN KEY ("actor_user_id") REFERENCES "users"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "delivery_evidence"
    ADD CONSTRAINT "delivery_evidence_shipment_id_fkey"
    FOREIGN KEY ("shipment_id") REFERENCES "shipments"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "delivery_evidence"
    ADD CONSTRAINT "delivery_evidence_organization_id_fkey"
    FOREIGN KEY ("organization_id") REFERENCES "organizations"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "delivery_evidence"
    ADD CONSTRAINT "delivery_evidence_uploaded_by_id_fkey"
    FOREIGN KEY ("uploaded_by_id") REFERENCES "users"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "delivery_incidents"
    ADD CONSTRAINT "delivery_incidents_shipment_id_fkey"
    FOREIGN KEY ("shipment_id") REFERENCES "shipments"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "delivery_incidents"
    ADD CONSTRAINT "delivery_incidents_organization_id_fkey"
    FOREIGN KEY ("organization_id") REFERENCES "organizations"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "delivery_incidents"
    ADD CONSTRAINT "delivery_incidents_reported_by_id_fkey"
    FOREIGN KEY ("reported_by_id") REFERENCES "users"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "delivery_incidents"
    ADD CONSTRAINT "delivery_incidents_resolved_by_id_fkey"
    FOREIGN KEY ("resolved_by_id") REFERENCES "users"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "rider_locations"
    ADD CONSTRAINT "rider_locations_organization_id_fkey"
    FOREIGN KEY ("organization_id") REFERENCES "organizations"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rider_locations"
    ADD CONSTRAINT "rider_locations_rider_profile_id_fkey"
    FOREIGN KEY ("rider_profile_id") REFERENCES "rider_profiles"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rider_locations"
    ADD CONSTRAINT "rider_locations_shipment_id_fkey"
    FOREIGN KEY ("shipment_id") REFERENCES "shipments"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "rider_notifications"
    ADD CONSTRAINT "rider_notifications_organization_id_fkey"
    FOREIGN KEY ("organization_id") REFERENCES "organizations"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rider_notifications"
    ADD CONSTRAINT "rider_notifications_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rider_notifications"
    ADD CONSTRAINT "rider_notifications_shipment_id_fkey"
    FOREIGN KEY ("shipment_id") REFERENCES "shipments"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "dispatch_messages"
    ADD CONSTRAINT "dispatch_messages_organization_id_fkey"
    FOREIGN KEY ("organization_id") REFERENCES "organizations"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "dispatch_messages"
    ADD CONSTRAINT "dispatch_messages_shipment_id_fkey"
    FOREIGN KEY ("shipment_id") REFERENCES "shipments"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "dispatch_messages"
    ADD CONSTRAINT "dispatch_messages_sender_user_id_fkey"
    FOREIGN KEY ("sender_user_id") REFERENCES "users"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "dispatch_messages"
    ADD CONSTRAINT "dispatch_messages_recipient_user_id_fkey"
    FOREIGN KEY ("recipient_user_id") REFERENCES "users"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
