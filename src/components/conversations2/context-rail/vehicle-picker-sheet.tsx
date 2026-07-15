import { useState } from "react";
import { Car, Plus, Search } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { DEALER_INVENTORY } from "./constants";
import type { VehicleItem } from "./types";

interface VehiclePickerSheetProps {
  open: boolean;
  onClose: () => void;
  excludeIds: string[];
  onPick: (vehicle: VehicleItem) => void;
}

export function VehiclePickerSheet({ open, onClose, excludeIds, onPick }: VehiclePickerSheetProps) {
  const [year, setYear] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [vin, setVin] = useState("");

  const hasFilters = Boolean(year || make || model || vin);
  const results = DEALER_INVENTORY.filter((v) => {
    if (year && String(v.year) !== year.trim()) return false;
    if (make && !v.make.toLowerCase().includes(make.toLowerCase())) return false;
    if (model && !v.model.toLowerCase().includes(model.toLowerCase())) return false;
    if (vin && !v.vin.toLowerCase().includes(vin.toLowerCase())) return false;
    return true;
  });

  const clearFilters = () => {
    setYear("");
    setMake("");
    setModel("");
    setVin("");
  };

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border px-5 py-4">
          <SheetTitle className="flex items-center gap-2 text-[14px]">
            <Car className="h-4 w-4 text-ai" />
            Add Vehicle from Inventory
          </SheetTitle>
          <p className="text-[11.5px] text-muted-foreground">
            Search dealer inventory by year, make, model, or VIN.
          </p>
        </SheetHeader>

        <div className="border-b border-border bg-muted/30 px-5 py-3">
          <div className="grid grid-cols-2 gap-2">
            <InventoryFilterField label="Year" value={year} onChange={setYear} placeholder="2024" />
            <InventoryFilterField
              label="Make"
              value={make}
              onChange={setMake}
              placeholder="Mercedes-Benz"
            />
            <InventoryFilterField
              label="Model"
              value={model}
              onChange={setModel}
              placeholder="EQE"
            />
            <InventoryFilterField label="VIN" value={vin} onChange={setVin} placeholder="W1Y4…" />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">
              {results.length} match{results.length === 1 ? "" : "es"}
            </span>
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="text-[10.5px] font-medium text-muted-foreground hover:text-foreground"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-3">
          {results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Search className="mb-2 h-6 w-6 text-muted-foreground" />
              <p className="text-[12px] text-muted-foreground">No vehicles match these filters.</p>
            </div>
          ) : (
            <ul className="space-y-1.5">
              {results.map((vehicle) => (
                <li key={vehicle.id}>
                  <InventoryResultRow
                    vehicle={vehicle}
                    alreadyAdded={excludeIds.includes(vehicle.id)}
                    onPick={onPick}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

interface InventoryFilterFieldProps {
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
}

function InventoryFilterField({ label, value, onChange, placeholder }: InventoryFilterFieldProps) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-8 rounded-md border border-border bg-background px-2 text-[12px] text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-ai"
      />
    </label>
  );
}

interface InventoryResultRowProps {
  vehicle: VehicleItem;
  alreadyAdded: boolean;
  onPick: (vehicle: VehicleItem) => void;
}

function InventoryResultRow({ vehicle, alreadyAdded, onPick }: InventoryResultRowProps) {
  return (
    <button
      disabled={alreadyAdded}
      onClick={() => onPick(vehicle)}
      className="group flex w-full items-center gap-3 rounded-lg border border-border bg-card p-3 text-left transition-all hover:border-ai/40 hover:bg-ai/5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-border disabled:hover:bg-card"
    >
      <div className="flex h-10 w-12 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground">
        <Car className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[12.5px] font-semibold text-foreground">{vehicle.name}</p>
        <p className="truncate text-[11px] text-muted-foreground">
          {vehicle.trim ?? ""} {vehicle.price ? `· $${vehicle.price.toLocaleString()}` : ""}
        </p>
        <p className="mt-0.5 truncate text-[10.5px] text-muted-foreground">
          VIN {vehicle.vin} · #{vehicle.stock}
        </p>
      </div>
      {alreadyAdded ? (
        <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
          Added
        </span>
      ) : (
        <Plus className="h-4 w-4 text-ai opacity-0 transition-opacity group-hover:opacity-100" />
      )}
    </button>
  );
}
