import { useEffect, useMemo, useState, type ReactNode } from "react";
import { CalendarIcon, Car, Check, ChevronDown, Clock, MapPin, Sparkles, User } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { SearchableSelect, type SearchableOption } from "./searchable-select";
import { leads2 } from "@/lib/leads2-data";
import { DEALER_INVENTORY } from "@/components/conversations2/context-rail/constants";
import { TEAM } from "@/lib/team";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format, parse, isValid } from "date-fns";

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
  title: string;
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
  /** Customer name used to auto-generate the appointment title. */
  customerName?: string;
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
  customerName,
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
  const activeCustomer = (showCustomerVehicle ? customer : "") || customerName || "";
  const autoTitle = (p: string, c: string) => (c ? `${p} with ${c}` : p);
  const [apptTitle, setApptTitle] = useState(
    initial?.title ?? autoTitle(initial?.type ?? types[0], activeCustomer),
  );
  const [titleEdited, setTitleEdited] = useState(!!initial?.title);

  useEffect(() => {
    if (!open) return;
    const nextType = initial?.type ?? types[0];
    setType(nextType);
    setDate(initial?.date ?? APPT_SUGGESTED_SLOTS[0].date);
    setTime(initial?.time ?? APPT_SUGGESTED_SLOTS[0].time);
    setAssignedTo(initial?.assignedTo ?? "Sarah Chen");
    setLocation(initial?.location ?? DEFAULT_APPT_LOCATION);
    setNotes(initial?.notes ?? "");
    const nextCustomer = initial?.customer ?? "";
    setCustomer(nextCustomer);
    setVehicle(initial?.vehicle ?? "");
    const seedCustomer = (showCustomerVehicle ? nextCustomer : "") || customerName || "";
    setApptTitle(initial?.title ?? autoTitle(nextType, seedCustomer));
    setTitleEdited(!!initial?.title);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial]);

  // Auto-regenerate the title when purpose / customer changes, unless the user edited it.
  useEffect(() => {
    if (titleEdited) return;
    setApptTitle(autoTitle(type, activeCustomer));
  }, [type, activeCustomer, titleEdited]);

  const handleSubmit = () => {
    onSubmit({
      title: apptTitle.trim() || autoTitle(type, activeCustomer),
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

          <Field
            label={
              <div className="flex items-center justify-between">
                <span>Title</span>
                {!titleEdited && activeCustomer ? (
                  <span className="inline-flex items-center gap-1 text-[9.5px] font-medium normal-case tracking-normal text-ai">
                    <Sparkles className="h-2.5 w-2.5" /> auto
                  </span>
                ) : null}
              </div>
            }
          >
            <input
              value={apptTitle}
              onChange={(e) => {
                setApptTitle(e.target.value);
                setTitleEdited(true);
              }}
              placeholder={autoTitle(type, activeCustomer)}
              className={inputCls}
            />
          </Field>

          <Field label="When">
            <DateTimePicker
              date={date}
              time={time}
              onChange={(nextDate, nextTime) => {
                setDate(nextDate);
                setTime(nextTime);
              }}
            />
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

// Parse formats like "Tue, Apr 1" or ISO into a Date. Anchor to current year.
function parseApptDate(value: string): Date | undefined {
  if (!value) return undefined;
  const year = new Date().getFullYear();
  const attempts = [
    () => parse(value, "EEE, MMM d", new Date(year, 0, 1)),
    () => parse(value, "MMM d", new Date(year, 0, 1)),
    () => new Date(value),
  ];
  for (const fn of attempts) {
    const d = fn();
    if (isValid(d)) return d;
  }
  return undefined;
}

function DateTimePicker({
  date,
  time,
  onChange,
}: {
  date: string;
  time: string;
  onChange: (date: string, time: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = parseApptDate(date);
  const label = `${date || "Pick a date"} · ${time || "Time"}`;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex h-9 w-full items-center justify-between gap-2 rounded-md border border-border bg-card px-3 text-left text-[12.5px] text-foreground transition-colors hover:bg-muted focus:border-ai/40 focus:outline-none focus:ring-1 focus:ring-ai/30",
          )}
        >
          <span className="inline-flex items-center gap-2">
            <CalendarIcon className="h-3.5 w-3.5 text-muted-foreground" />
            {label}
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="pointer-events-auto w-auto p-0"
        sideOffset={6}
      >
        <div className="flex">
          <Calendar
            mode="single"
            selected={selected}
            onSelect={(d) => {
              if (!d) return;
              onChange(format(d, "EEE, MMM d"), time);
            }}
            initialFocus
            className="pointer-events-auto p-3"
          />
          <div className="flex w-32 flex-col border-l border-border">
            <div className="flex items-center gap-1.5 border-b border-border px-3 py-2 text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
              <Clock className="h-3 w-3" /> Time
            </div>
            <div className="max-h-[260px] overflow-y-auto p-2">
              {APPT_TIME_SLOTS.map((slot) => {
                const active = slot === time;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => onChange(date, slot)}
                    className={cn(
                      "mb-1 block w-full rounded-md px-2 py-1.5 text-left text-[11.5px] font-medium transition-colors",
                      active
                        ? "bg-ai text-ai-foreground"
                        : "text-foreground/80 hover:bg-muted",
                    )}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
