import Link from "next/link";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";

export function WorkspacePicker({
  memberships,
  basePath,
  description,
}) {
  return (
    <Container as="main" variant="workspace">
      <SectionHeading
        description={description}
        title="Choose a workspace"
        variant="page"
      />
      <div className="workspace-picker">
        {memberships.map((membership) => (
          <Link
            className="workspace-choice"
            href={`${basePath}?organizationId=${encodeURIComponent(membership.organizationId)}`}
            key={membership.organizationId}
          >
            <span>
              <strong>{membership.organization.name}</strong>
              <small>Your role: {membership.role.toLowerCase()}</small>
            </span>
            <span aria-hidden="true">Open</span>
          </Link>
        ))}
      </div>
    </Container>
  );
}
