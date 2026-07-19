import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarX2,
  Minus,
  RotateCcw,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { ChartInfo } from "@/components/insights/chart-info";

type Trend = "up" | "down" | "flat";

type Stage = {
  key: string;
  stage: string;
  value: number;
  // conversion from previous stage
  fromPrev: number; // %
  benchmark: number; // industry % at this stage
  trend: Trend;
  trendDelta: string;
  note?: string;
};

// Business funnel — Lead → Sold
const stages: Stage[] = [
  {
    key: "leads",
    stage: "Leads received",
    value: 412,
    fromPrev: 100,
    benchmark: 100,
    trend: "up",
    trendDelta: "+12%",
    note: "All inbound across paid, organic, walk-in",
  },
  {
    key: "convo",
    stage: "Conversations started",
    value: 332,
    fromPrev: 81,
    benchmark: 68,
    trend: "up",
    trendDelta: "+5 pts",
    note: "First 2-way reply within 24h",
  },
  {
    key: "appts",
    stage: "Appointments set",
    value: 124,
    fromPrev: 37,
    benchmark: 28,
    trend: "up",
    trendDelta: "+4 pts",
  },
  {
    key: "confirm",
    stage: "Confirmed",
    value: 102,
    fromPrev: 82,
    benchmark: 75,
    trend: "flat",
    trendDelta: "Steady",
  },
  {
    key: "showed",
    stage: "Showed",
    value: 89,
    fromPrev: 87,
    benchmark: 78,
    trend: "up",
    trendDelta: "+3 pts",
  },
  {
    key: "sold",
    stage: "Sold",
    value: 34,
    fromPrev: 38,
    benchmark: 36,
    trend: "up",
    trendDelta: "+1 pt",
  },
];

function TrendBadge({ t, delta }: { t: Trend; delta: string }) {
  const Icon = t === "up" ? ArrowUpRight : t === "down" ? ArrowDownRight : Minus;
  const cls = t === "up" ? "text-success" : t === "down" ? "text-warning" : "text-muted-foreground";
  return (
    <span className={`inline-flex items-center gap-0.5 text-[11px] font-semibold ${cls}`}>
      <Icon className="h-3 w-3" /> {delta}
    </span>
  );
}

