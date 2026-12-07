import { randomBytes } from "node:crypto";

export function createOrganizationSlug(name) {
  const base = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);

  return `${base || "workspace"}-${randomBytes(3).toString("hex")}`;
}
