import "server-only";
import { prisma } from "@/lib/prisma";
import {
  calculateHaversineMeters,
  validateShipmentTransition,
} from "@/lib/shipment-workflow.mjs";
import { validateEvidenceUpload } from "@/lib/rider-validation.mjs";

export async function transitionRiderShipment({ context, input, ipHash = null }) {
  const { user, organization, riderProfile } = context;

  return prisma.$transaction(async (transaction) => {
    const shipment = await transaction.shipment.findFirst({
      where: {
        id: input.shipmentId,
        organizationId: organization.id,
        assignedRiderId: riderProfile.id,
      },
    });

    if (!shipment) {
      return {
        ok: false,
        statusCode: 404,
        error: "Assigned shipment was not found in your organization.",
      };
    }

    const validation = validateShipmentTransition({
      currentStatus: shipment.status,
      nextStatus: input.nextStatus,
      actorType: "RIDER",
      collectedQuantity: input.collectedQuantity,
      packageQuantity: shipment.packageQuantity,
      recipientName: input.recipientName,
      notes: input.notes,
      failureReason: input.failureReason,
    });

    if (!validation.ok) {
      return { ok: false, statusCode: 400, error: validation.error };
    }

    const now = new Date();
    const updateData = {
      status: input.nextStatus,
    };

    if (input.nextStatus === "ACCEPTED") updateData.acceptedAt = now;
    if (input.nextStatus === "ARRIVED_AT_PICKUP") updateData.arrivedAtPickupAt = now;
    if (input.nextStatus === "PICKED_UP") {
      updateData.pickedUpAt = now;
      updateData.collectedQuantity = validation.collectedQuantity;
    }
    if (input.nextStatus === "IN_TRANSIT") updateData.inTransitAt = now;
    if (input.nextStatus === "ARRIVED_AT_DELIVERY") updateData.arrivedAtDeliveryAt = now;
    if (input.nextStatus === "DELIVERED") {
      updateData.deliveredAt = now;
      updateData.recipientName = validation.recipientName;
    }
    if (validation.failureReason) {
      updateData.failureReason = validation.failureReason;
    }

    const updated = await transaction.shipment.update({
      where: { id: shipment.id },
      data: updateData,
    });

    await transaction.deliveryStatusHistory.create({
      data: {
        shipmentId: shipment.id,
        organizationId: organization.id,
        actorUserId: user.id,
        previousStatus: shipment.status,
        newStatus: input.nextStatus,
        notes: validation.notes || validation.failureReason,
        latitude: input.latitude ?? null,
        longitude: input.longitude ?? null,
      },
    });

    await transaction.auditLog.create({
      data: {
        organizationId: organization.id,
        actorUserId: user.id,
        action: "rider.shipment_status_changed",
        entityType: "shipment",
        entityId: shipment.id,
        reason: validation.failureReason || validation.notes,
        ipHash,
        metadata: {
          referenceNumber: shipment.referenceNumber,
          previousStatus: shipment.status,
          newStatus: input.nextStatus,
          collectedQuantity: validation.collectedQuantity ?? null,
        },
      },
    });

    if (
      ["REJECTED", "FAILED_PICKUP", "DELIVERY_FAILED", "RETURNED"].includes(
        input.nextStatus,
      )
    ) {
      const dispatchers = await transaction.membership.findMany({
        where: {
          organizationId: organization.id,
          role: { in: ["OWNER", "ADMIN", "DISPATCHER"] },
        },
        select: { userId: true },
      });

      if (dispatchers.length > 0) {
        await transaction.riderNotification.createMany({
          data: dispatchers.map((member) => ({
            organizationId: organization.id,
            userId: member.userId,
            shipmentId: shipment.id,
            type: "URGENT",
            title: `Shipment ${shipment.referenceNumber} ${input.nextStatus.toLowerCase().replaceAll("_", " ")}`,
            message: `${user.name || user.email} updated ${shipment.referenceNumber}: ${validation.failureReason || "Review required."}`,
          })),
        });
      }
    }

    return { ok: true, shipment: updated };
  });
}

