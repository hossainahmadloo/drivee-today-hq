import { useMemo } from "react";
import { motion } from "framer-motion";
import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer } from "recharts";
import { ArrowRight, Heart, Sparkles, Users } from "lucide-react";
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { ChartInfo } from "@/components/insights/chart-info";
import { repRows, type BenchVerdict, type RepRow } from "@/lib/insights-data";

// Soft, non-punitive labels aligned with Coach module
type SoftLabel = "Top" | "On pace" | "Watch" | "Needs support";
const softFromBench: Record<BenchVerdict, { label: SoftLabel; tone: StatusTone }> = {
  above: { label: "Top", tone: "positive" },
  at: { label: "On pace", tone: "neutral" },
  below: { label: "Watch", tone: "warning" },
  "way-below": { label: "Needs support", tone: "ai" },
};

// Response time bucketing
function responseBucket(sec: number): "fast" | "ok" | "slow" {
  if (sec <= 300) return "fast"; // <=5m
  if (sec <= 900) return "ok"; // <=15m
  return "slow";
}

export function TabTeam() {
  const counts = useMemo(() => {
    const c = { Top: 0, "On pace": 0, Watch: 0, "Needs support": 0 } as Record<SoftLabel, number>;
    repRows.forEach((r) => c[softFromBench[r.bench].label]++);
    return c;
  }, []);

  const responseDist = useMemo(() => {
    const d = { fast: 0, ok: 0, slow: 0 };
    repRows.forEach((r) => d[responseBucket(r.responseSec)]++);
    return d;
  }, []);
  const totalReps = repRows.length;

  // Synthesized team skill radar (avg-style, soft framing)
  const radar = [
    { skill: "Discovery", value: 78 },
    { skill: "Objection", value: 64 },
    { skill: "Follow-up", value: 88 },
    { skill: "Appt setting", value: 81 },
    { skill: "Trade", value: 58 },
    { skill: "Tone", value: 84 },
  ];

  // Coverage / utilization mock
  const coverage = [
    { day: "Mon", staffed: 5, demand: 4 },
    { day: "Tue", staffed: 5, demand: 5 },
    { day: "Wed", staffed: 4, demand: 5 },
    { day: "Thu", staffed: 5, demand: 5 },
    { day: "Fri", staffed: 5, demand: 6 },
    { day: "Sat", staffed: 4, demand: 7 },
    { day: "Sun", staffed: 2, demand: 3 },
  ];

  return (
    <div className="space-y-4">
      {/* Soft team summary */}
      <Panel
        title="Team contribution"
        icon={<Heart className="h-3 w-3 text-ai" />}
        info="Groups reps by performance trend to guide coaching focus and 1:1s."
      >
        <div className="flex flex-wrap items-start justify-between gap-4 px-1">
          <div>
            <h3 className="text-[16px] font-semibold tracking-tight text-foreground">
              Where the team is leaning in this week
            </h3>
            <p className="mt-1 max-w-xl text-[12.5px] leading-snug text-muted-foreground">
              A snapshot of contribution and coaching focus — not a leaderboard. Use it to celebrate
              wins, plan 1:1s, and decide where to lend support.
            </p>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {(["Top", "On pace", "Watch", "Needs support"] as SoftLabel[]).map((label) => {
              const dot =
                label === "Top"
                  ? "bg-success"
                  : label === "On pace"
                    ? "bg-muted-foreground/50"
                    : label === "Watch"
                      ? "bg-warning"
                      : "bg-ai";
              return (
                <PanelCard key={label} padding="sm" className="min-w-[88px] px-3 py-2 text-center">
                  <div className="flex items-center justify-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    <span className={`h-1.5 w-1.5 rounded-full ${dot}`} /> {label}
                  </div>
                  <div className="mt-1 font-mono text-[18px] font-semibold leading-none text-foreground">
                    {counts[label]}
                  </div>
                </PanelCard>
              );
            })}
          </div>
        </div>
      </Panel>

      {/* Roster scorecard */}
      <Panel
        title="Roster"
        info="Soft scorecard of rep activity — not a leaderboard."
        action={
          <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Users className="h-3 w-3" /> {repRows.length} reps
          </span>
        }
      >
        <p className="px-1 text-[11px] text-muted-foreground">
          Soft scorecard · grouped by contribution, not ranked
        </p>
        <PanelCard className="overflow-hidden p-0">
          <div className="divide-y divide-border">
            {repRows.map((r, i) => (
              <RepRowItem key={r.name} r={r} i={i} />
            ))}
          </div>
        </PanelCard>
      </Panel>

      {/* Bottom: response time + radar + coverage */}
      <div className="grid gap-3 lg:grid-cols-3">
        <ResponseDistribution dist={responseDist} total={totalReps} />
        <SkillRadar data={radar} />
        <Coverage data={coverage} />
      </div>

      {/* Coaching focus AI summary */}
      <CoachingFocus />
    </div>
  );
}

