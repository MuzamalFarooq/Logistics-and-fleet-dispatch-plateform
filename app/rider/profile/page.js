import { Suspense } from "react";
import { RiderGuard } from "@/components/rider/RiderGuard";
import { RiderProfileForm } from "@/components/rider/RiderProfileForm";
import { AdminPageSkeleton } from "@/components/super-admin/AdminSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export const metadata = {
  title: "Rider Profile & Vehicle | CargoNex Rider",
};

async function RiderProfileContent({ searchParams }) {
  const params = await searchParams;
  const organizationId =
    typeof params?.organizationId === "string" ? params.organizationId : null;

  return (
    <RiderGuard callbackPath="/rider/profile" organizationId={organizationId}>
      {(context) => {
        const { user, organization, membership, riderProfile } = context;

        return (
          <div className="rider-page">
            <header className="rider-page-head">
              <div>
                <h1>Profile & Assigned Vehicle</h1>
                <p>
                  Personal contact details and dispatcher-assigned fleet equipment in{" "}
                  {organization.name}.
                </p>
              </div>
            </header>

            <div className="rider-dashboard-grid">
              <Card as="section" title="Account & Organization Identity">
                <dl className="rider-route-dl">
                  <div>
                    <dt>Email address</dt>
                    <dd>{user.email}</dd>
                  </div>
                  <div>
                    <dt>Organization</dt>
                    <dd>{organization.name}</dd>
                  </div>
                  <div>
                    <dt>Workspace role</dt>
                    <dd>
                      <Badge variant="role">{membership.role}</Badge>
                    </dd>
                  </div>
                  <div>
                    <dt>Employee / Rider ID</dt>
                    <dd>{riderProfile.employeeCode || "Assigned by dispatcher"}</dd>
                  </div>
                  <div>
                    <dt>Rider account status</dt>
                    <dd>
                      <Badge status={riderProfile.status} variant="status">
                        {riderProfile.status}
                      </Badge>
                    </dd>
                  </div>
                </dl>

                <p className="admin-subtext">
                  Organization role, account status, and assigned vehicle are controlled exclusively
                  by your organization administrators.
                </p>
              </Card>

              <Card as="section" title="Assigned Fleet Vehicle">
                {riderProfile.assignedVehicle ? (
                  <dl className="rider-route-dl">
                    <div>
                      <dt>Registration number</dt>
                      <dd>{riderProfile.assignedVehicle.registrationNumber}</dd>
                    </div>
                    <div>
                      <dt>Vehicle type</dt>
                      <dd>{riderProfile.assignedVehicle.vehicleType}</dd>
                    </div>
                    <div>
                      <dt>Capacity</dt>
                      <dd>
                        {riderProfile.assignedVehicle.capacityLabel || "Standard"}{" "}
                        {riderProfile.assignedVehicle.maxWeightKg
                          ? `(${riderProfile.assignedVehicle.maxWeightKg} kg max)`
                          : ""}
                      </dd>
                    </div>
                    <div>
                      <dt>Vehicle status</dt>
                      <dd>
                        <Badge status={riderProfile.assignedVehicle.status} variant="status">
                          {riderProfile.assignedVehicle.status}
                        </Badge>
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <p className="admin-subtext">
                    No default fleet vehicle is currently assigned to your rider profile. Vehicle
                    assignments can still appear per shipment.
                  </p>
                )}
              </Card>
            </div>

            <Card as="section" title="Update Approved Personal Details">
              <RiderProfileForm
                organizationId={organization.id}
                riderProfile={riderProfile}
                user={user}
              />
            </Card>
          </div>
        );
      }}
    </RiderGuard>
  );
}

export default function RiderProfilePage({ searchParams }) {
  return (
    <Suspense fallback={<AdminPageSkeleton label="Loading rider profile" />}>
      <RiderProfileContent searchParams={searchParams} />
    </Suspense>
  );
}
