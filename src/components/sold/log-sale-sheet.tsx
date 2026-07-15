import { useEffect, useMemo, useState } from "react";
import { CalendarIcon, Search, Car, User, X } from "lucide-react";
import { format } from "date-fns";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useSold } from "./sold-context";
import { useRole } from "@/components/role-context";
import { vehicles as inventoryVehicles, type Vehicle } from "@/lib/cartelligent-data";
import { leads as allLeads, type Lead } from "@/lib/leads-data";
import type { SoldRecord, VehicleCondition } from "@/lib/sold-data";

type Prefill = Partial<SoldRecord> & {
  customer?: Partial<SoldRecord["customer"]>;
  vehicle?: Partial<SoldRecord["vehicle"]>;
};

export function LogSaleSheet({
  open,
  onOpenChange,
  prefill,
  editingRecord,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prefill?: Prefill;
  editingRecord?: SoldRecord | null;
  onSaved?: (r: SoldRecord) => void;
}) {
  const { addSale, updateSale } = useSold();
  const { name: roleName } = useRole();
  const isEdit = !!editingRecord;

  // Customer (from leads only)
  const [leadQuery, setLeadQuery] = useState("");
  const [pickedLead, setPickedLead] = useState<Lead | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  // Vehicle (from inventory)
  const [vehicleQuery, setVehicleQuery] = useState("");
  const [pickedVehicle, setPickedVehicle] = useState<Vehicle | null>(null);
  const [fallbackVehicle, setFallbackVehicle] = useState<SoldRecord["vehicle"] | null>(null);

  // Sale date only
  const [saleDate, setSaleDate] = useState<Date>(new Date());

  const resolveVehicle = (
    v?: Partial<SoldRecord["vehicle"]>,
  ): { picked: Vehicle | null; fallback: SoldRecord["vehicle"] | null } => {
    if (!v) return { picked: null, fallback: null };
    const match = inventoryVehicles.find(
      (iv) =>
        (v.vin && iv.vin && iv.vin.toLowerCase() === v.vin.toLowerCase()) ||
        (v.stock && iv.stock.toLowerCase() === v.stock.toLowerCase()) ||
        (v.year === iv.year &&
          v.make?.toLowerCase() === iv.make.toLowerCase() &&
          v.model?.toLowerCase() === iv.model.toLowerCase()),
    );
    if (match) return { picked: match, fallback: null };
    if (v.make || v.model) {
      return {
        picked: null,
        fallback: {
          year: v.year ?? new Date().getFullYear(),
          make: v.make ?? "",
          model: v.model ?? "",
          trim: v.trim,
          vin: v.vin,
          stock: v.stock,
          condition: (v.condition as VehicleCondition) ?? "used",
        },
      };
    }
    return { picked: null, fallback: null };
  };

  useEffect(() => {
    if (!open) return;
    const src: Prefill | undefined = editingRecord ?? prefill;

    setPickedLead(null);
    setLeadQuery("");
    setName(src?.customer?.name ?? "");
    setPhone(src?.customer?.phone ?? "");
    setEmail(src?.customer?.email ?? "");

    setVehicleQuery("");
    const resolved = resolveVehicle(src?.vehicle);
    setPickedVehicle(resolved.picked);
    setFallbackVehicle(resolved.fallback);

    setSaleDate(src?.saleDate ? new Date(src.saleDate) : new Date());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, prefill, editingRecord, roleName]);

  const leadMatches = useMemo(() => {
    const q = leadQuery.trim().toLowerCase();
    const base = allLeads;
    if (!q) return base.slice(0, 6);
    return base
      .filter((l) =>
        `${l.customer} ${l.email ?? ""} ${l.phone ?? ""} ${l.vehicle}`.toLowerCase().includes(q),
      )
      .slice(0, 8);
  }, [leadQuery]);

  const vehicleMatches = useMemo(() => {
    const q = vehicleQuery.trim().toLowerCase();
    const list = inventoryVehicles;
    if (!q) return list.slice(0, 6);
    return list
      .filter((v) =>
        `${v.year} ${v.make} ${v.model} ${v.trim ?? ""} ${v.stock} ${v.vin ?? ""}`
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 8);
  }, [vehicleQuery]);

  const pickLead = (l: Lead) => {
    setPickedLead(l);
    setName(l.customer);
    setPhone(l.phone ?? "");
    setEmail(l.email ?? "");
  };

  const clearLead = () => {
    setPickedLead(null);
    setName("");
    setPhone("");
    setEmail("");
  };

  const hasVehicle = !!pickedVehicle || !!fallbackVehicle;
  const canSave = useMemo(() => name.trim().length > 0 && hasVehicle, [name, hasVehicle]);

  const buildVehicleField = (): SoldRecord["vehicle"] => {
    if (pickedVehicle) {
      return {
        year: pickedVehicle.year,
        make: pickedVehicle.make,
        model: pickedVehicle.model,
        trim: pickedVehicle.trim,
        vin: pickedVehicle.vin,
        stock: pickedVehicle.stock,
        condition: pickedVehicle.condition,
      };
    }
    return (
      fallbackVehicle ?? {
        year: new Date().getFullYear(),
        make: "",
        model: "",
        condition: "used",
      }
    );
  };

  const handleSave = () => {
    if (!canSave) return;
    const vehicle = buildVehicleField();
    const payload = {
      saleDate: saleDate.toISOString(),
      customer: { name: name.trim(), phone: phone.trim(), email: email.trim() },
      vehicle,
      price: pickedVehicle?.price ?? 0,
      gross: undefined,
      dealType: "cash" as const,
      tradeIn: undefined,
      salesperson: roleName,
      sourceLeadId: pickedLead?.id ?? editingRecord?.sourceLeadId ?? prefill?.sourceLeadId,
      enteredVia: editingRecord?.enteredVia ?? prefill?.enteredVia ?? "manual",
    };

    let record: SoldRecord;
    if (isEdit && editingRecord) {
      record = updateSale(editingRecord.id, payload) ?? { ...editingRecord, ...payload };
      toast.success("Sale updated", {
        description: `${record.vehicle.year} ${record.vehicle.make} ${record.vehicle.model} \u00b7 ${record.customer.name}`,
      });
    } else {
      record = addSale(payload);
      toast.success("Sale logged", {
        description: `${record.vehicle.year} ${record.vehicle.make} ${record.vehicle.model} \u00b7 ${record.customer.name}`,
      });
    }
    onSaved?.(record);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-[520px]">
        <SheetHeader className="border-b border-border px-6 py-4 text-left">
          <SheetTitle>{isEdit ? "Edit sale" : "Log a sale"}</SheetTitle>
          <SheetDescription>
            {isEdit
              ? "Update this sold record."
              : "Pick a lead and a vehicle from inventory. Required fields are marked with *."}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* Customer — from leads only */}
          <Section title="Customer">
            {pickedLead ? (
              <div className="flex items-center gap-3 rounded-lg border border-ai/40 bg-ai-soft/60 p-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-background text-[11px] font-semibold text-foreground">
                  {pickedLead.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-semibold text-foreground">
                    {pickedLead.customer}
                  </div>
                  <div className="truncate text-[11px] text-muted-foreground">
                    {pickedLead.phone ?? pickedLead.email ?? pickedLead.id} \u00b7{" "}
                    {pickedLead.vehicle}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={clearLead}
                  className="text-muted-foreground hover:text-foreground"
                  aria-label="Clear lead"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={leadQuery}
                    onChange={(e) => setLeadQuery(e.target.value)}
                    placeholder="Search leads by name, phone, email"
                    className="pl-8"
                  />
                </div>
                <div className="max-h-56 overflow-y-auto rounded-lg border border-border bg-background">
                  {leadMatches.length === 0 ? (
                    <div className="flex items-center gap-2 px-3 py-3 text-[12px] text-muted-foreground">
                      <User className="h-3.5 w-3.5" /> No matching leads
                    </div>
                  ) : (
                    leadMatches.map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => pickLead(l)}
                        className="flex w-full items-center gap-3 border-b border-border/60 px-2.5 py-2 text-left transition-colors last:border-b-0 hover:bg-muted"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-[11px] font-semibold text-foreground">
                          {l.initials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[12.5px] font-medium text-foreground">
                            {l.customer}
                          </div>
                          <div className="truncate text-[10.5px] text-muted-foreground">
                            {l.phone ?? l.email ?? l.id} \u00b7 {l.vehicle}
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </>
            )}
          </Section>

          {/* Vehicle */}
          <Section title="Vehicle">
            {pickedVehicle ? (
              <div className="flex items-center gap-3 rounded-lg border border-ai/40 bg-ai-soft/60 p-2.5">
                <img
                  src={pickedVehicle.thumbnail}
                  alt={`${pickedVehicle.year} ${pickedVehicle.make} ${pickedVehicle.model}`}
                  className="h-10 w-14 rounded-md object-cover"
                  loading="lazy"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-semibold text-foreground">
                    {pickedVehicle.year} {pickedVehicle.make} {pickedVehicle.model}
                    {pickedVehicle.trim ? ` \u00b7 ${pickedVehicle.trim}` : ""}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    Stock {pickedVehicle.stock} \u00b7 ${pickedVehicle.price.toLocaleString()}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPickedVehicle(null)}
                  className="text-muted-foreground hover:text-foreground"
                  aria-label="Clear vehicle"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : fallbackVehicle ? (
              <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/40 p-2.5">
                <div className="flex h-10 w-14 items-center justify-center rounded-md bg-background">
                  <Car className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-semibold text-foreground">
                    {fallbackVehicle.year} {fallbackVehicle.make} {fallbackVehicle.model}
                    {fallbackVehicle.trim ? ` \u00b7 ${fallbackVehicle.trim}` : ""}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {fallbackVehicle.stock
                      ? `Stock ${fallbackVehicle.stock}`
                      : "Off-inventory vehicle"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFallbackVehicle(null)}
                  className="text-muted-foreground hover:text-foreground"
                  aria-label="Clear vehicle"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={vehicleQuery}
                    onChange={(e) => setVehicleQuery(e.target.value)}
                    placeholder="Search inventory by year, make, model, VIN, or stock"
                    className="pl-8"
                  />
                </div>
                <div className="mt-2 max-h-56 overflow-y-auto rounded-lg border border-border bg-background">
                  {vehicleMatches.length === 0 ? (
                    <div className="flex items-center gap-2 px-3 py-3 text-[12px] text-muted-foreground">
                      <Car className="h-3.5 w-3.5" /> No matches in inventory
                    </div>
                  ) : (
                    vehicleMatches.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setPickedVehicle(v)}
                        className="flex w-full items-center gap-3 border-b border-border/60 px-2.5 py-1.5 text-left transition-colors last:border-b-0 hover:bg-muted"
                      >
                        <img
                          src={v.thumbnail}
                          alt={`${v.year} ${v.make} ${v.model}`}
                          className="h-9 w-12 rounded object-cover"
                          loading="lazy"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[12.5px] font-medium text-foreground">
                            {v.year} {v.make} {v.model}
                            {v.trim ? ` \u00b7 ${v.trim}` : ""}
                          </div>
                          <div className="text-[10.5px] text-muted-foreground">
                            Stock {v.stock} \u00b7 ${v.price.toLocaleString()}
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </>
            )}
          </Section>

          {/* Sale date */}
          <Section title="Sale date">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !saleDate && "text-muted-foreground",
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {saleDate ? format(saleDate, "PPP") : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={saleDate}
                  onSelect={(d) => d && setSaleDate(d)}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
          </Section>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border bg-card px-6 py-3">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button disabled={!canSave} onClick={handleSave}>
            {isEdit ? "Save changes" : "Save sale"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-5 space-y-3 last:mb-0">
      <h3 className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </h3>
      {children}
    </section>
  );
}