export function TabFunnel() {
  const max = stages[0].value;

  // Drop-off analysis: biggest delta vs benchmark (negative = leak), biggest positive = strength
  const deltas = stages.slice(1).map((s, i) => ({
    from: stages[i].stage,
    to: s.stage,
    fromPrev: s.fromPrev,
    benchmark: s.benchmark,
    delta: s.fromPrev - s.benchmark,
    leak: stages[i].value - s.value,
    leakPct: ((stages[i].value - s.value) / Math.max(stages[i].value, 1)) * 100,
  }));

  const biggestLeak = [...deltas].sort((a, b) => a.delta - b.delta)[0];
  const strength = [...deltas].sort((a, b) => b.delta - a.delta)[0];
  const watch = [...deltas].sort((a, b) => Math.abs(a.delta) - Math.abs(b.delta))[1];

  return (
    <div className="space-y-4">
      <Panel
        title="Conversion funnel"
        info="Lead-to-sale flow with industry benchmarks at each stage."
        action={
          <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-ai" /> Your store
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm border border-muted-foreground/40 bg-transparent" />{" "}
              Industry
            </span>
            <span className="text-muted-foreground/50">·</span>
            <span>Apr 14 – Apr 20</span>
          </div>
        }
      >
        <h3 className="px-1 text-[16px] font-semibold tracking-tight text-foreground">
          Lead → Sold, with industry benchmarks
        </h3>

        {/* Stage list */}
        <PanelCard>
          <div className="space-y-3">
            {stages.map((s, i) => {
              const pct = (s.value / max) * 100;
              const benchPct = (s.benchmark / 100) * pct * (100 / s.fromPrev || 1);
              const beat = s.fromPrev >= s.benchmark;
              const isFirst = i === 0;
              const dropFromPrev = isFirst ? 0 : stages[i - 1].value - s.value;
              const dropPct = isFirst
                ? 0
                : Math.round((dropFromPrev / Math.max(stages[i - 1].value, 1)) * 100);

              return (
                <div key={s.key}>
                  <motion.div
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.35, delay: i * 0.05 }}
                    className="grid grid-cols-12 items-center gap-3"
                  >
                    <div className="col-span-3">
                      <div className="text-[13px] font-medium text-foreground">{s.stage}</div>
                      {s.note && (
                        <div className="mt-0.5 text-[10.5px] text-muted-foreground">{s.note}</div>
                      )}
                    </div>

                    <div className="col-span-6">
                      <div className="relative h-10 overflow-hidden rounded-lg bg-muted/40">
                        {/* Benchmark ghost bar */}
                        <div
                          className="absolute inset-y-0 left-0 rounded-lg border border-dashed border-muted-foreground/30 bg-muted-foreground/5"
                          style={{
                            width: `${(s.benchmark / 100) * pct * (100 / s.fromPrev || 1)}%`,
                          }}
                          aria-hidden
                        />
                        {/* Actual */}
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{
                            duration: 0.7,
                            delay: 0.1 + i * 0.06,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="absolute inset-y-0 left-0 rounded-lg bg-gradient-to-r from-ai/80 to-ai/35"
                        />
                        <div className="absolute inset-0 flex items-center px-3">
                          <span className="font-mono text-[13px] font-semibold tabular-nums text-foreground">
                            {s.value.toLocaleString()}
                          </span>
                        </div>
                      </div>
                      {!isFirst && dropFromPrev > 0 && (
                        <div className="mt-1 flex items-center gap-1 pl-1 text-[10.5px] text-muted-foreground">
                          <TrendingDown className="h-3 w-3 text-muted-foreground/70" />
                          Dropped {dropFromPrev.toLocaleString()} ({dropPct}%) from previous stage
                        </div>
                      )}
                    </div>

                    <div className="col-span-2 text-right">
                      <div className="font-mono text-[15px] font-semibold tabular-nums text-foreground">
                        {s.fromPrev}%
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        {isFirst ? "of total" : "from previous"}
                      </div>
                    </div>

                    <div className="col-span-1 text-right">
                      <span
                        className={`font-mono text-[11.5px] font-semibold ${
                          beat ? "text-success" : "text-warning"
                        }`}
                      >
                        {beat ? "+" : ""}
                        {s.fromPrev - s.benchmark} pts
                      </span>
                      <div className="text-[10px] text-muted-foreground">vs industry</div>
                      <div className="mt-0.5">
                        <TrendBadge t={s.trend} delta={s.trendDelta} />
                      </div>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </PanelCard>
      </Panel>

      {/* Drop-off analysis */}
      <section className="grid gap-3 lg:grid-cols-3">
        <DropoffCard
          tone="warning"
          icon={TrendingDown}
          label="Biggest leak"
          headline={`${biggestLeak.from} → ${biggestLeak.to}`}
          metric={`${biggestLeak.fromPrev}% vs ${biggestLeak.benchmark}% bench`}
          detail={`Lost ${biggestLeak.leak.toLocaleString()} (${Math.round(biggestLeak.leakPct)}%) at this step. ${biggestLeak.delta < 0 ? `That's ${Math.abs(biggestLeak.delta)} pts behind industry.` : "Inside industry range, but the largest absolute drop in your funnel."}`}
          action="Audit this stage"
        />
        <DropoffCard
          tone="muted"
          icon={Minus}
          label="Watch area"
          headline={`${watch.from} → ${watch.to}`}
          metric={`${watch.fromPrev}% vs ${watch.benchmark}% bench`}
          detail="Performing in line with industry — no urgent action, but worth tracking week over week."
          action="Set tracker"
        />
        <DropoffCard
          tone="success"
          icon={TrendingUp}
          label="Strongest stage"
          headline={`${strength.from} → ${strength.to}`}
          metric={`${strength.fromPrev}% vs ${strength.benchmark}% bench`}
          detail={`+${strength.delta} pts above industry — protect this with the workflow that's driving it.`}
          action="See driver"
        />
      </section>

      {/* No-show recovery sub-funnel */}
      <NoShowFunnel />
    </div>
  );
}

function DropoffCard({
  tone,
  icon: Icon,
  label,
  headline,
  metric,
  detail,
  action,
}: {
  tone: "warning" | "muted" | "success";
  icon: React.ElementType;
  label: string;
  headline: string;
  metric: string;
  detail: string;
  action: string;
}) {
  const badgeTone: StatusTone =
    tone === "warning" ? "warning" : tone === "success" ? "positive" : "neutral";
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
      <StatusBadge tone={badgeTone}>
        <Icon className="h-3 w-3" /> {label}
      </StatusBadge>
      <div className="mt-2 text-[13.5px] font-semibold leading-snug text-foreground">
        {headline}
      </div>
      <div className="mt-0.5 font-mono text-[11.5px] text-muted-foreground">{metric}</div>
      <p className="mt-1.5 text-[12px] leading-snug text-muted-foreground">{detail}</p>
      <button className="mt-2 inline-flex items-center gap-0.5 text-[11.5px] font-medium text-foreground/80 transition-colors hover:text-foreground">
        {action} →
      </button>
    </div>
  );
}

function NoShowFunnel() {
  const noShows = 13;
  const reached = 11;
  const rescheduled = 6;
  const showedAfter = 4;
  const recoveredSold = 2;
  const recoverable = "$74K";

  const stagesNS = [
    { label: "No-shows this week", value: noShows, pct: 100 },
    { label: "Reached by AI or rep", value: reached, pct: (reached / noShows) * 100 },
    { label: "Rescheduled", value: rescheduled, pct: (rescheduled / noShows) * 100 },
    { label: "Showed on second visit", value: showedAfter, pct: (showedAfter / noShows) * 100 },
    { label: "Recovered to sold", value: recoveredSold, pct: (recoveredSold / noShows) * 100 },
  ];
  const recoveryRate = Math.round((recoveredSold / noShows) * 100);

  return (
    <Panel
      title="No-show recovery"
      icon={<CalendarX2 className="h-3 w-3 text-warning" />}
      info="Second-chance funnel for missed appointments."
    >
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div>
          <h3 className="text-[16px] font-semibold tracking-tight text-foreground">
            Second-chance funnel
          </h3>
          <p className="mt-1 max-w-xl text-[12px] text-muted-foreground">
            Missed appointments are still warm intent. Drivee tracks how many you bring back.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <PanelCard padding="sm" className="px-3 py-2 text-right">
            <div className="font-mono text-[18px] font-semibold leading-none text-foreground">
              {recoveryRate}%
            </div>
            <div className="mt-0.5 text-[10.5px] text-muted-foreground">recovery rate</div>
          </PanelCard>
          <PanelCard padding="sm" className="px-3 py-2 text-right">
            <div className="font-mono text-[18px] font-semibold leading-none text-warning">
              {recoverable}
            </div>
            <div className="mt-0.5 text-[10.5px] text-muted-foreground">still recoverable</div>
          </PanelCard>
        </div>
      </div>

      <PanelCard>
        <div className="space-y-2.5">
          {stagesNS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.32, delay: i * 0.06 }}
              className="grid grid-cols-12 items-center gap-3"
            >
              <div className="col-span-3 text-[12.5px] font-medium text-foreground">{s.label}</div>
              <div className="col-span-7">
                <div className="relative h-8 overflow-hidden rounded-lg bg-muted/40">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${s.pct}%` }}
                    transition={{ duration: 0.7, delay: 0.1 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    className={`absolute inset-y-0 left-0 rounded-lg ${
                      i === 0
                        ? "bg-gradient-to-r from-warning/70 to-warning/30"
                        : i === stagesNS.length - 1
                          ? "bg-gradient-to-r from-success/70 to-success/30"
                          : "bg-gradient-to-r from-ai/70 to-ai/25"
                    }`}
                  />
                  <div className="absolute inset-0 flex items-center px-3">
                    <span className="font-mono text-[12.5px] font-semibold tabular-nums text-foreground">
                      {s.value}
                    </span>
                  </div>
                </div>
              </div>
              <div className="col-span-2 text-right">
                <div className="font-mono text-[13px] font-semibold tabular-nums text-foreground">
                  {Math.round(s.pct)}%
                </div>
                <div className="text-[10px] text-muted-foreground">of no-shows</div>
              </div>
            </motion.div>
          ))}
        </div>
      </PanelCard>

      <div className="grid gap-3 md:grid-cols-3">
        <RecoveryStat
          icon={Zap}
          label="Reached within 1h"
          value={`${reached}/${noShows}`}
          note="AI handled 8 of those automatically"
          tone="ai"
        />
        <RecoveryStat
          icon={RotateCcw}
          label="Rescheduled"
          value={`${rescheduled}`}
          note={`${Math.round((rescheduled / noShows) * 100)}% of misses got a second slot`}
          tone="success"
        />
        <RecoveryStat
          icon={Sparkles}
          label="AI rescue suggestions live"
          value="3"
          note="Awaiting rep approval — open queue to action"
          tone="warning"
        />
      </div>
    </Panel>
  );
}

function RecoveryStat({
  icon: Icon,
  label,
  value,
  note,
  tone,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  note: string;
  tone: "ai" | "success" | "warning";
}) {
  const t = tone === "ai" ? "text-ai" : tone === "success" ? "text-success" : "text-warning";
  return (
    <PanelCard className="p-3.5">
      <div
        className={`flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] ${t}`}
      >
        <Icon className="h-3 w-3" /> {label}
      </div>
      <div className="mt-1 font-mono text-[20px] font-semibold leading-none tracking-tight text-foreground">
        {value}
      </div>
      <div className="mt-1 text-[11px] text-muted-foreground">{note}</div>
    </PanelCard>
  );
}
