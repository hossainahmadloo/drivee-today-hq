import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  Bot,
  CalendarX2,
  Check,
  CheckCircle2,
  Clock,
  DollarSign,
  Heart,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Panel, PanelCard } from "@/components/ui/panel";
import { ChartInfo } from "@/components/insights/chart-info";
import { aiImpactSeries } from "@/lib/insights-data";

// Headline numbers (mocked but coherent)
const monthlyRevenue = 412000;
const monthlyHours = 152;
const monthlyCost = 18900; // labor avoided
const driveeFee = 2400; // monthly
const roiMultiple = Math.round((monthlyRevenue + monthlyCost) / driveeFee);

const weeklyRevenue = 99800;
const weeklyHours = 38;
const atRiskSaved = 11;
const showLift = 9; // pts
const responseLift = 61; // % faster
const aiSaveRate = 73; // % of stalled leads recovered by AI

export function TabAiImpact() {
  return (
    <div className="space-y-4">
      {/* HERO ROI */}
      <RoiHero />

      {/* Top KPI grid */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <KpiTile
          icon={DollarSign}
          label="Attributed revenue"
          value={`$${(weeklyRevenue / 1000).toFixed(0)}K`}
          note="this week · $412K MTD"
          tone="ai"
        />
        <KpiTile
          icon={Clock}
          label="Hours saved"
          value={`${weeklyHours}h`}
          note="≈ $4,750 labor avoided"
        />
        <KpiTile
          icon={ShieldCheck}
          label="At-risk appts saved"
          value={`${atRiskSaved}`}
          note="rescued by AI nudges"
          tone="success"
        />
        <KpiTile
          icon={TrendingUp}
          label="Show rate lift"
          value={`+${showLift} pts`}
          note="enrolled vs not enrolled"
          tone="success"
        />
      </div>

      {/* Save-rate / response / handoff trio */}
      <div className="grid gap-3 lg:grid-cols-3">
        <SaveRateCard />
        <ResponseTimeCard />
        <HandoffEffectiveness />
      </div>

      {/* AI vs manual chart */}
      <Panel
        title="AI vs manual touches"
        info="Weekly split of AI-handled vs manually sent customer touches."
        action={
          <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-ai" /> AI handled
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-muted-foreground/50" /> Manual
            </span>
          </div>
        }
      >
        <h3 className="px-1 text-[15px] font-semibold tracking-tight text-foreground">
          Drivee is taking over more low-value work, freeing reps for high-intent leads
        </h3>
        <PanelCard>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={aiImpactSeries} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="week"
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
                <Bar dataKey="ai" stackId="a" fill="var(--ai)" />
                <Bar
                  dataKey="manual"
                  stackId="a"
                  fill="var(--muted-foreground)"
                  opacity={0.45}
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </PanelCard>
      </Panel>

      {/* Workflow automation + No-show recovery side by side */}
      <div className="grid gap-3 lg:grid-cols-5">
        <WorkflowAutomation />
        <NoShowRecoveryImpact />
      </div>

      {/* Pricing justification */}
      <PricingJustification />
    </div>
  );
}

/* ---------------- HERO ---------------- */

function RoiHero() {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-ai/30 bg-card shadow-elevated">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          background:
            "radial-gradient(900px 360px at 0% -10%, color-mix(in oklab, var(--ai) 18%, transparent), transparent 60%), radial-gradient(700px 300px at 100% 110%, color-mix(in oklab, var(--success) 12%, transparent), transparent 65%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, color-mix(in oklab, var(--ai) 60%, transparent), transparent)",
        }}
      />
      <div className="relative grid gap-6 p-7 md:grid-cols-[1.1fr_1fr] md:p-9">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-ai">
            <Sparkles className="h-3 w-3" /> Drivee AI · proven ROI
          </div>
          <h2 className="mt-3 text-balance text-[28px] font-semibold leading-[1.15] tracking-tight text-foreground md:text-[34px]">
            Drivee returned <span className="text-ai">{roiMultiple}× its cost</span> this month —{" "}
            <span className="font-mono">${(monthlyRevenue / 1000).toFixed(0)}K</span> in attributed
            revenue and <span className="font-mono">{monthlyHours}h</span> back to your team.
          </h2>
          <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
            Across response speed, after-hours coverage, no-show recovery, and workflow automation —
            measured against control leads not enrolled in Drivee.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ai/25 bg-ai/10 px-2.5 py-1 text-[11px] font-semibold text-ai">
              <Heart className="h-3 w-3" /> CSAT 4.7 / 5
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-success/25 bg-success/10 px-2.5 py-1 text-[11px] font-semibold text-success">
              <Check className="h-3 w-3" /> 91% AI accept rate
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
              Verified · Apr 1 – 21
            </span>
          </div>
        </div>

        {/* The headline ROI number */}
        <div className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-2xl border border-border/70 bg-border/60">
          <BigStat
            label="Cost / month"
            value={`$${(driveeFee / 1000).toFixed(1)}K`}
            sub="all-in subscription"
          />
          <BigStat
            label="Returned / month"
            value={`$${((monthlyRevenue + monthlyCost) / 1000).toFixed(0)}K`}
            sub="revenue + labor avoided"
            tone="success"
          />
          <BigStat
            label="ROI multiple"
            value={`${roiMultiple}×`}
            sub="vs subscription cost"
            tone="ai"
            big
          />
          <BigStat label="Payback" value="~2 days" sub="of any given month" />
        </div>
      </div>
    </section>
  );
}

