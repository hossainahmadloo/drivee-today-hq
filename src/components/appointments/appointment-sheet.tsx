import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Calendar, Car, Check, MapPin, Sparkles, User } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { SearchableSelect, type SearchableOption } from "./searchable-select";
import { leads2 } from "@/lib/leads2-data";
import { DEALER_INVENTORY } from "@/components/conversations2/context-rail/constants";
import { TEAM } from "@/lib/team";

const APPT_LOCATIONS = [
  "Showroom · Avenel, NJ",
  "Showroom · Edison, NJ",
  "Service Bay · Avenel, NJ",
  "Customer's home",
  "Off-site / Remote",
];

// ============================================================
// AppointmentSheet
// Single right-rail Sheet for creating / editing appointments.
// Used by /appointments (new) and conversations2 action cockpit
// (create + edit) so we keep one consistent ecosystem.
// ============================================================

export type AppointmentDraft = {
  date: string;
  time: string;
  type: string;
  assignedTo: string;
  location: string;
  notes: string;
  customer?: string;
  vehicle?: string;
};

export const DEFAULT_APPT_TYPES = [
  "Test drive",
  "Sales consultation",
  "Finance & paperwork",
  "Service",
  "Other",
];

export const APPT_TIME_SLOTS = [
  "9:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "1:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
];

export const APPT_SUGGESTED_SLOTS: { date: string; time: string; reason: string }[] = [
  { date: "Tue, Apr 1", time: "11:00 AM", reason: "Customer's last reply window" },
  { date: "Wed, Apr 2", time: "2:30 PM", reason: "Best fit · low rep load" },
  { date: "Sat, Apr 5", time: "10:00 AM", reason: "Weekend preference detected" },
];

export const DEFAULT_APPT_LOCATION = "Showroom · Avenel, NJ";

export interface AppointmentSheetProps {
  open: boolean;
  mode: "create" | "edit";
  initial?: Partial<AppointmentDraft>;
  /** Show customer + vehicle text fields (used on /appointments). */
  showCustomerVehicle?: boolean;
  /** Override the list of purpose chips. */
  types?: string[];
  /** Eyebrow label, e.g. "Drivee · new appointment" suffix. */
  eyebrow?: string;
  /** Title shown in sheet header. */
  title?: string;
  onClose: () => void;
  onSubmit: (draft: AppointmentDraft) => void;
  onCancelAppointment?: () => void;
}