export async function saveDeliveryEvidence({
  context,
  shipmentId,
  evidenceType,
  fileName,
  mimeType,
  buffer,
  notes = null,
  latitude = null,
  longitude = null,
  ipHash = null,
}) {
  const { user, organization, riderProfile } = context;
  const fileCheck = validateEvidenceUpload({
    mimeType,
    byteSize: buffer.byteLength,
    fileName,
  });

  if (!fileCheck.ok) {
    return { ok: false, statusCode: 400, error: fileCheck.error };
  }

  return prisma.$transaction(async (transaction) => {
    const shipment = await transaction.shipment.findFirst({
      where: {
        id: shipmentId,
        organizationId: organization.id,
        assignedRiderId: riderProfile.id,
      },
      select: { id: true, referenceNumber: true },
    });

    if (!shipment) {
      return {
        ok: false,
        statusCode: 404,
        error: "Assigned shipment was not found in your organization.",
      };
    }

    const created = await transaction.deliveryEvidence.create({
      data: {
        shipmentId: shipment.id,
        organizationId: organization.id,
        uploadedById: user.id,
        evidenceType,
        fileName: fileCheck.fileName,
        mimeType,
        byteSize: buffer.byteLength,
        fileData: buffer,
        notes: notes ? String(notes).trim().slice(0, 1000) : null,
        latitude,
        longitude,
      },
      select: {
        id: true,
        evidenceType: true,
        fileName: true,
        mimeType: true,
        byteSize: true,
        createdAt: true,
      },
    });

    await transaction.auditLog.create({
      data: {
        organizationId: organization.id,
        actorUserId: user.id,
        action: "rider.evidence_uploaded",
        entityType: "delivery_evidence",
        entityId: created.id,
        ipHash,
        metadata: {
          shipmentId: shipment.id,
          referenceNumber: shipment.referenceNumber,
          evidenceType,
          byteSize: created.byteSize,
        },
      },
    });

    return { ok: true, evidence: created };
  });
}

export async function reportRiderIncident({ context, input, ipHash = null }) {
  const { user, organization, riderProfile } = context;

  return prisma.$transaction(async (transaction) => {
    const shipment = await transaction.shipment.findFirst({
      where: {
        id: input.shipmentId,
        organizationId: organization.id,
        assignedRiderId: riderProfile.id,
      },
      select: { id: true, referenceNumber: true },
    });

    if (!shipment) {
      return {
        ok: false,
        statusCode: 404,
        error: "Assigned shipment was not found in your organization.",
      };
    }

    const incident = await transaction.deliveryIncident.create({
      data: {
        shipmentId: shipment.id,
        organizationId: organization.id,
        reportedById: user.id,
        category: input.category,
        reason: input.reason,
        notes: input.notes,
      },
    });

    const dispatchers = await transaction.membership.findMany({
      where: {
        organizationId: organization.id,
        role: { in: ["OWNER", "ADMIN", "DISPATCHER"] },
      },
      select: { userId: true },
    });

    if (dispatchers.length > 0) {
      await transaction.riderNotification.createMany({
        data: dispatchers.map((member) => ({
          organizationId: organization.id,
          userId: member.userId,
          shipmentId: shipment.id,
          type: "URGENT",
          title: `Incident reported on ${shipment.referenceNumber}`,
          message: `${input.category.replaceAll("_", " ")}: ${input.reason}`,
        })),
      });
    }

    await transaction.auditLog.create({
      data: {
        organizationId: organization.id,
        actorUserId: user.id,
        action: "rider.incident_reported",
        entityType: "delivery_incident",
        entityId: incident.id,
        reason: input.reason,
        ipHash,
        metadata: {
          shipmentId: shipment.id,
          category: input.category,
        },
      },
    });

    return { ok: true, incident };
  });
}

