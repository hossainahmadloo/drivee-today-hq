import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, Check, MapPin, Sparkles, X } from "lucide-react";
import {
  AI_SUGGESTED_SLOTS,
  APPOINTMENT_TIME_SLOTS,
  APPOINTMENT_TYPES,
  DEFAULT_APPOINTMENT_LOCATION,
} from "./constants";
import type { Appointment, AppointmentType } from "./types";

interface ScheduleAppointmentDialogProps {
  open: boolean;
  onClose: () => void;
  initial: Appointment | null;
  onSave: (appointment: Appointment) => void;
  onCancel?: () => void;
}

export function ScheduleAppointmentDialog({
  open,
  onClose,
  initial,
  onSave,
  onCancel,
}: ScheduleAppointmentDialogProps) {
  const [type, setType] = useState<AppointmentType>(initial?.type ?? "Test Drive");
  const [date, setDate] = useState(initial?.date ?? AI_SUGGESTED_SLOTS[0].date);
  const [time, setTime] = useState(initial?.time ?? AI_SUGGESTED_SLOTS[0].time);
  const [location, setLocation] = useState(initial?.location ?? DEFAULT_APPOINTMENT_LOCATION);
  const isEdit = !!initial;

  useEffect(() => {
    if (!open) return;
    setType(initial?.type ?? "Test Drive");
    setDate(initial?.date ?? AI_SUGGESTED_SLOTS[0].date);
    setTime(initial?.time ?? AI_SUGGESTED_SLOTS[0].time);
    setLocation(initial?.location ?? DEFAULT_APPOINTMENT_LOCATION);
  }, [open, initial]);

  const handleSave = () => {
    onSave({
      type,
      date,
      time,
      location,
      status: initial?.status ?? "Confirmed",
      bookedBy: "Human",
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] bg-foreground/30 backdrop-blur-[3px]"
          />
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="fixed left-1/2 top-1/2 z-[60] w-[min(540px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-border bg-background shadow-elevated"
          >
            <DialogHeader isEdit={isEdit} onClose={onClose} />

            <div className="max-h-[70vh] space-y-4 overflow-y-auto px-5 py-4">
              <PurposePicker value={type} onChange={setType} />

              <DateAndTimeFields
                date={date}
                time={time}
                onDateChange={setDate}
                onTimeChange={setTime}
              />

              <TimeSlotGrid selectedTime={time} onSelect={setTime} />

              <LocationField value={location} onChange={setLocation} />
            </div>

            <DialogFooter
              isEdit={isEdit}
              onClose={onClose}
              onCancelAppointment={onCancel}
              onSave={handleSave}
            />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ----- Header -----

interface DialogHeaderProps {
  isEdit: boolean;
  onClose: () => void;
}

function DialogHeader({ isEdit, onClose }: DialogHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-border bg-gradient-to-r from-ai-soft/60 via-ai-soft/20 to-transparent px-5 py-4">
      <div>
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ai">
          <Sparkles className="h-3 w-3" /> Drivee ·{" "}
          {isEdit ? "edit appointment" : "new appointment"}
        </div>
        <h2 className="mt-1 text-[16px] font-semibold text-foreground">
          {isEdit ? "Update the visit" : "Schedule a visit"}
        </h2>
      </div>
      <button
        onClick={onClose}
        className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

// ----- Fields -----

interface FormFieldProps {
  label: ReactNode;
  children: ReactNode;
}

function FormField({ label, children }: FormFieldProps) {
  return (
    <div>
      <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      {children}
    </div>
  );
}

function PurposePicker({
  value,
  onChange,
}: {
  value: AppointmentType;
  onChange: (next: AppointmentType) => void;
}) {
  return (
    <FormField label="Purpose">
      <div className="flex flex-wrap gap-1.5">
        {APPOINTMENT_TYPES.map((option) => {
          const selected = value === option;
          return (
            <button
              key={option}
              onClick={() => onChange(option)}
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
    </FormField>
  );
}

interface DateAndTimeFieldsProps {
  date: string;
  time: string;
  onDateChange: (next: string) => void;
  onTimeChange: (next: string) => void;
}

function DateAndTimeFields({ date, time, onDateChange, onTimeChange }: DateAndTimeFieldsProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <FormField label="Date">
        <input
          type="text"
          value={date}
          onChange={(e) => onDateChange(e.target.value)}
          className="h-9 w-full rounded-md border border-border bg-card px-3 text-[12.5px] text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ai/40 focus:ring-1 focus:ring-ai/30"
        />
      </FormField>
      <FormField label="Time">
        <input
          type="text"
          value={time}
          onChange={(e) => onTimeChange(e.target.value)}
          className="num h-9 w-full rounded-md border border-border bg-card px-3 text-[12.5px] text-foreground outline-none transition-colors focus:border-ai/40 focus:ring-1 focus:ring-ai/30"
        />
      </FormField>
    </div>
  );
}

function TimeSlotGrid({
  selectedTime,
  onSelect,
}: {
  selectedTime: string;
  onSelect: (time: string) => void;
}) {
  return (
    <FormField label="Time slots">
      <div className="grid grid-cols-5 gap-1.5">
        {APPOINTMENT_TIME_SLOTS.map((slot) => {
          const selected = selectedTime === slot;
          return (
            <button
              key={slot}
              onClick={() => onSelect(slot)}
              className={`num rounded-md border px-1.5 py-1.5 text-[11px] font-medium transition-colors ${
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
    </FormField>
  );
}

function LocationField({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  return (
    <FormField label="Location">
      <div className="relative">
        <MapPin className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={DEFAULT_APPOINTMENT_LOCATION}
          className="h-9 w-full rounded-md border border-border bg-card pl-8 pr-3 text-[12.5px] text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ai/40 focus:ring-1 focus:ring-ai/30"
        />
      </div>
    </FormField>
  );
}

// ----- Footer -----

interface DialogFooterProps {
  isEdit: boolean;
  onClose: () => void;
  onCancelAppointment?: () => void;
  onSave: () => void;
}

function DialogFooter({ isEdit, onClose, onCancelAppointment, onSave }: DialogFooterProps) {
  return (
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
          onClick={onSave}
          className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-[12px] font-semibold text-background transition-opacity hover:opacity-90"
        >
          <Check className="h-3.5 w-3.5" /> {isEdit ? "Save changes" : "Book appointment"}
        </button>
      </div>
    </div>
  );
}
