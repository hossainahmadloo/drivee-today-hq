import type { Appointment, ApptStage } from "@/lib/appointments-data";
import { dayLabel } from "@/lib/appointments-data";
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { Sparkles, ArrowRight } from "lucide-react";

const stageTone: Record<ApptStage, StatusTone> = {
  "Not confirmed": "neutral",
  Confirmed: "positive",
  "At Risk": "critical",
  Showed: "ai",
  "No-Show": "warning",
};

export function ListView({
  appts,
  onSelect,
  onIntervene,
}: {
  appts: Appointment[];
  onSelect: (id: string) => void;
  onIntervene: (id: string) => void;
}) {
  return (
    <Panel title="Appointments" count={appts.length}>
      <PanelCard className="overflow-hidden p-0">
        <div className="grid grid-cols-[80px_minmax(0,1.4fr)_minmax(0,1.6fr)_120px_minmax(0,1fr)_140px] items-center gap-3 border-b border-border bg-muted/40 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          <span>When</span>
          <span>Customer</span>
          <span>Vehicle · Purpose</span>
          <span>Stage</span>
          <span>Rep</span>
          <span className="text-right">Action</span>
        </div>
        <div className="divide-y divide-border/60">
          {appts.map((a) => (
            <button
              key={a.id}
              onClick={() => onSelect(a.id)}
              className="grid w-full grid-cols-[80px_minmax(0,1.4fr)_minmax(0,1.6fr)_120px_minmax(0,1fr)_140px] items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-muted/30"
            >
              <div className="min-w-0">
                <div className="num text-[12px] font-semibold text-foreground">{a.time}</div>
                <div className="text-[10.5px] text-muted-foreground">{dayLabel(a.dayOffset)}</div>
              </div>
              <div className="min-w-0">
                <div className="truncate text-[12.5px] font-semibold text-foreground">
                  {a.customer}
                </div>
                <div className="flex items-center gap-1 truncate text-[11px] text-muted-foreground">
                  <Sparkles className="h-2.5 w-2.5 text-ai/80" />
                  <span className="truncate">{a.nextAction}</span>
                </div>
              </div>
              <div className="min-w-0">
                <div className="truncate text-[12px] font-medium text-foreground">{a.vehicle}</div>
                <div className="truncate text-[10.5px] text-muted-foreground">{a.purpose}</div>
              </div>
              <StatusBadge tone={stageTone[a.stage]} className="w-fit">
                {a.stage}
              </StatusBadge>
              <div className="min-w-0 truncate text-[12px] text-foreground/80">{a.rep}</div>
              <div className="flex justify-end">
                {a.stage === "At Risk" ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onIntervene(a.id);
                    }}
                    className="inline-flex items-center gap-1 rounded-md bg-foreground px-2 py-1 text-[10.5px] font-semibold text-background transition-opacity hover:opacity-90"
                  >
                    <Sparkles className="h-2.5 w-2.5" /> Intervene
                  </button>
                ) : a.stage === "No-Show" ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onIntervene(a.id);
                    }}
                    className="inline-flex items-center gap-1 rounded-md bg-foreground px-2 py-1 text-[10.5px] font-semibold text-background transition-opacity hover:opacity-90"
                  >
                    <Sparkles className="h-2.5 w-2.5" /> Recover
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                    Open <ArrowRight className="h-2.5 w-2.5" />
                  </span>
                )}
              </div>
            </button>
          ))}
          {appts.length === 0 && (
            <div className="p-8 text-center text-[12px] text-muted-foreground">
              No appointments match these filters.
            </div>
          )}
        </div>
      </PanelCard>
    </Panel>
  );
}
