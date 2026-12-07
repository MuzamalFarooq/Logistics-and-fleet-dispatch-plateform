import { CargoNexLoader } from "@/components/shared/CargoNexLoader";

export function LoadingSurface({
  label = "Loading",
  variant = "panel",
  initialMessage = "Preparing logistics workspace...",
  className = "",
}) {
  return (
    <CargoNexLoader
      className={className}
      initialMessage={initialMessage}
      label={label}
      variant={variant}
    />
  );
}
