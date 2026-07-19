import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  CalendarCheck,
  CalendarX2,
  Clock,
  DollarSign,
  Minus,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { ChartInfo } from "@/components/insights/chart-info";
import { trafficSeries } from "@/lib/insights-data";

type Bench = "above" | "at" | "below";
type Trend = "up" | "down" | "flat";

type Metric = {
  id: string;
  label: string;
  value: string;
  delta: string;
  trend: Trend;
  bench: Bench;
  benchDetail: string;
  icon: React.ElementType;
  spark: { v: number }[];
  positive: boolean; // does the trend direction count as good
  info: string;
};

const metrics: Metric[] = [
  {
    id: "leads",
    label: "Lead volume",
    value: "412",
    delta: "+12%",
    trend: "up",
    bench: "above",
    benchDetail: "vs 358 industry",
    icon: Users,
    positive: true,
    spark: [320, 340, 360, 350, 380, 395, 412].map((v) => ({ v })),
    info: "Total inbound lead volume across all sources and channels.",
  },
  {
    id: "response",
    label: "Avg response",
    value: "8m",
    delta: "−4m",
    trend: "down",
    bench: "above",
    benchDetail: "industry 24m",
    icon: Clock,
    positive: true,
    spark: [18, 16, 14, 12, 11, 10, 8].map((v) => ({ v })),
    info: "Average first-response time to new leads.",
  },
  {
    id: "appt",
    label: "Appointment rate",
    value: "30%",
    delta: "+3 pts",
    trend: "up",
    bench: "above",
    benchDetail: "industry 22%",
    icon: CalendarCheck,
    positive: true,
    spark: [22, 24, 25, 26, 27, 28, 30].map((v) => ({ v })),
    info: "Share of leads that scheduled an appointment.",
  },
  {
    id: "show",
    label: "Show rate",
    value: "71%",
    delta: "+4 pts",
    trend: "up",
    bench: "above",
    benchDetail: "industry 58%",
    icon: Target,
    positive: true,
    spark: [62, 64, 66, 65, 68, 70, 71].map((v) => ({ v })),
    info: "Confirmed appointments that actually showed up.",
  },
  {
    id: "close",
    label: "Close rate",
    value: "38%",
    delta: "+1 pt",
    trend: "up",
    bench: "at",
    benchDetail: "industry 36%",
    icon: TrendingUp,
    positive: true,
    spark: [34, 35, 36, 36, 37, 38, 38].map((v) => ({ v })),
    info: "Share of appointments that converted to a sale.",
  },
  {
    id: "rev",
    label: "Revenue",
    value: "$148K",
    delta: "+19%",
    trend: "up",
    bench: "above",
    benchDetail: "vs $124K LW",
    icon: DollarSign,
    positive: true,
    spark: [98, 110, 118, 124, 132, 140, 148].map((v) => ({ v })),
    info: "Attributed revenue from leads handled this period.",
  },
  {
    id: "gross",
    label: "Avg gross / unit",
    value: "$2,840",
    delta: "+$120",
    trend: "up",
    bench: "above",
    benchDetail: "industry $2,510",
    icon: Sparkles,
    positive: true,
    spark: [2680, 2700, 2710, 2740, 2780, 2810, 2840].map((v) => ({ v })),
    info: "Average front-end gross profit per vehicle sold.",
  },
  {
    id: "ai",
    label: "AI-assisted handoff",
    value: "62%",
    delta: "+8 pts",
    trend: "up",
    bench: "above",
    benchDetail: "of inbound touches",
    icon: Bot,
    positive: true,
    spark: [42, 46, 50, 54, 57, 60, 62].map((v) => ({ v })),
    info: "Inbound touches where AI assisted or handled the reply.",
  },
];

const benchTone: Record<Bench, string> = {
  above: "text-success",
  at: "text-muted-foreground",
  below: "text-warning",
};
const benchDot: Record<Bench, string> = {
  above: "bg-success",
  at: "bg-muted-foreground/50",
  below: "bg-warning",
};