function RepRowItem({ r, i }: { r: RepRow; i: number }) {
  const tag = softFromBench[r.bench];
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: i * 0.04 }}
      className="grid grid-cols-12 items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted/30"
    >
      <div className="col-span-3 flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-ai to-primary text-[11px] font-semibold text-ai-foreground">
          {r.initials}
        </div>
        <div className="min-w-0">
          <div className="text-[13px] font-semibold text-foreground">{r.name}</div>
          <div className="text-[11px] text-muted-foreground">Avg response {r.responseTime}</div>
        </div>
      </div>
      <div className="col-span-6">
        <div className="grid grid-cols-4 gap-3 text-center">
          {[
            { l: "Leads", v: r.leads },
            { l: "Appts", v: r.appts },
            { l: "Showed", v: r.showed },
            { l: "Sold", v: r.sold },
          ].map((m) => (
            <div key={m.l}>
              <div className="font-mono text-[15px] font-semibold tabular-nums text-foreground">
                {m.v}
              </div>
              <div className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                {m.l}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="col-span-2 text-right">
        <div className="font-mono text-[15px] font-semibold tabular-nums text-foreground">
          {r.closeRate}%
        </div>
        <div className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          Close rate
        </div>
      </div>
      <div className="col-span-1 flex items-center justify-end">
        <StatusBadge tone={tag.tone}>{tag.label}</StatusBadge>
      </div>
    </motion.div>
  );
}

function ResponseDistribution({
  dist,
  total,
}: {
  dist: { fast: number; ok: number; slow: number };
  total: number;
}) {
  const buckets = [
    {
      key: "fast",
      label: "Under 5 min",
      count: dist.fast,
      tone: "bg-success",
      text: "text-success",
    },
    { key: "ok", label: "5–15 min", count: dist.ok, tone: "bg-warning", text: "text-warning" },
    { key: "slow", label: "Over 15 min", count: dist.slow, tone: "bg-ai", text: "text-ai" },
  ];
  return (
    <Panel title="Response time" info="Distribution of first-reply speed across the team.">
      <h3 className="px-1 text-[14px] font-semibold tracking-tight text-foreground">
        Where the team lands on first reply
      </h3>
      <PanelCard>
        {/* Stacked bar */}
        <div className="flex h-2 overflow-hidden rounded-full bg-muted">
          {buckets.map((b) => (
            <motion.div
              key={b.key}
              initial={{ width: 0 }}
              animate={{ width: `${(b.count / Math.max(total, 1)) * 100}%` }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className={b.tone}
            />
          ))}
        </div>

        <ul className="mt-3 space-y-2">
          {buckets.map((b) => (
            <li key={b.key} className="flex items-center justify-between text-[12px]">
              <div className="flex items-center gap-2">
                <span className={`h-1.5 w-1.5 rounded-full ${b.tone}`} />
                <span className="text-foreground/90">{b.label}</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-[13px] font-semibold tabular-nums text-foreground">
                  {b.count}
                </span>
                <span className="text-[10.5px] text-muted-foreground">
                  {Math.round((b.count / Math.max(total, 1)) * 100)}%
                </span>
              </div>
            </li>
          ))}
        </ul>
      </PanelCard>
      <PanelCard padding="sm" className="text-[11.5px] leading-snug text-muted-foreground">
        Tony &amp; Jamal are the only reps above 15 minutes. Drivee can shadow inbound for them
        after hours.
      </PanelCard>
    </Panel>
  );
}

function SkillRadar({ data }: { data: { skill: string; value: number }[] }) {
  return (
    <Panel title="Team skills" info="Aggregated skill strengths and growth areas across the team.">
      <h3 className="px-1 text-[14px] font-semibold tracking-tight text-foreground">
        Strengths and growth areas
      </h3>
      <PanelCard>
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={data} outerRadius="78%">
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis
                dataKey="skill"
                tick={{ fill: "var(--muted-foreground)", fontSize: 10.5 }}
              />
              <Radar
                dataKey="value"
                stroke="var(--ai)"
                fill="var(--ai)"
                fillOpacity={0.18}
                strokeWidth={1.75}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>Strongest: Follow-up</span>
          <span>Growth area: Trade conversations</span>
        </div>
      </PanelCard>
    </Panel>
  );
}

function Coverage({ data }: { data: { day: string; staffed: number; demand: number }[] }) {
  const max = Math.max(...data.flatMap((d) => [d.staffed, d.demand])) + 1;
  return (
    <Panel title="Coverage & utilization" info="Compares scheduled staff to expected lead demand by day.">
      <h3 className="px-1 text-[14px] font-semibold tracking-tight text-foreground">
        Staffing vs lead demand
      </h3>
      <PanelCard>
        <div className="grid grid-cols-7 gap-2">
          {data.map((d) => {
            const gap = d.demand - d.staffed;
            return (
              <div key={d.day} className="flex flex-col items-center gap-1.5">
                <div className="relative flex h-24 w-full items-end gap-0.5">
                  <div
                    className="w-1/2 rounded-sm bg-muted-foreground/25"
                    style={{ height: `${(d.staffed / max) * 100}%` }}
                    title={`Staffed: ${d.staffed}`}
                  />
                  <div
                    className={`w-1/2 rounded-sm ${gap > 0 ? "bg-warning" : "bg-ai/70"}`}
                    style={{ height: `${(d.demand / max) * 100}%` }}
                    title={`Demand: ${d.demand}`}
                  />
                </div>
                <div className="text-[10px] text-muted-foreground">{d.day}</div>
              </div>
            );
          })}
        </div>

        <div className="mt-3 flex items-center gap-3 text-[10.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-muted-foreground/30" /> Staffed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-ai/70" /> Demand
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-warning" /> Gap
          </span>
        </div>
      </PanelCard>
      <PanelCard padding="sm" className="text-[11.5px] leading-snug text-foreground/90">
        Saturday is short-staffed against demand. Add one floor rep or extend AI handoff hours.
      </PanelCard>
    </Panel>
  );
}

function CoachingFocus() {
  const items = [
    {
      who: "Tony Russo",
      tag: "Needs support",
      tone: "ai",
      detail:
        "Response time slipped to 34m and 3 appts at risk. Pair with Marcus on a 30-min ride-along.",
      action: "Schedule 1:1",
    },
    {
      who: "Jamal Reed",
      tag: "Watch",
      tone: "warning",
      detail:
        "Show rate dipped to 67%. Drivee suggests a confirmation cadence template to start using.",
      action: "Suggest template",
    },
    {
      who: "Marcus Webb",
      tag: "Top",
      tone: "success",
      detail:
        "Best close rate this week at 64%. Worth a public shout-out and a guest spot in next week's huddle.",
      action: "Celebrate in huddle",
    },
  ];
  return (
    <section className="relative overflow-hidden rounded-2xl border border-ai/25 bg-card p-5 shadow-soft">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          background:
            "radial-gradient(420px 200px at 0% 0%, color-mix(in oklab, var(--ai) 10%, transparent), transparent 65%)",
        }}
      />
      <div className="relative">
        <div className="mb-3 flex items-end justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ai">
              <Sparkles className="h-3 w-3" /> Coaching focus
            </div>
            <h3 className="mt-1 text-[15px] font-semibold tracking-tight text-foreground">
              Where to spend your coaching time this week
            </h3>
          </div>
          <span className="text-[11px] text-muted-foreground">3 suggestions</span>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {items.map((it) => {
            const tone =
              it.tone === "success"
                ? ("positive" as const)
                : it.tone === "warning"
                  ? ("warning" as const)
                  : ("ai" as const);
            return (
              <div
                key={it.who}
                className="rounded-xl border border-border/70 bg-background/60 p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-foreground">{it.who}</span>
                  <StatusBadge tone={tone}>{it.tag}</StatusBadge>
                </div>
                <p className="mt-1.5 text-[11.5px] leading-snug text-muted-foreground">
                  {it.detail}
                </p>
                <button className="mt-2 inline-flex items-center gap-0.5 text-[11.5px] font-medium text-foreground transition-colors hover:text-ai">
                  {it.action} <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
