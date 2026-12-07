import { CargoNexLoader } from "@/components/shared/CargoNexLoader";

export default function RootLoading() {
  return (
    <CargoNexLoader
      initialMessage="Initializing CargoNex..."
      label="Loading CargoNex"
      variant="fullscreen"
    />
  );
}
