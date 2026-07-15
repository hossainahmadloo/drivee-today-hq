import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import type { Lead2 } from "@/lib/leads2-data";
import { getScoreBreakdown } from "@/lib/leads2-data";

function ringStroke(score: number) {
  if (score >= 80) return "stroke-emerald-500";
  if (score >= 60) return "stroke-amber-500";
  return "stroke-slate-400";
}

export function ScoreRing({ score }: { score: number }) {
  const size = 36;
  const stroke = 3;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score)) / 100;
  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="absolute inset-0 -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-muted/40 dark:stroke-muted/30"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          className={ringStroke(score)}
        />
      </svg>
      <span className="font-mono font-semibold text-sm text-foreground">{score}</span>
    </div>
  );
}

export function ScoreRingWithPopover({ lead }: { lead: Lead2 }) {
  const breakdown = getScoreBreakdown(lead);
  const max = Math.max(...breakdown.drivers.map((d) => d.contribution), 1);

  return (
    <HoverCard openDelay={200} closeDelay={100}>
      <HoverCardTrigger asChild>
        <div onClick={(e) => e.stopPropagation()}>
          <ScoreRing score={lead.score} />
        </div>
      </HoverCardTrigger>
      <HoverCardContent
        side="right"
        align="start"
        className="w-72 rounded-xl border border-border/60 bg-popover p-4 shadow-md"
      >
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate text-sm font-semibold text-foreground">
            {lead.customerName}
          </span>
          <span className="font-mono text-sm text-foreground">
            {breakdown.total}
            <span className="text-muted-foreground">/100</span>
          </span>
        </div>
        <div className="mt-1 text-[11px] text-muted-foreground">
          Top driver: <span className="text-foreground/80 font-medium">{breakdown.topDriver}</span>
        </div>
        <div className="my-3 border-t border-border/60" />
        <ul className="space-y-2">
          {breakdown.drivers.map((dr) => (
            <li key={dr.name} className="flex items-center justify-between gap-3">
              <span className="truncate text-[12px] text-foreground">{dr.name}</span>
              <span className="flex items-center gap-2">
                <span className="h-1 w-20 rounded-full bg-muted">
                  <span
                    className="block h-full rounded-full bg-purple-500 dark:bg-purple-400"
                    style={{ width: `${(dr.contribution / max) * 100}%` }}
                  />
                </span>
                <span className="w-7 text-right font-mono text-[11px] text-muted-foreground">
                  +{dr.contribution}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </HoverCardContent>
    </HoverCard>
  );
}