function MetricCard({ m, i }: { m: Metric; i: number }) {
  const TrendIcon = m.trend === "up" ? ArrowUpRight : m.trend === "down" ? ArrowDownRight : Minus;
  const deltaTone = m.positive ? "text-success" : "text-destructive";
  const Icon = m.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: i * 0.04 }}
      className="group relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-soft transition-shadow hover:shadow-card"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-muted text-muted-foreground">
            <Icon className="h-3.5 w-3.5" />
          </span>
          <span className="text-[11.5px] font-medium text-muted-foreground">{m.label}</span>
        </div>
        <div className="flex items-center gap-1">
          <ChartInfo text={m.info} />
          <span className={`flex items-center gap-1 text-[10.5px] font-medium ${benchTone[m.bench]}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${benchDot[m.bench]}`} />
            {m.bench === "above" ? "Above" : m.bench === "at" ? "At" : "Below"}
          </span>
        </div>
      </div>

      <div className="flex items-end justify-between gap-2">
        <div>
          <div className="font-mono text-[24px] font-semibold leading-none tracking-tight text-foreground">
            {m.value}
          </div>
          <div className="mt-1.5 flex items-center gap-1.5">
            <span className={`flex items-center gap-0.5 text-[11px] font-semibold ${deltaTone}`}>
              <TrendIcon className="h-3 w-3" />
              {m.delta}
            </span>
            <span className="text-[10.5px] text-muted-foreground/80">{m.benchDetail}</span>
          </div>
        </div>
        <div className="h-9 w-20 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={m.spark}>
              <Line type="monotone" dataKey="v" stroke="var(--ai)" strokeWidth={1.75} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}

// Pace tracker: actual vs target
const paceData = [
  { day: "Mon", actual: 18, target: 17 },
  { day: "Tue", actual: 21, target: 17 },
  { day: "Wed", actual: 19, target: 17 },
  { day: "Thu", actual: 22, target: 17 },
  { day: "Fri", actual: 24, target: 17 },
  { day: "Sat", actual: 14, target: 17 },
  { day: "Sun", actual: 6, target: 17 },
];

const paceActual = paceData.reduce((s, d) => s + d.actual, 0);
const paceTarget = paceData.reduce((s, d) => s + d.target, 0);
const pacePct = Math.round((paceActual / paceTarget) * 100);

function PaceTracker() {
  return (
    <Panel
      title="Weekly pace"
      className="h-full"
      info="Compares actual appointments booked against your daily target."
      action={<StatusBadge tone="positive">{pacePct}% of target</StatusBadge>}
    >
      <h3 className="px-1 text-[15px] font-semibold tracking-tight text-foreground">
        Appointments vs target
      </h3>
      <PanelCard>
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-[28px] font-semibold leading-none tracking-tight text-foreground">
            {paceActual}
          </span>
          <span className="text-[12px] text-muted-foreground">
            of {paceTarget} target · {paceActual - paceTarget > 0 ? "+" : ""}
            {paceActual - paceTarget} ahead
          </span>
        </div>

        <div className="mt-4 h-32 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={paceData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
              <XAxis
                dataKey="day"
                stroke="var(--muted-foreground)"
                fontSize={10.5}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="var(--muted-foreground)"
                fontSize={10.5}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: "var(--muted)", opacity: 0.4 }}
                contentStyle={{
                  background: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Bar dataKey="target" fill="var(--muted)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="actual" fill="var(--ai)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-2 flex items-center gap-3 text-[10.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-ai" /> Actual
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-muted-foreground/40" /> Target
          </span>
        </div>
      </PanelCard>
    </Panel>
  );
}

function NoShowRecovery() {
  const total = 11;
  const recovered = 4;
  const inFlight = 4;
  const lost = 3;
  const recoveryRate = Math.round((recovered / total) * 100);
  const recoverable = "$74K";

  return (
    <Panel
      title="No-show recovery"
      icon={<CalendarX2 className="h-3 w-3 text-warning" />}
      info="Shows how many missed appointments were reached, rescheduled, and recovered to sold."
      action={
        <span className="rounded-md border border-border bg-card px-1.5 py-0.5 font-mono text-[11px] font-semibold text-foreground">
          {total} this wk
        </span>
      }
    >
      <h3 className="px-1 text-[15px] font-semibold tracking-tight text-foreground">
        Second-chance pipeline
      </h3>
      <PanelCard>
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="font-mono text-[28px] font-semibold leading-none tracking-tight text-foreground">
              {recoveryRate}%
            </div>
            <div className="mt-1 text-[11px] text-muted-foreground">
              recovery rate · industry 22%
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono text-[18px] font-semibold leading-none tracking-tight text-warning">
              {recoverable}
            </div>
            <div className="mt-1 text-[11px] text-muted-foreground">still recoverable</div>
          </div>
        </div>

        {/* Stacked bar */}
        <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-muted">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(recovered / total) * 100}%` }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="bg-success"
          />
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(inFlight / total) * 100}%` }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="bg-warning"
          />
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(lost / total) * 100}%` }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="bg-muted-foreground/30"
          />
        </div>

        <ul className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
          <li>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-success" /> Recovered
            </div>
            <div className="mt-0.5 font-mono text-[13px] font-semibold text-foreground">
              {recovered}
            </div>
          </li>
          <li>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-warning" /> In flight
            </div>
            <div className="mt-0.5 font-mono text-[13px] font-semibold text-foreground">
              {inFlight}
            </div>
          </li>
          <li>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40" /> Lost
            </div>
            <div className="mt-0.5 font-mono text-[13px] font-semibold text-foreground">{lost}</div>
          </li>
        </ul>

        <div className="mt-4 flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 px-3 py-2 text-[11.5px]">
          <div className="flex items-center gap-1.5">
            <Zap className="h-3 w-3 text-ai" />
            <span className="text-foreground/90">3 need recovery now</span>
          </div>
          <button className="font-medium text-foreground/80 transition-colors hover:text-foreground">
            Open queue →
          </button>
        </div>
      </PanelCard>
    </Panel>
  );
}

