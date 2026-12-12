import "server-only";
import bcrypt from "bcryptjs";
import { normalizeEmail } from "@/lib/invitations.mjs";
import { prisma } from "@/lib/prisma";
import { validateShipmentTransition } from "@/lib/shipment-workflow.mjs";

export async function createWorkspaceVehicle({
  organizationId,
  actorUserId,
  input,
  ipHash = null,
}) {
  return prisma.$transaction(async (transaction) => {
    const existing = await transaction.vehicle.findUnique({
      where: {
        organizationId_registrationNumber: {
          organizationId,
          registrationNumber: input.registrationNumber,
        },
      },
      select: { id: true },
    });

    if (existing) {
      return {
        ok: false,
        statusCode: 409,
        error: "A vehicle with this registration number already exists in this organization.",
      };
    }

    const vehicle = await transaction.vehicle.create({
      data: {
        organizationId,
        registrationNumber: input.registrationNumber,
        vehicleType: input.vehicleType,
        capacityLabel: input.capacityLabel,
        maxWeightKg: input.maxWeightKg,
      },
    });

    await transaction.auditLog.create({
      data: {
        organizationId,
        actorUserId,
        action: "vehicle.created",
        entityType: "vehicle",
        entityId: vehicle.id,
        ipHash,
        metadata: { registrationNumber: vehicle.registrationNumber },
      },
    });

    return { ok: true, vehicle };
  });
}

export async function createWorkspaceRiderAccount({
  organizationId,
  actorUserId,
  input,
  ipHash = null,
}) {
  const email = normalizeEmail(input.email);
  const passwordHash = await bcrypt.hash(input.password, 12);

  return prisma.$transaction(async (transaction) => {
    const [existingUser, settings, memberCount, activeSub] = await Promise.all([
      transaction.user.findUnique({
        where: { email },
        select: { id: true, platformRole: true },
      }),
      transaction.platformSetting.findUnique({
        where: { id: "default" },
        select: { defaultMaxMembersPerOrg: true },
      }),
      transaction.membership.count({ where: { organizationId } }),
      transaction.subscription.findFirst({
        where: { organizationId, status: { in: ["ACTIVE", "TRIALING"] } },
        orderBy: { createdAt: "desc" },
        select: { plan: { select: { maxUsers: true } } },
      }),
    ]);

    if (existingUser) {
      return {
        ok: false,
        statusCode: 409,
        error: "An account with this email already exists. Invite them via Team instead.",
      };
    }

    const maxMembers =
      activeSub?.plan?.maxUsers ?? settings?.defaultMaxMembersPerOrg ?? 25;
    if (maxMembers > 0 && memberCount >= maxMembers) {
      return {
        ok: false,
        statusCode: 400,
        error: `Workspace member limit (${maxMembers}) reached.`,
      };
    }

    let validVehicleId = null;
    if (input.assignedVehicleId) {
      const vehicle = await transaction.vehicle.findFirst({
        where: { id: input.assignedVehicleId, organizationId },
        select: { id: true },
      });
      if (!vehicle) {
        return { ok: false, statusCode: 400, error: "Selected vehicle was not found." };
      }
      validVehicleId = vehicle.id;
    }

    const user = await transaction.user.create({
      data: {
        name: input.name,
        email,
        passwordHash,
        emailVerified: new Date(),
        platformRole: "USER",
      },
      select: { id: true, name: true, email: true },
    });

    await transaction.membership.create({
      data: {
        organizationId,
        userId: user.id,
        role: "RIDER",
      },
    });

    const riderProfile = await transaction.riderProfile.create({
      data: {
        organizationId,
        userId: user.id,
        employeeCode: input.employeeCode,
        phone: input.phone,
        licenseNumber: input.licenseNumber,
        assignedVehicleId: validVehicleId,
        status: "ACTIVE",
      },
    });

    await transaction.auditLog.create({
      data: {
        organizationId,
        actorUserId,
        action: "rider.account_created",
        entityType: "rider_profile",
        entityId: riderProfile.id,
        ipHash,
        metadata: { userId: user.id, assignedVehicleId: validVehicleId },
      },
    });

    return { ok: true, user, riderProfile };
  });
}

