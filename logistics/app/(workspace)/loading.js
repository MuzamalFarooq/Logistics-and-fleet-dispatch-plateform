import { LoadingSurface } from "@/components/shared/LoadingSurface";

export default function WorkspaceLoading() {
  return (
    <LoadingSurface
      initialMessage="Loading fleet operations..."
      label="Loading workspace"
      variant="panel"
    />
  );
}