export function TabOverview() {
  return (
    <div className="space-y-4">
      {/* Scoreboard — 4×2 metric grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m, i) => (
          <MetricCard key={m.id} m={m} i={i} />
        ))}
      </div>

      {/* Bottom row: traffic chart (wide) + pace + no-show */}
      <div className="grid gap-3 lg:grid-cols-3">
        <Panel
          title="This week"
          className="lg:col-span-2"
          info="Tracks lead volume, appointments set, and vehicles sold day-by-day so you can spot demand patterns."
          action={
            <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-ai" /> Leads
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-success" /> Appts
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-warning" /> Sold
              </span>
            </div>
          }
        >
          <h3 className="px-1 text-[15px] font-semibold tracking-tight text-foreground">
            Leads, appointments &amp; sold
          </h3>
          <PanelCard>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trafficSeries} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="g-leads" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--ai)" stopOpacity={0.32} />
                      <stop offset="100%" stopColor="var(--ai)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="g-appts" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--success)" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="var(--success)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="g-sold" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--warning)" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="var(--warning)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="day"
                    stroke="var(--muted-foreground)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="var(--muted-foreground)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="leads"
                    stroke="var(--ai)"
                    fill="url(#g-leads)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="appts"
                    stroke="var(--success)"
                    fill="url(#g-appts)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="sold"
                    stroke="var(--warning)"
                    fill="url(#g-sold)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </PanelCard>
        </Panel>

        <div className="grid gap-3">
          <PaceTracker />
        </div>
      </div>

      {/* Recovery + at-risk lane */}
      <div className="grid gap-3 lg:grid-cols-3">
        <NoShowRecovery />
        <Panel
          title="Pipeline exposure"
          className="lg:col-span-2"
          info="Highlights deals that have stalled and may need AI or rep intervention."
          action={<StatusBadge tone="warning">7 at risk</StatusBadge>}
        >
          <h3 className="px-1 text-[15px] font-semibold tracking-tight text-foreground">
            Deals at risk this week
          </h3>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: "Pipeline exposed", value: "$186K", note: "across 7 deals" },
              { label: "Avg time stalled", value: "4.2d", note: "since last touch" },
              { label: "AI rescue active", value: "5", note: "of 7 in cadence" },
            ].map((s) => (
              <PanelCard key={s.label} className="p-3.5">
                <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {s.label}
                </div>
                <div className="mt-1.5 font-mono text-[20px] font-semibold leading-none tracking-tight text-foreground">
                  {s.value}
                </div>
                <div className="mt-1 text-[11px] text-muted-foreground">{s.note}</div>
              </PanelCard>
            ))}
          </div>
          <PanelCard
            padding="sm"
            className="flex items-center justify-between px-3 py-2 text-[11.5px]"
          >
            <span className="text-foreground/90">
              <span className="font-semibold text-foreground">2 deals</span> have not been touched
              in 6+ days — Drivee can re-engage automatically.
            </span>
            <button className="font-medium text-ai hover:underline">Run AI rescue</button>
          </PanelCard>
        </Panel>
      </div>
    </div>
  );
}
