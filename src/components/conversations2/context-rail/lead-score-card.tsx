interface LeadScoreCardProps {
  score: number;
}

interface ScoreTier {
  label: string;
  bg: string;
}

function resolveTier(score: number): ScoreTier {
  if (score >= 80) return { label: "HIGH INTENT", bg: "#16A34A" };
  if (score >= 60) return { label: "ENGAGED", bg: "#D97706" };
  if (score >= 40) return { label: "QUIET", bg: "#94A3B8" };
  return { label: "STALE", bg: "#64748B" };
}

export function LeadScoreCard({ score }: LeadScoreCardProps) {
  const tier = resolveTier(score);
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        Lead Score
      </p>
      <div className="mt-2 flex items-stretch overflow-hidden rounded-lg border border-border">
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center"
          style={{ backgroundColor: tier.bg }}
        >
          <span className="text-[22px] font-bold tabular-nums leading-none text-white">
            {score}
          </span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center px-3 py-2">
          <p className="text-[12px] font-semibold text-foreground">{tier.label}</p>
        </div>
      </div>
    </div>
  );
}
