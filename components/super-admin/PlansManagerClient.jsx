"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  assignOrganizationPlanAction,
  toggleSubscriptionPlanAction,
  upsertSubscriptionPlanAction,
} from "@/app/actions/super-admin";
import { Button } from "@/components/shared/Button";
import { AdminToast } from "@/components/super-admin/AdminToast";
import { ConfirmActionDialog } from "@/components/super-admin/ConfirmActionDialog";
import {
  BILLING_INTERVALS,
  SUBSCRIPTION_STATUSES,
  formatMoneyCents,
} from "@/lib/super-admin-policy.mjs";

const EMPTY_PLAN = {
  planId: "",
  name: "",
  slug: "",
  description: "",
  priceCents: "0",
  currency: "USD",
  billingInterval: "MONTHLY",
  isActive: true,
  maxUsers: "",
  maxVehicles: "",
  maxMonthlyShipments: "",
  features: "",
};

export function PlansManagerClient({ plans, organizations }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [formState, setFormState] = useState(EMPTY_PLAN);
  const [toggleTarget, setToggleTarget] = useState(null);
  const [toast, setToast] = useState(null);
  const [assignOrgId, setAssignOrgId] = useState(organizations[0]?.id || "");
  const [assignPlanId, setAssignPlanId] = useState(
    plans.find((plan) => plan.isActive)?.id || "",
  );
  const [assignStatus, setAssignStatus] = useState("ACTIVE");
  const [assignReason, setAssignReason] = useState("");

  function handleEditPlan(plan) {
    setFormState({
      planId: plan.id,
      name: plan.name,
      slug: plan.slug,
      description: plan.description || "",
      priceCents: String(plan.priceCents),
      currency: plan.currency,
      billingInterval: plan.billingInterval,
      isActive: plan.isActive,
      maxUsers: plan.maxUsers ? String(plan.maxUsers) : "",
      maxVehicles: plan.maxVehicles ? String(plan.maxVehicles) : "",
      maxMonthlyShipments: plan.maxMonthlyShipments
        ? String(plan.maxMonthlyShipments)
        : "",
      features: Array.isArray(plan.features) ? plan.features.join("\n") : "",
    });
  }

  function handleSavePlan(event) {
    event.preventDefault();
    const formData = new FormData();
    Object.entries(formState).forEach(([key, value]) => {
      if (key === "isActive") {
        formData.set(key, value ? "true" : "false");
      } else {
        formData.set(key, String(value ?? ""));
      }
    });

    startTransition(async () => {
      const result = await upsertSubscriptionPlanAction(null, formData);
      if (result?.error) {
        setToast({ kind: "error", message: result.error });
        return;
      }

      setFormState(EMPTY_PLAN);
      setToast({
        kind: "success",
        message: result?.success || "Subscription plan saved.",
      });
      router.refresh();
    });
  }

  function handleConfirmToggle() {
    if (!toggleTarget) {
      return;
    }

    const formData = new FormData();
    formData.set("planId", toggleTarget.id);
    formData.set("isActive", toggleTarget.isActive ? "false" : "true");

    startTransition(async () => {
      const result = await toggleSubscriptionPlanAction(null, formData);
      setToggleTarget(null);

      if (result?.error) {
        setToast({ kind: "error", message: result.error });
        return;
      }

      setToast({
        kind: "success",
        message: result?.success || "Plan status updated.",
      });
      router.refresh();
    });
  }

  function handleAssignPlan(event) {
    event.preventDefault();
    if (!assignOrgId || !assignPlanId) {
      return;
    }

    const formData = new FormData();
    formData.set("organizationId", assignOrgId);
    formData.set("planId", assignPlanId);
    formData.set("status", assignStatus);
    if (assignReason.trim()) {
      formData.set("reason", assignReason.trim());
    }

    startTransition(async () => {
      const result = await assignOrganizationPlanAction(null, formData);
      if (result?.error) {
        setToast({ kind: "error", message: result.error });
        return;
      }

      setAssignReason("");
      setToast({
        kind: "success",
        message: result?.success || "Plan assigned to organization.",
      });
      router.refresh();
    });
  }

  const activePlans = plans.filter((plan) => plan.isActive);

  return (
    <div className="admin-section-stack">
      {toast ? (
        <AdminToast
          kind={toast.kind}
          message={toast.message}
          onDismiss={() => setToast(null)}
        />
      ) : null}

      <section className="surface-panel workspace-panel">
        <div className="admin-panel-head">
          <div>
            <h2>{formState.planId ? "Edit subscription plan" : "Create subscription plan"}</h2>
            <p className="field-hint">
              Changes to a plan apply to new assignments only; active customer
              subscriptions retain their historical price and interval snapshots.
            </p>
          </div>
          {formState.planId ? (
            <Button
              disabled={isPending}
              onClick={() => setFormState(EMPTY_PLAN)}
              type="button"
              variant="secondary"
            >
              Cancel edit
            </Button>
          ) : null}
        </div>

        <form className="form-stack" onSubmit={handleSavePlan}>
          <div className="admin-form-grid">
            <div className="field">
              <label htmlFor="plan-name">Plan name</label>
              <input
                id="plan-name"
                disabled={isPending}
                maxLength={80}
                minLength={2}
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, name: event.target.value }))
                }
                placeholder="Fleet Starter"
                required
                value={formState.name}
              />
            </div>

            <div className="field">
              <label htmlFor="plan-slug">Slug</label>
              <input
                id="plan-slug"
                disabled={isPending}
                maxLength={80}
                minLength={2}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    slug: event.target.value.toLowerCase(),
                  }))
                }
                placeholder="fleet-starter"
                required
                value={formState.slug}
              />
            </div>

            <div className="field">
              <label htmlFor="plan-price-cents">Price (cents)</label>
              <input
                id="plan-price-cents"
                disabled={isPending}
                min={0}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    priceCents: event.target.value,
                  }))
                }
                required
                type="number"
                value={formState.priceCents}
              />
            </div>

            <div className="field">
              <label htmlFor="plan-currency">Currency</label>
              <input
                id="plan-currency"
                disabled={isPending}
                maxLength={3}
                minLength={3}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    currency: event.target.value.toUpperCase(),
                  }))
                }
                required
                value={formState.currency}
              />
            </div>

            <div className="field">
              <label htmlFor="plan-interval">Billing interval</label>
              <select
                id="plan-interval"
                disabled={isPending}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    billingInterval: event.target.value,
                  }))
                }
                value={formState.billingInterval}
              >
                {BILLING_INTERVALS.map((interval) => (
                  <option key={interval} value={interval}>
                    {interval.toLowerCase()}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="plan-max-users">Max users (optional)</label>
              <input
                id="plan-max-users"
                disabled={isPending}
                min={1}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    maxUsers: event.target.value,
                  }))
                }
                placeholder="Unlimited"
                type="number"
                value={formState.maxUsers}
              />
            </div>

            <div className="field">
              <label htmlFor="plan-max-vehicles">Max vehicles (optional)</label>
              <input
                id="plan-max-vehicles"
                disabled={isPending}
                min={1}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    maxVehicles: event.target.value,
                  }))
                }
                placeholder="Unlimited"
                type="number"
                value={formState.maxVehicles}
              />
            </div>

            <div className="field">
              <label htmlFor="plan-max-shipments">
                Max monthly shipments (optional)
              </label>
              <input
                id="plan-max-shipments"
                disabled={isPending}
                min={1}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    maxMonthlyShipments: event.target.value,
                  }))
                }
                placeholder="Unlimited"
                type="number"
                value={formState.maxMonthlyShipments}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="plan-description">Description</label>
            <input
              id="plan-description"
              disabled={isPending}
              maxLength={1000}
              onChange={(event) =>
                setFormState((prev) => ({
                  ...prev,
                  description: event.target.value,
                }))
              }
              placeholder="Core workspace and role-based dispatch controls"
              value={formState.description}
            />
          </div>

          <div className="field">
            <label htmlFor="plan-features">
              Feature access list (one item per line)
            </label>
            <textarea
              id="plan-features"
              className="admin-textarea"
              disabled={isPending}
              onChange={(event) =>
                setFormState((prev) => ({
                  ...prev,
                  features: event.target.value,
                }))
              }
              placeholder="Role-based team access&#10;Workspace invitations&#10;Audit logging"
              rows={3}
              value={formState.features}
            />
          </div>

          <label className="admin-checkbox">
            <input
              checked={formState.isActive}
              disabled={isPending}
              onChange={(event) =>
                setFormState((prev) => ({
                  ...prev,
                  isActive: event.target.checked,
                }))
              }
              type="checkbox"
            />
            <span>Plan is active and available for new organization assignments</span>
          </label>

          <div>
            <Button loading={isPending} loadingText="Saving…" type="submit">
              {formState.planId ? "Save plan changes" : "Create plan"}
            </Button>
          </div>
        </form>
      </section>

      <section className="surface-panel workspace-panel">
        <h2>Configured plans ({plans.length})</h2>
        {plans.length === 0 ? (
          <p className="empty-state">
            No subscription plans have been created yet. Create a plan above to
            assign it to organizations or set a default onboarding plan.
          </p>
        ) : (
          <div className="table-scroll">
            <table className="members-table">
              <thead>
                <tr>
                  <th scope="col">Plan</th>
                  <th scope="col">Price</th>
                  <th scope="col">Limits</th>
                  <th scope="col">Organizations</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((plan) => (
                  <tr key={plan.id}>
                    <td>
                      <span className="member-name">{plan.name}</span>
                      <span className="member-email">{plan.slug}</span>
                    </td>
                    <td>
                      {formatMoneyCents(plan.priceCents, plan.currency)} /{" "}
                      {plan.billingInterval.toLowerCase()}
                    </td>
                    <td>
                      <span className="admin-meta-text">
                        Users: {plan.maxUsers ?? "Unlimited"} · Vehicles:{" "}
                        {plan.maxVehicles ?? "Unlimited"}
                      </span>
                    </td>
                    <td>
                      {plan.activeSubscriptionCount} active ({plan._count.subscriptions} total)
                    </td>
                    <td>
                      <span
                        className="status-tag"
                        data-status={plan.isActive ? "active" : "deactivated"}
                      >
                        {plan.isActive ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td>
                      <div className="admin-inline-actions">
                        <Button
                          className="admin-button--compact"
                          disabled={isPending}
                          onClick={() => handleEditPlan(plan)}
                          type="button"
                          variant="secondary"
                        >
                          Edit
                        </Button>
                        <Button
                          className="admin-button--compact"
                          disabled={isPending}
                          onClick={() => setToggleTarget(plan)}
                          type="button"
                          variant="secondary"
                        >
                          {plan.isActive ? "Disable" : "Enable"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {organizations.length > 0 && activePlans.length > 0 ? (
        <section className="surface-panel workspace-panel">
          <h2>Assign plan to organization</h2>
          <p className="field-hint">
            Note: Automated payment processor billing is not yet integrated.
            Plan assignments manage workspace entitlements and historical
            subscription records.
          </p>
          <form className="form-stack" onSubmit={handleAssignPlan}>
            <div className="admin-form-row">
              <div className="field">
                <label htmlFor="assign-org-select">Organization</label>
                <select
                  id="assign-org-select"
                  disabled={isPending}
                  onChange={(event) => setAssignOrgId(event.target.value)}
                  value={assignOrgId}
                >
                  {organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name} ({org.status.toLowerCase()})
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="assign-plan-select">Plan</label>
                <select
                  id="assign-plan-select"
                  disabled={isPending}
                  onChange={(event) => setAssignPlanId(event.target.value)}
                  value={assignPlanId}
                >
                  {activePlans.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name} (
                      {formatMoneyCents(plan.priceCents, plan.currency)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="assign-status-select">Status</label>
                <select
                  id="assign-status-select"
                  disabled={isPending}
                  onChange={(event) => setAssignStatus(event.target.value)}
                  value={assignStatus}
                >
                  {SUBSCRIPTION_STATUSES.map((statusOption) => (
                    <option key={statusOption} value={statusOption}>
                      {statusOption.replace("_", " ").toLowerCase()}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="assign-reason">Reason (optional)</label>
              <input
                id="assign-reason"
                disabled={isPending}
                maxLength={500}
                onChange={(event) => setAssignReason(event.target.value)}
                placeholder="Initial plan assignment or commercial adjustment"
                value={assignReason}
              />
            </div>

            <div>
              <Button loading={isPending} loadingText="Assigning…" type="submit">
                Assign subscription
              </Button>
            </div>
          </form>
        </section>
      ) : null}

      <ConfirmActionDialog
        confirmLabel={toggleTarget?.isActive ? "Disable plan" : "Enable plan"}
        description={
          toggleTarget
            ? toggleTarget.isActive
              ? `Disabling "${toggleTarget.name}" prevents new assignments while preserving existing organization subscriptions.`
              : `Enabling "${toggleTarget.name}" makes it available for organization subscriptions.`
            : ""
        }
        isPending={isPending}
        onCancel={() => setToggleTarget(null)}
        onConfirm={handleConfirmToggle}
        open={Boolean(toggleTarget)}
        title={toggleTarget?.isActive ? "Disable subscription plan" : "Enable subscription plan"}
      />
    </div>
  );
}
