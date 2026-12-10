"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  assignOrganizationPlanAction,
  updateOrganizationStatusAction,
} from "@/app/actions/super-admin";
import { Button } from "@/components/shared/Button";
import { AdminToast } from "@/components/super-admin/AdminToast";
import { ConfirmActionDialog } from "@/components/super-admin/ConfirmActionDialog";
import { SUBSCRIPTION_STATUSES } from "@/lib/super-admin-policy.mjs";

const STATUS_ACTIONS = {
  PENDING: [
    {
      nextStatus: "ACTIVE",
      label: "Approve organization",
      title: "Approve organization",
      description:
        "Approving activates this workspace so its owner and members can access CargoNex.",
      confirmLabel: "Approve workspace",
      confirmVariant: "primary",
      requireReason: false,
    },
    {
      nextStatus: "DEACTIVATED",
      label: "Deactivate",
      title: "Deactivate pending organization",
      description:
        "Deactivating blocks workspace access without permanently deleting historical records.",
      confirmLabel: "Deactivate workspace",
      confirmVariant: "danger",
      requireReason: true,
    },
  ],
  ACTIVE: [
    {
      nextStatus: "SUSPENDED",
      label: "Suspend",
      title: "Suspend organization",
      description:
        "Suspending pauses workspace access and invitations while keeping all organization data intact.",
      confirmLabel: "Suspend workspace",
      confirmVariant: "danger",
      requireReason: true,
    },
    {
      nextStatus: "DEACTIVATED",
      label: "Deactivate",
      title: "Deactivate organization",
      description:
        "Deactivating disables this workspace across all members without permanently deleting records.",
      confirmLabel: "Deactivate workspace",
      confirmVariant: "danger",
      requireReason: true,
    },
  ],
  SUSPENDED: [
    {
      nextStatus: "ACTIVE",
      label: "Reactivate",
      title: "Reactivate organization",
      description:
        "Reactivating restores full workspace access for members of this organization.",
      confirmLabel: "Reactivate workspace",
      confirmVariant: "primary",
      requireReason: false,
    },
    {
      nextStatus: "DEACTIVATED",
      label: "Deactivate",
      title: "Deactivate organization",
      description:
        "Deactivating transitions this suspended workspace to deactivated status while preserving records.",
      confirmLabel: "Deactivate workspace",
      confirmVariant: "danger",
      requireReason: true,
    },
  ],
  DEACTIVATED: [
    {
      nextStatus: "ACTIVE",
      label: "Reactivate",
      title: "Reactivate organization",
      description:
        "Reactivating restores active workspace status for this organization.",
      confirmLabel: "Reactivate workspace",
      confirmVariant: "primary",
      requireReason: false,
    },
  ],
};

export function OrganizationActionsClient({
  organization,
  plans = [],
  compact = false,
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingDialog, setPendingDialog] = useState(null);
  const [toast, setToast] = useState(null);
  const [selectedPlanId, setSelectedPlanId] = useState(plans[0]?.id || "");
  const [subscriptionStatus, setSubscriptionStatus] = useState("ACTIVE");
  const [planReason, setPlanReason] = useState("");

  const availableActions = STATUS_ACTIONS[organization.status] || [];

  function handleConfirmStatus(reason) {
    if (!pendingDialog) {
      return;
    }

    const formData = new FormData();
    formData.set("organizationId", organization.id);
    formData.set("status", pendingDialog.nextStatus);
    if (reason) {
      formData.set("reason", reason);
    }

    startTransition(async () => {
      const result = await updateOrganizationStatusAction(null, formData);
      setPendingDialog(null);

      if (result?.error) {
        setToast({ kind: "error", message: result.error });
        return;
      }

      setToast({
        kind: "success",
        message: result?.success || "Organization status updated.",
      });
      router.refresh();
    });
  }

  function handleAssignPlan(event) {
    event.preventDefault();
    if (!selectedPlanId) {
      return;
    }

    const formData = new FormData();
    formData.set("organizationId", organization.id);
    formData.set("planId", selectedPlanId);
    formData.set("status", subscriptionStatus);
    if (planReason.trim()) {
      formData.set("reason", planReason.trim());
    }

    startTransition(async () => {
      const result = await assignOrganizationPlanAction(null, formData);

      if (result?.error) {
        setToast({ kind: "error", message: result.error });
        return;
      }

      setPlanReason("");
      setToast({
        kind: "success",
        message: result?.success || "Subscription plan assigned.",
      });
      router.refresh();
    });
  }

  return (
    <div className={compact ? "admin-inline-actions" : "admin-actions-stack"}>
      {toast ? (
        <AdminToast
          kind={toast.kind}
          message={toast.message}
          onDismiss={() => setToast(null)}
        />
      ) : null}

      <div className="admin-inline-actions">
        {availableActions.map((action) => (
          <Button
            key={action.nextStatus}
            className={
              action.confirmVariant === "danger"
                ? "admin-button--compact admin-button--danger-outline"
                : "admin-button--compact"
            }
            disabled={isPending}
            onClick={() => setPendingDialog(action)}
            variant={action.confirmVariant === "danger" ? "secondary" : "primary"}
          >
            {action.label}
          </Button>
        ))}
      </div>

      {!compact && plans.length > 0 ? (
        <form className="admin-plan-assign-form" onSubmit={handleAssignPlan}>
          <h3>Assign subscription plan</h3>
          <p className="field-hint">
            Assigning a plan records a new immutable subscription snapshot and
            closes any prior active subscription.
          </p>
          <div className="admin-form-row">
            <div className="field">
              <label htmlFor={`plan-select-${organization.id}`}>Plan</label>
              <select
                id={`plan-select-${organization.id}`}
                disabled={isPending}
                onChange={(event) => setSelectedPlanId(event.target.value)}
                value={selectedPlanId}
              >
                {plans.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.name} ({plan.billingInterval.toLowerCase()})
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor={`sub-status-${organization.id}`}>
                Subscription status
              </label>
              <select
                id={`sub-status-${organization.id}`}
                disabled={isPending}
                onChange={(event) => setSubscriptionStatus(event.target.value)}
                value={subscriptionStatus}
              >
                {SUBSCRIPTION_STATUSES.map((statusOption) => (
                  <option key={statusOption} value={statusOption}>
                    {statusOption.replace("_", " ").toLowerCase()}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor={`sub-reason-${organization.id}`}>
                Note (optional)
              </label>
              <input
                id={`sub-reason-${organization.id}`}
                disabled={isPending}
                maxLength={500}
                onChange={(event) => setPlanReason(event.target.value)}
                placeholder="Reason for plan change"
                type="text"
                value={planReason}
              />
            </div>
          </div>

          <Button loading={isPending} loadingText="Assigning…" type="submit">
            Assign plan
          </Button>
        </form>
      ) : null}

      <ConfirmActionDialog
        confirmLabel={pendingDialog?.confirmLabel || "Confirm"}
        confirmVariant={pendingDialog?.confirmVariant || "primary"}
        description={
          pendingDialog
            ? `${pendingDialog.description} Target organization: ${organization.name}.`
            : ""
        }
        isPending={isPending}
        onCancel={() => setPendingDialog(null)}
        onConfirm={handleConfirmStatus}
        open={Boolean(pendingDialog)}
        requireReason={Boolean(pendingDialog?.requireReason)}
        title={pendingDialog?.title || "Confirm action"}
      />
    </div>
  );
}
