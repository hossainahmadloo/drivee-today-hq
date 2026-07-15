import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { ScorePill, scoreTier } from "./score-pill";
import type { Lead } from "@/lib/leads-data";

export function ScorePillWithBreakdown({
  lead,
  size = "sm",
}: {
  lead: Lead;
  size?: "sm" | "md" | "lg";
}) {
  const tier = scoreTier(lead.score);
  const total = lead.scoreBreakdown.reduce((s, b) => s + Math.abs(b.weight), 0) || 1;

  return (
    <HoverCard openDelay={120} closeDelay={80}>
      <HoverCardTrigger asChild>
        <span className="inline-flex">
          <ScorePill score={lead.score} size={size} />
        </span>
      </HoverCardTrigger>
      <HoverCardContent
        side="right"
        align="start"
        sideOffset={8}
        collisionPadding={12}
        avoidCollisions
        className="z-50 w-72 rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-elevated"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Drivee score
            </div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="num text-[20px] font-semibold text-foreground">{lead.score}</span>
              <span className="text-[11px] font-medium text-muted-foreground">· {tier}</span>
            </div>
          </div>
          <ScorePill score={lead.score} size="sm" />
        </div>

        <div className="mt-3 space-y-1.5">
          {lead.scoreBreakdown.map((b) => {
            const pct = Math.min(100, Math.round((Math.abs(b.weight) / total) * 100));
            const negative = b.weight < 0;
            return (
              <div key={b.label}>
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="text-foreground/85">{b.label}</span>
                  <span
                    className={`num font-semibold ${negative ? "text-destructive" : "text-foreground"}`}
                  >
                    {b.weight > 0 ? "+" : ""}
                    {b.weight}
                  </span>
                </div>
                <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full ${negative ? "bg-destructive" : "bg-ai"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