function BigStat({
  label,
  value,
  sub,
  tone,
  big,
}: {
  label: string;
  value: string;
  sub: string;
  tone?: "ai" | "success";
  big?: boolean;
}) {
  const valueCls =
    tone === "ai" ? "text-ai" : tone === "success" ? "text-success" : "text-foreground";
  return (
    <div className="bg-card/80 p-4 backdrop-blur-sm">
      <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </div>
      <div
        className={`mt-1.5 font-mono font-semibold leading-none tracking-tight ${valueCls} ${
          big ? "text-[34px]" : "text-[22px]"
        }`}
      >
        {value}
      </div>
      <div className="mt-1 text-[10.5px] text-muted-foreground">{sub}</div>
    </div>
  );
}

/* ---------------- KPI tiles ---------------- */

function KpiTile({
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
  tone?: "success" | "ai";
}) {
  const isAi = tone === "ai";
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-4 shadow-soft ${
        isAi ? "border-ai/25 bg-card" : "border-border bg-card"
      }`}
    >
      {isAi && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            background:
              "radial-gradient(220px 120px at 100% 0%, color-mix(in oklab, var(--ai) 14%, transparent), transparent 70%)",
          }}
        />
      )}
      <div className="relative">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-muted text-muted-foreground">
            <Icon className="h-3.5 w-3.5" />
          </span>
          <span
            className={`text-[10.5px] font-semibold uppercase tracking-[0.16em] ${
              isAi ? "text-ai" : "text-muted-foreground"
            }`}
          >
            {label}
          </span>
        </div>
        <div className="mt-2 font-mono text-[24px] font-semibold leading-none tracking-tight text-foreground">
          {value}
        </div>
        <div
          className={`mt-1.5 text-[11.5px] ${
            tone === "success" ? "font-medium text-success" : "text-muted-foreground"
          }`}
        >
          {note}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Detail cards ---------------- */

function SaveRateCard() {
  // Donut for AI Save Rate
  const size = 120;
  const stroke = 12;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (aiSaveRate / 100) * c;

  return (
    <Panel
      title="AI save rate"
      icon={<ShieldCheck className="h-3 w-3 text-ai" />}
      info="Share of at-risk leads or appointments recovered through AI outreach."
    >
      <h3 className="px-1 text-[14px] font-semibold tracking-tight text-foreground">
        Stalled leads brought back to life
      </h3>
      <PanelCard>
        <div className="flex items-center gap-4">
          <div className="relative shrink-0" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="-rotate-90">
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
                stroke="var(--ai)"
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={c}
                initial={{ strokeDashoffset: c }}
                animate={{ strokeDashoffset: offset }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-[24px] font-semibold leading-none tracking-tight text-foreground">
                {aiSaveRate}%
              </span>
              <span className="mt-0.5 text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">
                save rate
              </span>
            </div>
          </div>
          <ul className="flex-1 space-y-1.5 text-[11.5px]">
            <li className="flex justify-between">
              <span className="text-muted-foreground">Stalled leads detected</span>
              <span className="font-mono text-foreground">142</span>
            </li>
            <li className="flex justify-between">
              <span className="text-muted-foreground">Re-engaged by AI</span>
              <span className="font-mono text-foreground">104</span>
            </li>
            <li className="flex justify-between">
              <span className="text-muted-foreground">Converted to appt</span>
              <span className="font-mono text-foreground">31</span>
            </li>
            <li className="flex justify-between border-t border-border/60 pt-1.5">
              <span className="text-foreground/90">Sold from rescue</span>
              <span className="font-mono font-semibold text-success">9</span>
            </li>
          </ul>
        </div>
      </PanelCard>
    </Panel>
  );
}

function ResponseTimeCard() {
  const before = 21; // min
  const after = 8;
  const data = [
    { label: "Without Drivee", v: before, fill: "var(--muted-foreground)" },
    { label: "With Drivee", v: after, fill: "var(--ai)" },
  ];
  return (
    <Panel
      title="Response time lift"
      icon={<Zap className="h-3 w-3 text-ai" />}
      info="How AI-first replies reduce average first response time."
    >
      <h3 className="px-1 text-[14px] font-semibold tracking-tight text-foreground">
        First-reply speed, with vs without
      </h3>
      <PanelCard>
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-[28px] font-semibold leading-none tracking-tight text-success">
            −{responseLift}%
          </span>
          <span className="text-[12px] text-muted-foreground">faster on average</span>
        </div>
        <div className="mt-3 h-32">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 0, right: 30, left: 0, bottom: 0 }}
            >
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="label"
                stroke="var(--muted-foreground)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                width={100}
              />
              <Bar dataKey="v" radius={[6, 6, 6, 6]} barSize={18}>
                {data.map((d, i) => (
                  <Cell key={i} fill={d.fill} fillOpacity={i === 0 ? 0.45 : 1} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-1 text-[11px] text-muted-foreground">
          Industry median 24 min · your store 8 min
        </div>
      </PanelCard>
    </Panel>
  );
}

function HandoffEffectiveness() {
  const stats = [
    { label: "AI replies sent", value: "612" },
    { label: "Accepted as-is", value: "91%", tone: "success" as const },
    { label: "Edited before send", value: "7%" },
    { label: "Escalated to human", value: "2%" },
  ];
  return (
    <Panel
      title="AI handoff effectiveness"
      icon={<Bot className="h-3 w-3 text-ai" />}
      info="Quality of AI-to-rep handoffs, including context score and rep takeover time."
    >
      <h3 className="px-1 text-[14px] font-semibold tracking-tight text-foreground">
        Reps trust what AI sends
      </h3>
      <PanelCard>
        <ul className="space-y-2.5">
          {stats.map((s) => (
            <li
              key={s.label}
              className="flex items-baseline justify-between border-b border-border/60 pb-2 last:border-0 last:pb-0"
            >
              <span className="text-[12.5px] text-foreground/90">{s.label}</span>
              <span
                className={`font-mono text-[15px] font-semibold tabular-nums ${
                  s.tone === "success" ? "text-success" : "text-foreground"
                }`}
              >
                {s.value}
              </span>
            </li>
          ))}
        </ul>
      </PanelCard>
      <PanelCard padding="sm" className="text-[11.5px] leading-snug text-foreground/90">
        <span className="font-semibold text-success">+13 pts</span> increase in accept rate over the
        last 4 weeks — AI is learning your store's voice.
      </PanelCard>
    </Panel>
  );
}

function WorkflowAutomation() {
  const items = [
    { label: "Speed-to-Lead", value: "1,284", note: "auto first-replies" },
    { label: "After-hours coverage", value: "96", note: "leads kept warm 6p–8a" },
    { label: "Quote follow-ups", value: "264", note: "auto-cadenced touches" },
    { label: "No-show outreach", value: "11", note: "recovery messages drafted" },
  ];
  const total = 1655;
  return (
    <Panel
      title="Workflow automation"
      icon={<Zap className="h-3 w-3 text-ai" />}
      info="Touches and revenue influenced by active automations this week."
      className="lg:col-span-3"
    >
      <div className="flex items-end justify-between px-1">
        <h3 className="text-[14px] font-semibold tracking-tight text-foreground">
          What Drivee handled so your team didn't have to
        </h3>
        <div className="text-right">
          <div className="font-mono text-[20px] font-semibold leading-none text-foreground">
            {total.toLocaleString()}
          </div>
          <div className="text-[10.5px] text-muted-foreground">automated actions</div>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((it) => (
          <PanelCard key={it.label} className="p-3.5">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              {it.label}
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-[20px] font-semibold leading-none tracking-tight text-foreground">
                {it.value}
              </span>
              <span className="text-[11px] text-muted-foreground">{it.note}</span>
            </div>
          </PanelCard>
        ))}
      </div>
    </Panel>
  );
}

function NoShowRecoveryImpact() {
  const recovered = 4;
  const rescheduled = 6;
  const recoveredRevenue = 24600;
  const exposure = 74000;

  return (
    <Panel
      title="No-show recovery impact"
      icon={<CalendarX2 className="h-3 w-3 text-warning" />}
      info="Appointments rescheduled and revenue recovered from missed appointments."
      className="lg:col-span-2"
    >
      <h3 className="px-1 text-[14px] font-semibold tracking-tight text-foreground">
        Second-chance pipeline brought back by AI
      </h3>

      <div className="grid grid-cols-2 gap-2">
        <Stat label="Rescheduled" value={`${rescheduled}`} sub="after AI outreach" />
        <Stat
          label="Recovered to sold"
          value={`${recovered}`}
          sub="of 13 no-shows"
          tone="success"
        />
        <Stat
          label="Recovered revenue"
          value={`$${(recoveredRevenue / 1000).toFixed(1)}K`}
          sub="this month"
          tone="success"
        />
        <Stat
          label="Still recoverable"
          value={`$${(exposure / 1000).toFixed(0)}K`}
          sub="3 in active outreach"
          tone="warning"
        />
      </div>

      <div className="rounded-lg border border-ai/20 bg-ai/5 p-3 text-[11.5px] leading-snug">
        <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ai">
          <Sparkles className="h-2.5 w-2.5" /> Best-performing intervention
        </div>
        <div className="mt-0.5 text-foreground/90">
          <span className="font-semibold text-foreground">24h SMS + 48h call cadence</span>{" "}
          recovered 4 of the last 7 no-shows — 57% recovery rate vs 22% industry.
        </div>
      </div>
    </Panel>
  );
}

function Stat({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: string;
  sub: string;
  tone?: "success" | "warning";
}) {
  const valueCls =
    tone === "success" ? "text-success" : tone === "warning" ? "text-warning" : "text-foreground";
  return (
    <PanelCard className="p-3">
      <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </div>
      <div
        className={`mt-1 font-mono text-[18px] font-semibold leading-none tracking-tight ${valueCls}`}
      >
        {value}
      </div>
      <div className="mt-0.5 text-[10.5px] text-muted-foreground">{sub}</div>
    </PanelCard>
  );
}

function PricingJustification() {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-ai/30 bg-card p-6 shadow-soft">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(700px 280px at 100% 0%, color-mix(in oklab, var(--ai) 14%, transparent), transparent 65%)",
        }}
      />
      <div className="relative grid gap-5 md:grid-cols-[1fr_auto] md:items-center">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ai">
            <CheckCircle2 className="h-3 w-3" /> Is Drivee worth it?
          </div>
          <h3 className="mt-1 text-balance text-[20px] font-semibold leading-snug tracking-tight text-foreground md:text-[22px]">
            For every <span className="font-mono">$1</span> you spend on Drivee, you're getting back{" "}
            <span className="font-mono text-ai">${roiMultiple}</span> in revenue and labor value.
          </h3>
          <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">
            Compared to hiring one additional BDC rep (~$58K/yr fully loaded), Drivee delivers more
            coverage, faster response, and full attribution — at a fraction of the cost. This is the
            page to share with ownership when justifying the spend.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge label={`+${showLift} pts show rate`} />
            <Badge label={`−${responseLift}% response time`} />
            <Badge label={`${atRiskSaved} appts rescued`} />
            <Badge label={`${aiSaveRate}% AI save rate`} />
            <Badge label="91% AI accept" />
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="rounded-2xl border border-ai/30 bg-background/70 px-5 py-4 text-right backdrop-blur-sm">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Net impact / month
            </div>
            <div className="mt-1 font-mono text-[34px] font-semibold leading-none tracking-tight text-ai">
              ${((monthlyRevenue + monthlyCost - driveeFee) / 1000).toFixed(0)}K
            </div>
            <div className="mt-1 text-[11px] text-muted-foreground">after subscription</div>
          </div>
          <button className="inline-flex items-center gap-1.5 rounded-lg bg-foreground px-3 py-1.5 text-[12px] font-semibold text-background shadow-soft transition-opacity hover:opacity-90">
            <ArrowUpRight className="h-3.5 w-3.5" /> Share with owner
          </button>
        </div>
      </div>
    </section>
  );
}

function Badge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-foreground">
      <Check className="h-3 w-3 text-success" /> {label}
    </span>
  );
}