export async function updateWorkspaceRiderProfile({
  organizationId,
  actorUserId,
  input,
  ipHash = null,
}) {
  return prisma.$transaction(async (transaction) => {
    const existing = await transaction.riderProfile.findFirst({
      where: { id: input.riderProfileId, organizationId },
      select: { id: true, userId: true, status: true, assignedVehicleId: true },
    });

    if (!existing) {
      return { ok: false, statusCode: 404, error: "Rider profile was not found." };
    }

    let validVehicleId = null;
    if (input.assignedVehicleId) {
      const vehicle = await transaction.vehicle.findFirst({
        where: { id: input.assignedVehicleId, organizationId },
        select: { id: true },
      });
      if (!vehicle) {
        return { ok: false, statusCode: 400, error: "Selected vehicle was not found." };
      }
      validVehicleId = vehicle.id;
    }

    await transaction.user.update({
      where: { id: existing.userId },
      data: { name: input.name },
    });

    const updated = await transaction.riderProfile.update({
      where: { id: existing.id },
      data: {
        employeeCode: input.employeeCode,
        phone: input.phone,
        licenseNumber: input.licenseNumber,
        emergencyContact: input.emergencyContact,
        status: input.status,
        statusReason: input.statusReason,
        assignedVehicleId: validVehicleId,
      },
    });

    await transaction.auditLog.create({
      data: {
        organizationId,
        actorUserId,
        action: "rider.profile_admin_updated",
        entityType: "rider_profile",
        entityId: existing.id,
        reason: input.statusReason,
        ipHash,
        metadata: {
          previousStatus: existing.status,
          newStatus: input.status,
          assignedVehicleId: validVehicleId,
        },
      },
    });

    return { ok: true, riderProfile: updated };
  });
}

export async function createWorkspaceShipment({
  organizationId,
  actorUserId,
  input,
  ipHash = null,
}) {
  return prisma.$transaction(async (transaction) => {
    const dup = await transaction.shipment.findUnique({
      where: {
        organizationId_referenceNumber: {
          organizationId,
          referenceNumber: input.referenceNumber,
        },
      },
      select: { id: true },
    });

    if (dup) {
      return {
        ok: false,
        statusCode: 409,
        error: "A shipment with this reference number already exists.",
      };
    }

    let rider = null;
    if (input.assignedRiderId) {
      rider = await transaction.riderProfile.findFirst({
        where: { id: input.assignedRiderId, organizationId, status: "ACTIVE" },
        select: { id: true, userId: true, assignedVehicleId: true },
      });
      if (!rider) {
        return {
          ok: false,
          statusCode: 400,
          error: "Selected rider must be active in this organization.",
        };
      }
    }

    let vehicleId = rider?.assignedVehicleId || null;
    if (input.assignedVehicleId) {
      const vehicle = await transaction.vehicle.findFirst({
        where: { id: input.assignedVehicleId, organizationId },
        select: { id: true },
      });
      if (!vehicle) {
        return { ok: false, statusCode: 400, error: "Selected vehicle was not found." };
      }
      vehicleId = vehicle.id;
    }

    const shipment = await transaction.shipment.create({
      data: {
        organizationId,
        referenceNumber: input.referenceNumber,
        assignedRiderId: rider?.id || null,
        assignedVehicleId: vehicleId,
        createdById: actorUserId,
        status: "ASSIGNED",
        priority: input.priority,
        customerName: input.customerName,
        customerPhone: input.customerPhone,
        customerEmail: input.customerEmail || null,
        pickupAddress: input.pickupAddress,
        pickupLat: input.pickupLat,
        pickupLng: input.pickupLng,
        pickupContactName: input.pickupContactName,
        pickupContactPhone: input.pickupContactPhone,
        deliveryAddress: input.deliveryAddress,
        deliveryLat: input.deliveryLat,
        deliveryLng: input.deliveryLng,
        deliveryContactName: input.deliveryContactName,
        deliveryContactPhone: input.deliveryContactPhone,
        packageDescription: input.packageDescription,
        packageQuantity: input.packageQuantity,
        specialInstructions: input.specialInstructions,
        expectedPickupAt: input.expectedPickupAt
          ? new Date(input.expectedPickupAt)
          : null,
        expectedDeliveryAt: input.expectedDeliveryAt
          ? new Date(input.expectedDeliveryAt)
          : null,
      },
    });

    await transaction.deliveryStatusHistory.create({
      data: {
        shipmentId: shipment.id,
        organizationId,
        actorUserId,
        previousStatus: null,
        newStatus: "ASSIGNED",
        notes: "Shipment created by dispatch.",
      },
    });

    if (rider) {
      await transaction.riderNotification.create({
        data: {
          organizationId,
          userId: rider.userId,
          shipmentId: shipment.id,
          type: shipment.priority === "URGENT" ? "URGENT" : "ASSIGNMENT",
          title: `New delivery assigned: ${shipment.referenceNumber}`,
          message: `Pickup: ${shipment.pickupAddress} -> Drop-off: ${shipment.deliveryAddress}`,
        },
      });
    }

    await transaction.auditLog.create({
      data: {
        organizationId,
        actorUserId,
        action: "shipment.created",
        entityType: "shipment",
        entityId: shipment.id,
        ipHash,
        metadata: {
          referenceNumber: shipment.referenceNumber,
          assignedRiderId: shipment.assignedRiderId,
        },
      },
    });

    return { ok: true, shipment };
  });
}