export async function updateRiderLocation({ context, input }) {
  const { organization, riderProfile } = context;
  const now = new Date();

  if (input.state !== "ACTIVE") {
    const updatedProfile = await prisma.riderProfile.update({
      where: { id: riderProfile.id },
      data: { trackingState: input.state },
      select: {
        id: true,
        trackingState: true,
        lastKnownLat: true,
        lastKnownLng: true,
        lastLocationAt: true,
      },
    });

    return { ok: true, profile: updatedProfile, recordedBreadcrumb: false };
  }

  if (input.latitude === null || input.longitude === null) {
    const updatedProfile = await prisma.riderProfile.update({
      where: { id: riderProfile.id },
      data: { trackingState: "ACTIVE" },
      select: {
        id: true,
        trackingState: true,
        lastKnownLat: true,
        lastKnownLng: true,
        lastLocationAt: true,
      },
    });
    return { ok: true, profile: updatedProfile, recordedBreadcrumb: false };
  }

  let validShipmentId = null;
  if (input.shipmentId) {
    const shipment = await prisma.shipment.findFirst({
      where: {
        id: input.shipmentId,
        organizationId: organization.id,
        assignedRiderId: riderProfile.id,
      },
      select: { id: true, distanceMeters: true },
    });
    if (shipment) {
      validShipmentId = shipment.id;
    }
  }

  const movedMeters = calculateHaversineMeters(
    riderProfile.lastKnownLat,
    riderProfile.lastKnownLng,
    input.latitude,
    input.longitude,
  );
  const secondsSinceLast = riderProfile.lastLocationAt
    ? (now.getTime() - riderProfile.lastLocationAt.getTime()) / 1000
    : Infinity;

  const shouldInsertBreadcrumb =
    secondsSinceLast >= 15 || (movedMeters !== null && movedMeters >= 25);

  const result = await prisma.$transaction(async (transaction) => {
    const updatedProfile = await transaction.riderProfile.update({
      where: { id: riderProfile.id },
      data: {
        trackingState: "ACTIVE",
        lastKnownLat: input.latitude,
        lastKnownLng: input.longitude,
        lastLocationAt: now,
      },
      select: {
        id: true,
        trackingState: true,
        lastKnownLat: true,
        lastKnownLng: true,
        lastLocationAt: true,
      },
    });

    if (shouldInsertBreadcrumb) {
      await transaction.riderLocation.create({
        data: {
          organizationId: organization.id,
          riderProfileId: riderProfile.id,
          shipmentId: validShipmentId,
          state: "ACTIVE",
          latitude: input.latitude,
          longitude: input.longitude,
          accuracyMeters: input.accuracyMeters,
          speedMps: input.speedMps,
          headingDeg: input.headingDeg,
          recordedAt: now,
        },
      });
    }

    if (
      validShipmentId &&
      movedMeters !== null &&
      movedMeters >= 15 &&
      movedMeters <= 10000
    ) {
      await transaction.shipment.update({
        where: { id: validShipmentId },
        data: {
          distanceMeters: { increment: movedMeters },
        },
      });
    }

    return updatedProfile;
  });

  return {
    ok: true,
    profile: result,
    recordedBreadcrumb: shouldInsertBreadcrumb,
  };
}

export async function updateRiderPersonalProfile({ context, input, ipHash = null }) {
  const { user, organization, riderProfile } = context;

  return prisma.$transaction(async (transaction) => {
    const updatedUser = await transaction.user.update({
      where: { id: user.id },
      data: { name: input.name },
      select: { id: true, name: true, email: true },
    });

    const updatedProfile = await transaction.riderProfile.update({
      where: { id: riderProfile.id },
      data: {
        phone: input.phone,
        licenseNumber: input.licenseNumber,
        emergencyContact: input.emergencyContact,
      },
    });

    await transaction.auditLog.create({
      data: {
        organizationId: organization.id,
        actorUserId: user.id,
        action: "rider.profile_updated",
        entityType: "rider_profile",
        entityId: riderProfile.id,
        ipHash,
      },
    });

    return { ok: true, user: updatedUser, riderProfile: updatedProfile };
  });
}

export async function sendRiderDispatchMessage({ context, input }) {
  const { user, organization, riderProfile } = context;
  let shipmentId = null;

  if (input.shipmentId) {
    const shipment = await prisma.shipment.findFirst({
      where: {
        id: input.shipmentId,
        organizationId: organization.id,
        assignedRiderId: riderProfile.id,
      },
      select: { id: true, referenceNumber: true },
    });
    if (!shipment) {
      return {
        ok: false,
        statusCode: 404,
        error: "Referenced shipment was not found.",
      };
    }
    shipmentId = shipment.id;
  }

  return prisma.$transaction(async (transaction) => {
    const message = await transaction.dispatchMessage.create({
      data: {
        organizationId: organization.id,
        shipmentId,
        senderUserId: user.id,
        recipientUserId: input.recipientUserId || null,
        body: input.body,
        isUrgent: input.isUrgent,
      },
    });

    const dispatchers = await transaction.membership.findMany({
      where: {
        organizationId: organization.id,
        role: { in: ["OWNER", "ADMIN", "DISPATCHER"] },
      },
      select: { userId: true },
    });

    if (dispatchers.length > 0) {
      await transaction.riderNotification.createMany({
        data: dispatchers.map((member) => ({
          organizationId: organization.id,
          userId: member.userId,
          shipmentId,
          type: input.isUrgent ? "URGENT" : "DISPATCHER_MESSAGE",
          title: `Message from ${user.name || user.email}`,
          message: input.body.slice(0, 300),
        })),
      });
    }

    return { ok: true, message };
  });
}
