import { useState } from "react";
import { Calendar, Check, Clock, MapPin, Pencil, Plus, Sparkles } from "lucide-react";
import type { Lead2Conv } from "../lead-queue";
import { ScheduleAppointmentDialog } from "./schedule-appointment-dialog";
import type { Appointment } from "./types";

interface AppointmentsCardProps {
  lead: Lead2Conv;
}

function resolveInitialAppointment(leadId: string): Appointment | null {
  if (leadId === "1") {
    return {
      date: "Tue, Mar 31",
      time: "11:00 AM",
      type: "Test Drive",
      location: "Showroom · Avenel, NJ",
      status: "Rescheduled",
      bookedBy: "AI",
    };
  }
  if (leadId === "4") {
    return {
      date: "Thu, Apr 2",
      time: "2:00 PM",
      type: "Delivery",
      location: "Showroom · Avenel, NJ",
      status: "Confirmed",
      bookedBy: "Human",
    };
  }
  return null;
}

export function AppointmentsCard({ lead }: AppointmentsCardProps) {
  const [appointment, setAppointment] = useState<Appointment | null>(() =>
    resolveInitialAppointment(lead.id),
  );
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleSave = (next: Appointment) => {
    setAppointment(next);
    setDialogOpen(false);
  };

  const handleCancel = () => {
    setAppointment(null);
    setDialogOpen(false);
  };

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <AppointmentsCardHeader appointment={appointment} />

      {appointment ? (
        <ScheduledAppointmentTile appointment={appointment} onEdit={() => setDialogOpen(true)} />
      ) : (
        <EmptyAppointmentTile onSchedule={() => setDialogOpen(true)} />
      )}

      <ScheduleAppointmentDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        initial={appointment}
        customerName={lead.name}
        onSave={handleSave}
        onCancel={handleCancel}
      />
    </div>
  );
}

// ----- Header -----

function AppointmentsCardHeader({ appointment }: { appointment: Appointment | null }) {
  return (
    <div className="flex items-center justify-between px-3 pt-3">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {appointment ? "Next Appointment" : "Schedule Appointment"}
      </p>
      {appointment && <AppointmentStatusBadge status={appointment.status} />}
    </div>
  );
}

function AppointmentStatusBadge({ status }: { status: Appointment["status"] }) {
  const tone =
    status === "Confirmed"
      ? "bg-success/15 text-success"
      : status === "Rescheduled"
        ? "bg-warning/15 text-warning"
        : "bg-muted text-muted-foreground";
  return (
    <span
      className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${tone}`}
    >
      {status}
    </span>
  );
}

// ----- Scheduled state -----

interface ScheduledAppointmentTileProps {
  appointment: Appointment;
  onEdit: () => void;
}

function ScheduledAppointmentTile({ appointment, onEdit }: ScheduledAppointmentTileProps) {
  return (
    <div className="px-3 pb-3 pt-2">
      <div className="relative overflow-hidden rounded-md border border-ai/20 bg-gradient-to-br from-ai-soft via-ai-soft/60 to-transparent p-3">
        <div className="flex items-start gap-2.5">
          <AppointmentDateTile date={appointment.date} />
          <AppointmentSummary appointment={appointment} />
        </div>
        <div className="mt-2.5 flex items-center justify-between border-t border-ai/15 pt-2">
          <BookedByAttribution bookedBy={appointment.bookedBy} />
          <EditAppointmentButton onClick={onEdit} />
        </div>
      </div>
    </div>
  );
}

function AppointmentDateTile({ date }: { date: string }) {
  const month = date.split(",")[1]?.trim().split(" ")[0];
  const day = date.split(" ").pop();
  return (
    <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-md bg-ai text-ai-foreground shadow-sm">
      <span className="text-[8px] font-semibold uppercase leading-none opacity-80">{month}</span>
      <span className="num text-[14px] font-bold leading-none">{day}</span>
    </div>
  );
}

function AppointmentSummary({ appointment }: { appointment: Appointment }) {
  return (
    <div className="min-w-0 flex-1">
      <p className="text-[13px] font-semibold text-foreground">{appointment.type}</p>
      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
        <Clock className="h-3 w-3" />
        <span className="num">{appointment.time}</span>
        <span className="opacity-50">·</span>
        <span>{appointment.date}</span>
      </p>
      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
        <MapPin className="h-3 w-3" />
        <span className="truncate">{appointment.location}</span>
      </p>
    </div>
  );
}

function BookedByAttribution({ bookedBy }: { bookedBy: Appointment["bookedBy"] }) {
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
      {bookedBy === "AI" ? (
        <>
          <Sparkles className="h-2.5 w-2.5 text-ai" /> Booked by AI
        </>
      ) : (
        <>
          <Check className="h-2.5 w-2.5 text-success" /> Booked by rep
        </>
      )}
    </span>
  );
}

function EditAppointmentButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-ai transition-colors hover:bg-ai/10"
    >
      <Pencil className="h-3 w-3" /> Edit
    </button>
  );
}

// ----- Empty state -----

function EmptyAppointmentTile({ onSchedule }: { onSchedule: () => void }) {
  return (
    <div className="px-3 pb-3 pt-2">
      <div className="rounded-md border border-dashed border-border bg-muted/30 px-3 py-4 text-center">
        <Calendar className="mx-auto h-5 w-5 text-muted-foreground/60" />
        <p className="mt-1.5 text-[11px] text-muted-foreground">No appointment yet</p>
        <button
          onClick={onSchedule}
          className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded-md bg-ai px-2.5 py-1.5 text-[11px] font-semibold text-ai-foreground shadow-sm transition-opacity hover:opacity-90"
        >
          <Plus className="h-3 w-3" /> Schedule
        </button>
      </div>
    </div>
  );
}
