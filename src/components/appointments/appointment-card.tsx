import { motion } from "framer-motion";
import {
  Clock,
  Car,
  ShieldAlert,
  CheckCircle2,
  Sparkles,
  Trophy,
  Search,
  RotateCcw,
  MessageSquare,
  PhoneCall,
  CalendarClock,
} from "lucide-react";
import type { Appointment } from "@/lib/appointments-data";
import { dayLabel } from "@/lib/appointments-data";
import { StatusBadge } from "@/components/ui/status-badge";

const purposeIcon: Record<string, React.ComponentType<{ className?: string }>> = {
  "Test drive": Car,
  "Trade appraisal": Search,
  Delivery: Trophy,
  "Finance signing": ShieldAlert,
  "Service consult": CheckCircle2,
};

export function AppointmentCard({
  appt,
  onSelect,
  onIntervene,
}: {
  appt: Appointment;
  onSelect: (id: string) => void;
  onIntervene: (id: string) => void;
}) {
  const Icon = purposeIcon[appt.purpose] ?? Car;
  const isAtRisk = appt.stage === "At Risk";
  const isNoShow = appt.stage === "No-Show";

  return (
    <motion.button
      layout
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => onSelect(appt.id)}
      className="group relative w-full cursor-pointer rounded-lg border border-border bg-card p-3 text-left transition-shadow hover:shadow-sm"
    >
      {/* Header row: time + show prob */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Clock className="h-2.5 w-2.5" />
            <span className="num font-semibold text-foreground">{appt.time}</span>
            {appt.dayOffset !== 0 && (
              <span className="text-muted-foreground">· {dayLabel(appt.dayOffset)}</span>
            )}
            <span>· {appt.durationMin}m</span>
          </div>
          <div className="mt-1 flex items-center gap-1.5">
            <span className="truncate text-[13px] font-semibold text-foreground">
              {appt.customer}
            </span>
            {appt.priority === "high" && (
              <StatusBadge tone="ai" className="shrink-0">
                Hot
              </StatusBadge>
            )}
            {isNoShow && appt.noShowAt && (
              <StatusBadge tone="warning" className="shrink-0">
                Missed
              </StatusBadge>
            )}
          </div>
        </div>
        {isNoShow && (
          <StatusBadge tone="warning" className="num shrink-0">
            {appt.noShowAt?.split("·")[0]?.trim() ?? "Missed"}
          </StatusBadge>
        )}
      </div>

      {/* Vehicle + purpose */}
      <div className="mt-2 flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
        <Icon className="h-3 w-3 shrink-0 text-foreground/60" />
        <span className="truncate text-foreground/80">{appt.vehicle}</span>
      </div>
      <div className="mt-0.5 text-[11px] text-muted-foreground">
        {appt.purpose} · with {appt.rep}
      </div>

      {/* Risk reason or outcome */}
      {isAtRisk && appt.riskReason && (
        <div className="mt-2 flex items-start gap-1.5 rounded-md bg-muted/40 p-2 text-[11px] leading-relaxed text-foreground/85">
          <ShieldAlert className="mt-px h-3 w-3 shrink-0 text-destructive" />
          <span>{appt.riskReason}</span>
        </div>
      )}

      {/* No-show recovery block */}
      {isNoShow && (
        <div className="mt-2 space-y-1.5 rounded-md bg-muted/40 p-2">
          {appt.recoveryRecommendation && (
            <div className="flex items-start gap-1.5 text-[11px] leading-relaxed text-foreground/85">
              <Sparkles className="mt-px h-3 w-3 shrink-0 text-ai" />
              <span>{appt.recoveryRecommendation}</span>
            </div>
          )}
          {appt.recoveryStatus && (
            <div className="flex items-center gap-1.5 text-[10.5px] font-medium text-warning/90">
              <RotateCcw className="h-2.5 w-2.5" />
              <span>{appt.recoveryStatus}</span>
              {appt.recoveryAttempts && appt.recoveryAttempts.length > 0 && (
                <span className="text-muted-foreground">
                  · {appt.recoveryAttempts.length} attempt
                  {appt.recoveryAttempts.length === 1 ? "" : "s"}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Footer action row */}
      {isAtRisk ? (
        <div className="mt-2.5 flex items-center gap-2 rounded-md border border-border/70 bg-muted/40 px-2 py-1.5">
          <div className="flex min-w-0 items-center gap-1 text-[10.5px] text-muted-foreground">
            <Sparkles className="h-2.5 w-2.5 shrink-0 text-ai" />
            <span className="truncate text-foreground/80">{appt.nextAction}</span>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onIntervene(appt.id);
            }}
            className="ml-auto shrink-0 inline-flex items-center gap-1 rounded-md bg-foreground px-2 py-1 text-[10.5px] font-semibold text-background transition-opacity hover:opacity-90"
          >
            <Sparkles className="h-2.5 w-2.5" /> Intervene
          </button>
        </div>
      ) : isNoShow ? (
        <div className="mt-2.5 flex items-center gap-1.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect(appt.id);
            }}
            title="Reschedule"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <CalendarClock className="h-3 w-3" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect(appt.id);
            }}
            title="Send recovery text"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <MessageSquare className="h-3 w-3" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onIntervene(appt.id);
            }}
            className="ml-auto inline-flex items-center gap-1 rounded-md bg-foreground px-2 py-1 text-[10.5px] font-semibold text-background transition-opacity hover:opacity-90"
          >
            <PhoneCall className="h-2.5 w-2.5" /> Recover
          </button>
        </div>
      ) : (
        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border/60 pt-2">
          <div className="flex min-w-0 items-center gap-1 text-[10.5px] text-muted-foreground">
            <Sparkles className="h-2.5 w-2.5 text-ai/80" />
            <span className="truncate">{appt.nextAction}</span>
          </div>
          <span className="num shrink-0 text-[10.5px] font-medium text-muted-foreground/80">
            #{appt.id}
          </span>
        </div>
      )}
    </motion.button>
  );
}