export function AppointmentSheet({
  open,
  mode,
  initial,
  showCustomerVehicle = false,
  types = DEFAULT_APPT_TYPES,
  eyebrow,
  title,
  onClose,
  onSubmit,
  onCancelAppointment,
}: AppointmentSheetProps) {
  const isEdit = mode === "edit";

  const [type, setType] = useState(initial?.type ?? types[0]);
  const [date, setDate] = useState(initial?.date ?? APPT_SUGGESTED_SLOTS[0].date);
  const [time, setTime] = useState(initial?.time ?? APPT_SUGGESTED_SLOTS[0].time);
  const [assignedTo, setAssignedTo] = useState(initial?.assignedTo ?? "Sarah Chen");
  const [location, setLocation] = useState(initial?.location ?? DEFAULT_APPT_LOCATION);
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [customer, setCustomer] = useState(initial?.customer ?? "");
  const [vehicle, setVehicle] = useState(initial?.vehicle ?? "");

  useEffect(() => {
    if (!open) return;
    setType(initial?.type ?? types[0]);
    setDate(initial?.date ?? APPT_SUGGESTED_SLOTS[0].date);
    setTime(initial?.time ?? APPT_SUGGESTED_SLOTS[0].time);
    setAssignedTo(initial?.assignedTo ?? "Sarah Chen");
    setLocation(initial?.location ?? DEFAULT_APPT_LOCATION);
    setNotes(initial?.notes ?? "");
    setCustomer(initial?.customer ?? "");
    setVehicle(initial?.vehicle ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial]);

  const handleSubmit = () => {
    onSubmit({
      date,
      time,
      type,
      assignedTo,
      location,
      notes,
      ...(showCustomerVehicle ? { customer, vehicle } : {}),
    });
  };

  const customerOptions = useMemo<SearchableOption[]>(
    () =>
      leads2.map((l) => ({
        value: l.customerName,
        label: l.customerName,
        hint: `${l.vehicleName} · ${l.status}`,
      })),
    [],
  );
  const vehicleOptions = useMemo<SearchableOption[]>(
    () =>
      DEALER_INVENTORY.map((v) => ({
        value: v.name,
        label: v.name,
        hint: `Stock ${v.stock} · VIN ${v.vin.slice(-6)}`,
      })),
    [],
  );
  const assigneeOptions = useMemo<SearchableOption[]>(
    () => TEAM.map((m) => ({ value: m.name, label: m.name, hint: m.initials })),
    [],
  );
  const locationOptions = useMemo<SearchableOption[]>(
    () => APPT_LOCATIONS.map((l) => ({ value: l, label: l })),
    [],
  );

  const resolvedTitle = title ?? (isEdit ? "Update the visit" : "Schedule a visit");
  const resolvedEyebrow = eyebrow ?? `Drivee · ${isEdit ? "edit appointment" : "new appointment"}`;

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border bg-gradient-to-r from-ai-soft/60 via-ai-soft/20 to-transparent px-5 py-4 text-left">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ai">
            <Sparkles className="h-3 w-3" /> {resolvedEyebrow}
          </div>
          <SheetTitle className="text-[16px] font-semibold text-foreground">
            {resolvedTitle}
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {showCustomerVehicle && (
            <>
              <Field label="Customer">
                <SearchableSelect
                  value={customer}
                  onChange={setCustomer}
                  options={customerOptions}
                  placeholder="Search leads or type a name"
                  searchPlaceholder="Search customers…"
                  allowCustom
                  icon={<User className="h-3.5 w-3.5" />}
                />
              </Field>
              <Field label="Vehicle">
                <SearchableSelect
                  value={vehicle}
                  onChange={setVehicle}
                  options={vehicleOptions}
                  placeholder="Search inventory or type a vehicle"
                  searchPlaceholder="Search VIN, stock, model…"
                  allowCustom
                  icon={<Car className="h-3.5 w-3.5" />}
                />
              </Field>
            </>
          )}

          <Field label="Purpose">
            <div className="flex flex-wrap gap-1.5">
              {types.map((option) => {
                const selected = type === option;
                return (
                  <button
                    key={option}
                    onClick={() => setType(option)}
                    className={`rounded-md px-2.5 py-1.5 text-[11.5px] font-medium transition-colors ${
                      selected
                        ? "bg-foreground text-background"
                        : "border border-border bg-card text-foreground/80 hover:bg-muted"
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Date">
              <input value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Time">
              <input value={time} onChange={(e) => setTime(e.target.value)} className={inputCls} />
            </Field>
          </div>

          <Field label="Time slots">
            <div className="grid grid-cols-5 gap-1.5">
              {APPT_TIME_SLOTS.map((slot) => {
                const selected = time === slot;
                return (
                  <button
                    key={slot}
                    onClick={() => setTime(slot)}
                    className={`rounded-md border px-1.5 py-1.5 text-[11px] font-medium transition-colors ${
                      selected
                        ? "border-ai bg-ai text-ai-foreground"
                        : "border-border bg-card text-muted-foreground hover:border-ai/40 hover:text-foreground"
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Assigned to">
              <SearchableSelect
                value={assignedTo}
                onChange={setAssignedTo}
                options={assigneeOptions}
                placeholder="Select assignee"
                searchPlaceholder="Search team…"
                allowCustom
                icon={<User className="h-3.5 w-3.5" />}
              />
            </Field>
            <Field label="Location">
              <SearchableSelect
                value={location}
                onChange={setLocation}
                options={locationOptions}
                placeholder={DEFAULT_APPT_LOCATION}
                searchPlaceholder="Search locations…"
                allowCustom
                icon={<MapPin className="h-3.5 w-3.5" />}
              />
            </Field>
          </div>

          <Field label="Notes (optional)">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Add context for this appointment..."
              className="w-full resize-none rounded-md border border-border bg-card px-3 py-2 text-[12.5px] text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ai/40 focus:ring-1 focus:ring-ai/30"
            />
          </Field>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border bg-card/40 px-5 py-3">
          {isEdit && onCancelAppointment ? (
            <button
              onClick={onCancelAppointment}
              className="rounded-md px-2.5 py-1.5 text-[12px] font-medium text-destructive transition-colors hover:bg-destructive/10"
            >
              Cancel appointment
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="rounded-md border border-border bg-card px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-muted"
            >
              Close
            </button>
            <button
              onClick={handleSubmit}
              className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-[12px] font-semibold text-background transition-opacity hover:opacity-90"
            >
              <Check className="h-3.5 w-3.5" /> {isEdit ? "Save changes" : "Book appointment"}
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

const inputCls =
  "h-9 w-full rounded-md border border-border bg-card px-3 text-[12.5px] text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ai/40 focus:ring-1 focus:ring-ai/30";

function Field({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      {children}
    </div>
  );
}