export async function assignOrUpdateWorkspaceShipment({
  organizationId,
  actorUserId,
  shipmentId,
  assignedRiderId = null,
  assignedVehicleId = null,
  nextStatus = null,
  notes = null,
  ipHash = null,
}) {
  return prisma.$transaction(async (transaction) => {
    const shipment = await transaction.shipment.findFirst({
      where: { id: shipmentId, organizationId },
    });

    if (!shipment) {
      return { ok: false, statusCode: 404, error: "Shipment was not found." };
    }

    const updateData = {};
    let newRider = null;

    if (assignedRiderId) {
      newRider = await transaction.riderProfile.findFirst({
        where: { id: assignedRiderId, organizationId, status: "ACTIVE" },
        select: { id: true, userId: true, assignedVehicleId: true },
      });
      if (!newRider) {
        return { ok: false, statusCode: 400, error: "Target rider must be active." };
      }
      updateData.assignedRiderId = newRider.id;
      if (!assignedVehicleId && newRider.assignedVehicleId) {
        updateData.assignedVehicleId = newRider.assignedVehicleId;
      }
    }

    if (assignedVehicleId) {
      const vehicle = await transaction.vehicle.findFirst({
        where: { id: assignedVehicleId, organizationId },
        select: { id: true },
      });
      if (!vehicle) {
        return { ok: false, statusCode: 400, error: "Target vehicle was not found." };
      }
      updateData.assignedVehicleId = vehicle.id;
    }

    if (nextStatus && nextStatus !== shipment.status) {
      const validation = validateShipmentTransition({
        currentStatus: shipment.status,
        nextStatus,
        actorType: "DISPATCHER",
        notes,
        failureReason: notes,
      });
      if (!validation.ok) {
        return { ok: false, statusCode: 400, error: validation.error };
      }
      updateData.status = nextStatus;
      if (validation.failureReason) {
        updateData.failureReason = validation.failureReason;
      }
    }

    const updated = await transaction.shipment.update({
      where: { id: shipment.id },
      data: updateData,
    });

    if (nextStatus && nextStatus !== shipment.status) {
      await transaction.deliveryStatusHistory.create({
        data: {
          shipmentId: shipment.id,
          organizationId,
          actorUserId,
          previousStatus: shipment.status,
          newStatus: nextStatus,
          notes: notes || null,
        },
      });
    }

    if (newRider && newRider.id !== shipment.assignedRiderId) {
      await transaction.riderNotification.create({
        data: {
          organizationId,
          userId: newRider.userId,
          shipmentId: shipment.id,
          type: shipment.assignedRiderId ? "REASSIGNMENT" : "ASSIGNMENT",
          title: `Delivery assigned: ${shipment.referenceNumber}`,
          message: `Pickup: ${shipment.pickupAddress} -> Delivery: ${shipment.deliveryAddress}`,
        },
      });
    }

    if (nextStatus === "CANCELLED" && shipment.assignedRiderId) {
      const oldRider = await transaction.riderProfile.findUnique({
        where: { id: shipment.assignedRiderId },
        select: { userId: true },
      });
      if (oldRider) {
        await transaction.riderNotification.create({
          data: {
            organizationId,
            userId: oldRider.userId,
            shipmentId: shipment.id,
            type: "CANCELLED",
            title: `Shipment cancelled: ${shipment.referenceNumber}`,
            message: notes || "This shipment was cancelled by dispatch.",
          },
        });
      }
    }

    await transaction.auditLog.create({
      data: {
        organizationId,
        actorUserId,
        action: "shipment.dispatch_updated",
        entityType: "shipment",
        entityId: shipment.id,
        reason: notes,
        ipHash,
        metadata: {
          previousStatus: shipment.status,
          newStatus: updated.status,
          assignedRiderId: updated.assignedRiderId,
        },
      },
    });

    return { ok: true, shipment: updated };
  });
}

