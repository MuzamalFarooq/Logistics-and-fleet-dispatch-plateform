"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { updatePlatformSettingsAction } from "@/app/actions/super-admin";
import { Button } from "@/components/shared/Button";
import { AdminToast } from "@/components/super-admin/AdminToast";
import { ConfirmActionDialog } from "@/components/super-admin/ConfirmActionDialog";
import { formatMoneyCents } from "@/lib/super-admin-policy.mjs";

export function PlatformSettingsClient({ initialSettings, plans }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [toast, setToast] = useState(null);
  const [confirmMaintenanceOpen, setConfirmMaintenanceOpen] = useState(false);

  const [values, setValues] = useState({
    platformName: initialSettings.platformName || "CargoNex",
    supportEmail: initialSettings.supportEmail || "",
    supportUrl: initialSettings.supportUrl || "",
    allowOrganizationRegistration: Boolean(
      initialSettings.allowOrganizationRegistration,
    ),
    requireOrganizationApproval: Boolean(
      initialSettings.requireOrganizationApproval,
    ),
    maintenanceMode: Boolean(initialSettings.maintenanceMode),
    defaultPlanId: initialSettings.defaultPlanId || "",
    defaultMaxMembersPerOrg: String(
      initialSettings.defaultMaxMembersPerOrg ?? 25,
    ),
    defaultMaxVehiclesPerOrg: String(
      initialSettings.defaultMaxVehiclesPerOrg ?? 50,
    ),
  });

  function submitSettings() {
    const formData = new FormData();
    formData.set("platformName", values.platformName);
    formData.set("supportEmail", values.supportEmail);
    formData.set("supportUrl", values.supportUrl);
    formData.set(
      "allowOrganizationRegistration",
      values.allowOrganizationRegistration ? "true" : "false",
    );
    formData.set(
      "requireOrganizationApproval",
      values.requireOrganizationApproval ? "true" : "false",
    );
    formData.set("maintenanceMode", values.maintenanceMode ? "true" : "false");
    formData.set("defaultPlanId", values.defaultPlanId);
    formData.set("defaultMaxMembersPerOrg", values.defaultMaxMembersPerOrg);
    formData.set("defaultMaxVehiclesPerOrg", values.defaultMaxVehiclesPerOrg);

    startTransition(async () => {
      const result = await updatePlatformSettingsAction(null, formData);
      setConfirmMaintenanceOpen(false);

      if (result?.error) {
        setToast({ kind: "error", message: result.error });
        return;
      }

      setToast({
        kind: "success",
        message: result?.success || "Platform settings saved.",
      });
      router.refresh();
    });
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (values.maintenanceMode && !initialSettings.maintenanceMode) {
      setConfirmMaintenanceOpen(true);
      return;
    }
    submitSettings();
  }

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
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="admin-form-grid">
            <div className="field">
              <label htmlFor="setting-platform-name">Platform name</label>
              <input
                id="setting-platform-name"
                disabled={isPending}
                maxLength={120}
                minLength={2}
                onChange={(event) =>
                  setValues((prev) => ({
                    ...prev,
                    platformName: event.target.value,
                  }))
                }
                required
                value={values.platformName}
              />
            </div>

            <div className="field">
              <label htmlFor="setting-support-email">Support email</label>
              <input
                id="setting-support-email"
                disabled={isPending}
                maxLength={320}
                onChange={(event) =>
                  setValues((prev) => ({
                    ...prev,
                    supportEmail: event.target.value,
                  }))
                }
                placeholder="support@cargonex.muzamal.site"
                type="email"
                value={values.supportEmail}
              />
            </div>

            <div className="field">
              <label htmlFor="setting-support-url">Support URL</label>
              <input
                id="setting-support-url"
                disabled={isPending}
                maxLength={320}
                onChange={(event) =>
                  setValues((prev) => ({
                    ...prev,
                    supportUrl: event.target.value,
                  }))
                }
                placeholder="https://cargonex.muzamal.site"
                type="url"
                value={values.supportUrl}
              />
            </div>

            <div className="field">
              <label htmlFor="setting-default-plan">
                Default onboarding subscription plan
              </label>
              <select
                id="setting-default-plan"
                disabled={isPending}
                onChange={(event) =>
                  setValues((prev) => ({
                    ...prev,
                    defaultPlanId: event.target.value,
                  }))
                }
                value={values.defaultPlanId}
              >
                <option value="">No automatic plan</option>
                {plans.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.name} (
                    {formatMoneyCents(plan.priceCents, plan.currency)} /{" "}
                    {plan.billingInterval.toLowerCase()})
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="setting-max-members">
                Default max members per organization
              </label>
              <input
                id="setting-max-members"
                disabled={isPending}
                max={100000}
                min={1}
                onChange={(event) =>
                  setValues((prev) => ({
                    ...prev,
                    defaultMaxMembersPerOrg: event.target.value,
                  }))
                }
                required
                type="number"
                value={values.defaultMaxMembersPerOrg}
              />
            </div>

            <div className="field">
              <label htmlFor="setting-max-vehicles">
                Default max vehicles per organization
              </label>
              <input
                id="setting-max-vehicles"
                disabled={isPending}
                max={100000}
                min={1}
                onChange={(event) =>
                  setValues((prev) => ({
                    ...prev,
                    defaultMaxVehiclesPerOrg: event.target.value,
                  }))
                }
                required
                type="number"
                value={values.defaultMaxVehiclesPerOrg}
              />
            </div>
          </div>

          <div className="admin-toggle-list">
            <label className="admin-checkbox">
              <input
                checked={values.allowOrganizationRegistration}
                disabled={isPending}
                onChange={(event) =>
                  setValues((prev) => ({
                    ...prev,
                    allowOrganizationRegistration: event.target.checked,
                  }))
                }
                type="checkbox"
              />
              <span>
                Allow new organization registration during workspace onboarding
              </span>
            </label>

            <label className="admin-checkbox">
              <input
                checked={values.requireOrganizationApproval}
                disabled={isPending}
                onChange={(event) =>
                  setValues((prev) => ({
                    ...prev,
                    requireOrganizationApproval: event.target.checked,
                  }))
                }
                type="checkbox"
              />
              <span>
                Require Super Admin approval for newly registered organizations
                (creates new workspaces in pending status)
              </span>
            </label>

            <label className="admin-checkbox">
              <input
                checked={values.maintenanceMode}
                disabled={isPending}
                onChange={(event) =>
                  setValues((prev) => ({
                    ...prev,
                    maintenanceMode: event.target.checked,
                  }))
                }
                type="checkbox"
              />
              <span>
                Enable platform-wide maintenance mode (pauses organization
                workspaces while keeping /super-admin accessible)
              </span>
            </label>
          </div>

          <div>
            <Button loading={isPending} loadingText="Saving settings…" type="submit">
              Save platform settings
            </Button>
          </div>
        </form>
      </section>

      <ConfirmActionDialog
        confirmLabel="Enable maintenance mode"
        confirmVariant="danger"
        description="Enabling maintenance mode pauses workspace access and invitations for all organization users while keeping Super Admin access active."
        isPending={isPending}
        onCancel={() => setConfirmMaintenanceOpen(false)}
        onConfirm={submitSettings}
        open={confirmMaintenanceOpen}
        title="Enable platform maintenance mode?"
      />
    </div>
  );
}
