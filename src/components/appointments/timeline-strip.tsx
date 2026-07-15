import { weekTimeline } from "@/lib/appointments-data";
import { Panel } from "@/components/ui/panel";

export function TimelineStrip() {
  const max = Math.max(1, ...weekTimeline.map((d) => d.total));
  return (
    <Panel
      title="This week"
      action={
        <div className="flex items-center gap-3 text-[10.5px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-success" /> Confirmed
          </span>
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50" /> Pending
          </span>
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-destructive" /> At risk
          </span>
        </div>
      }
    >
      <div className="grid grid-cols-7 gap-2">
        {weekTimeline.map((d) => {
          const pending = d.total - d.confirmed - d.atRisk;
          const heightPct = (d.total / max) * 100;
          return (
            <div key={d.offset} className="group flex flex-col items-center gap-1.5">
              <div
                className={`relative flex h-16 w-full items-end overflow-hidden rounded-md border ${
                  d.isToday ? "border-ai/35 bg-ai-soft/30" : "border-border bg-muted/30"
                }`}
                title={`${d.label}: ${d.total} appts · ${d.confirmed} confirmed · ${d.atRisk} at risk`}
              >
                {d.total > 0 && (
                  <div
                    className="flex w-full flex-col-reverse"
                    style={{ height: `${Math.max(heightPct, 18)}%` }}
                  >
                    {d.confirmed > 0 && (
                      <div className="w-full bg-success/70" style={{ flex: d.confirmed }} />
                    )}
                    {pending > 0 && (
                      <div className="w-full bg-muted-foreground/40" style={{ flex: pending }} />
                    )}
                    {d.atRisk > 0 && (
                      <div className="w-full bg-destructive/80" style={{ flex: d.atRisk }} />
                    )}
                  </div>
                )}
              </div>
              <div className="flex flex-col items-center leading-tight">
                <span
                  className={`text-[10.5px] font-semibold ${
                    d.isToday ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {d.label}
                </span>
                <span className="num text-[10.5px] text-muted-foreground/80">{d.total}</span>
              </div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