export async function resolveWorkspaceIncident({
  organizationId,
  actorUserId,
  input,
  ipHash = null,
}) {
  return prisma.$transaction(async (transaction) => {
    const incident = await transaction.deliveryIncident.findFirst({
      where: { id: input.incidentId, organizationId },
    });

    if (!incident) {
      return { ok: false, statusCode: 404, error: "Incident was not found." };
    }

    const updated = await transaction.deliveryIncident.update({
      where: { id: incident.id },
      data: {
        status: input.status,
        resolutionNotes: input.resolutionNotes,
        resolvedById: actorUserId,
        resolvedAt:
          input.status === "RESOLVED" || input.status === "DISMISSED"
            ? new Date()
            : null,
      },
    });

    await transaction.auditLog.create({
      data: {
        organizationId,
        actorUserId,
        action: "incident.status_updated",
        entityType: "delivery_incident",
        entityId: incident.id,
        reason: input.resolutionNotes,
        ipHash,
        metadata: { previousStatus: incident.status, newStatus: input.status },
      },
    });

    return { ok: true, incident: updated };
  });
}

export async function sendDispatcherToRiderMessage({
  organizationId,
  actorUserId,
  input,
}) {
  return prisma.$transaction(async (transaction) => {
    let recipientUserId = input.recipientUserId || null;

    if (input.shipmentId) {
      const shipment = await transaction.shipment.findFirst({
        where: { id: input.shipmentId, organizationId },
        select: {
          id: true,
          assignedRider: { select: { userId: true } },
        },
      });
      if (!shipment) {
        return { ok: false, statusCode: 404, error: "Shipment was not found." };
      }
      if (!recipientUserId && shipment.assignedRider?.userId) {
        recipientUserId = shipment.assignedRider.userId;
      }
    }

    const message = await transaction.dispatchMessage.create({
      data: {
        organizationId,
        shipmentId: input.shipmentId || null,
        senderUserId: actorUserId,
        recipientUserId,
        body: input.body,
        isUrgent: input.isUrgent,
      },
    });

    if (recipientUserId) {
      await transaction.riderNotification.create({
        data: {
          organizationId,
          userId: recipientUserId,
          shipmentId: input.shipmentId || null,
          type: input.isUrgent ? "URGENT" : "DISPATCHER_MESSAGE",
          title: input.isUrgent ? "Urgent dispatch instruction" : "Dispatcher message",
          message: input.body.slice(0, 300),
        },
      });
    }

    return { ok: true, message };
  });
}
