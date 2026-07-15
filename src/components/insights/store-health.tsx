import { motion } from "framer-motion";
import { Activity, ArrowUpRight, Info, Sparkles } from "lucide-react";
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { storeHealth, type BenchVerdict } from "@/lib/insights-data";

const benchTone: Record<BenchVerdict, StatusTone> = {
  above: "positive",
  at: "neutral",
  below: "warning",
  "way-below": "critical",
};

const benchLabel: Record<BenchVerdict, string> = {
  above: "Above industry",
  at: "At industry",
  below: "Below industry",
  "way-below": "Significantly below",
};

const benchBar: Record<BenchVerdict, string> = {
  above: "bg-success",
  at: "bg-foreground/45",
  below: "bg-warning",
  "way-below": "bg-destructive",
};

// SVG ring with gradient
function HealthRing({ score }: { score: number }) {
  const size = 168;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="health-grad" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--ai)" />
            <stop offset="100%" stopColor="var(--success)" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--border)"
          strokeWidth={stroke}
          opacity={0.7}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#health-grad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="font-mono text-[44px] font-semibold leading-none tracking-tight text-foreground"
        >
          {score}
        </motion.span>
        <span className="mt-1 text-[10.5px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
          out of 100
        </span>
      </div>
    </div>
  );
}

export function StoreHealthCard() {
  return (
    <Panel
      title="Store health"
      icon={<Activity className="h-3 w-3 text-muted-foreground" />}
      action={<Info className="h-3.5 w-3.5 text-muted-foreground/60" />}
    >
      <PanelCard className="overflow-hidden p-0">
        <div className="grid gap-0 md:grid-cols-[320px_1fr]">
          {/* Score panel */}
          <div className="flex flex-col items-center justify-between gap-5 border-b border-border p-6 text-center md:border-b-0 md:border-r md:p-7">
            <HealthRing score={storeHealth.score} />

            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-2">
                <StatusBadge tone="positive">{storeHealth.band}</StatusBadge>
                <span className="flex items-center gap-0.5 text-[11px] font-medium text-success">
                  <ArrowUpRight className="h-3 w-3" /> {storeHealth.trendDelta}
                </span>
              </div>
              <p className="max-w-[240px] text-[11.5px] leading-snug text-muted-foreground">
                Composite of response, conversion, show, close, and source quality — benchmarked
                against 300+ Toyota dealers nationally.
              </p>
            </div>
          </div>

          {/* Pillars */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between border-b border-border px-6 py-3">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Key vitals
              </div>
              <div className="flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
                <Sparkles className="h-3 w-3 text-ai" />
                vs. national Toyota benchmark
              </div>
            </div>
            <div className="divide-y divide-border/70">
              {storeHealth.pillars.map((p, i) => (
                <motion.div
                  key={p.name}
                  initial={{ opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.32, delay: 0.05 + i * 0.05 }}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-1.5 px-6 py-3.5 transition-colors hover:bg-muted/30"
                >
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-[13px] font-medium text-foreground">{p.name}</div>
                      <div className="flex items-center gap-2">
                        <StatusBadge
                          tone={benchTone[p.bench]}
                          className="hidden shrink-0 md:inline-flex"
                        >
                          {benchLabel[p.bench]}
                        </StatusBadge>
                        <span className="font-mono text-[14px] font-semibold tabular-nums text-foreground">
                          {p.score}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${p.score}%` }}
                        transition={{
                          duration: 0.8,
                          delay: 0.18 + i * 0.06,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className={`h-full ${benchBar[p.bench]}`}
                      />
                    </div>
                    <div className="mt-1.5 text-[11px] text-muted-foreground">{p.detail}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </PanelCard>
    </Panel>
  );
}
