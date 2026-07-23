import { pulseStats } from "@/lib/review-max-data";
import { cn } from "@/lib/utils";

type Seg = { label: string; value: string; severity?: boolean };

export function PulseStats() {
  const segments: Seg[] = [
    { label: "Sequences Sent Today", value: pulseStats.sequencesSentToday.toLocaleString() },
    { label: "Open Rate", value: `${pulseStats.openRate}%` },
    { label: "Avg. Sentiment", value: `${pulseStats.avgSentiment}/5` },
    {
      label: "At-Risk Tickets",
      value: pulseStats.atRiskTickets.toLocaleString(),
      severity: pulseStats.atRiskTickets > 0,
    },
  ];

  return (
    <div className="grid grid-cols-2 divide-y divide-border rounded-xl border border-border bg-card sm:grid-cols-4 sm:divide-x sm:divide-y-0">
      {segments.map((s) => (
        <div key={s.label} className="flex items-center justify-between gap-3 px-4 py-2.5">
          <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            {s.label}
          </span>
          <span
            className={cn(
              "text-lg font-semibold leading-none tracking-tight tabular-nums",
              s.severity ? "text-destructive" : "text-foreground",
            )}
          >
            {s.value}
          </span>
        </div>
      ))}
    </div>
  );
}
