import { useState } from "react";
import { Car, Plus, Trash2 } from "lucide-react";
import type { Lead2Conv } from "../lead-queue";
import { VehiclePickerSheet } from "./vehicle-picker-sheet";
import type { VehicleItem } from "./types";

interface VehiclesOfInterestCardProps {
  lead: Lead2Conv;
}

export function VehiclesOfInterestCard({ lead }: VehiclesOfInterestCardProps) {
  const [vehicles, setVehicles] = useState<VehicleItem[]>(() => [
    {
      id: "init",
      year: 2024,
      make: "Mercedes-Benz",
      model: lead.vehicle,
      name: lead.vehicle,
      vin: "W1Y4ECVY8PT012345",
      stock: "S24-1187",
    },
  ]);
  const [pickerOpen, setPickerOpen] = useState(false);

  const addVehicle = (vehicle: VehicleItem) => {
    setVehicles((prev) => (prev.some((v) => v.id === vehicle.id) ? prev : [...prev, vehicle]));
    setPickerOpen(false);
  };

  const removeVehicle = (id: string) => {
    setVehicles((prev) => prev.filter((v) => v.id !== id));
  };

  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Vehicles of Interest
        </p>
        <button
          onClick={() => setPickerOpen(true)}
          className="inline-flex items-center gap-1 rounded-md border border-ai/30 bg-ai/10 px-1.5 py-0.5 text-[10px] font-semibold text-ai transition-colors hover:bg-ai/20"
        >
          <Plus className="h-3 w-3" /> Add
        </button>
      </div>

      <div className="mt-2 space-y-1.5">
        {vehicles.length === 0 ? (
          <EmptyVehiclesState />
        ) : (
          vehicles.map((vehicle) => (
            <VehicleRow key={vehicle.id} vehicle={vehicle} onRemove={removeVehicle} />
          ))
        )}
      </div>

      <VehiclePickerSheet
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        excludeIds={vehicles.map((v) => v.id)}
        onPick={addVehicle}
      />
    </div>
  );
}

function EmptyVehiclesState() {
  return (
    <div className="rounded-md border border-dashed border-border px-3 py-4 text-center">
      <p className="text-[11px] text-muted-foreground">No vehicles yet</p>
    </div>
  );
}

interface VehicleRowProps {
  vehicle: VehicleItem;
  onRemove: (id: string) => void;
}

function VehicleRow({ vehicle, onRemove }: VehicleRowProps) {
  return (
    <div className="group flex items-center gap-2 rounded-md border border-border bg-background/40 p-2">
      <div className="flex h-9 w-11 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground">
        <Car className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[12px] font-medium text-foreground">{vehicle.name}</p>
        <p className="truncate text-[10.5px] text-muted-foreground">
          VIN {vehicle.vin.slice(0, 11)}… · #{vehicle.stock}
        </p>
      </div>
      <button
        onClick={() => onRemove(vehicle.id)}
        aria-label="Remove vehicle"
        className="rounded-md border border-border p-1 text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
