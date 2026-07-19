import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  DollarSign,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { ChartInfo } from "@/components/insights/chart-info";
import { workflowAttribution } from "@/lib/insights-data";

// Cadence heatmap mock — 7 days × 6 time blocks
const blocks = ["6–9a", "9a–12p", "12–3p", "3–6p", "6–9p", "9p–12a"];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const heatmap: number[][] = [
  // rows = blocks, cols = days
  [12, 18, 22, 24, 28, 14, 6],
  [38, 44, 41, 46, 52, 26, 14],
  [48, 56, 52, 60, 58, 32, 18],
  [54, 60, 58, 62, 56, 38, 22],
  [42, 48, 46, 50, 52, 44, 28],
  [22, 28, 24, 26, 30, 24, 16],
];
const heatMax = Math.max(...heatmap.flat());

// Trigger activity mock
const triggers = [
  { name: "New lead arrived", count: 412, share: 41 },
  { name: "Lead went cold (3+ days)", count: 132, share: 13 },
  { name: "Appointment confirmed", count: 102, share: 10 },
  { name: "No-show detected", count: 13, share: 2 },
  { name: "After-hours inbound", count: 96, share: 10 },
  { name: "Quote sent", count: 88, share: 9 },
  { name: "Other triggers", count: 156, share: 15 },
];

export function TabWorkflows() {
  // Top KPIs (derived + reasonable mocks)
  const totalActions = useMemo(
    () => workflowAttribution.reduce((s, w) => s + w.enrolled, 0) * 4 + 312,
    [],
  );
  const totalHours = useMemo(() => workflowAttribution.reduce((s, w) => s + w.hoursSaved, 0), []);
  const totalRevenue = useMemo(
    () => workflowAttribution.reduce((s, w) => s + w.attributedRevenue, 0),
    [],
  );
  const totalSold = useMemo(
    () => workflowAttribution.reduce((s, w) => s + w.attributedSales, 0),
    [],
  );

  // Sort workflows by attributed revenue
  const ranked = useMemo(
    () => [...workflowAttribution].sort((a, b) => b.attributedRevenue - a.attributedRevenue),
    [],
  );
  const maxRev = ranked[0]?.attributedRevenue || 1;

  return (
    <div className="space-y-4">
      {/* Top KPIs */}
      <div className="grid gap-3 md:grid-cols-4">
        <KpiCard
          icon={Zap}
          label="Actions automated"
          value={totalActions.toLocaleString()}
          note="this week"
        />
        <KpiCard
          icon={Clock}
          label="Time saved"
          value={`${totalHours}h`}
          note="≈ $4.7K labor avoided"
        />
        <KpiCard
          icon={TrendingUp}
          label="Reply rate lift"
          value="+34%"
          note="enrolled vs not enrolled"
          tone="success"
        />
        <KpiCard
          icon={DollarSign}
          label="Attributed revenue"
          value={`$${(totalRevenue / 1000).toFixed(0)}K`}
          note={`${totalSold} sold influenced`}
          ai
        />
      </div>

      {/* Workflow ranking */}
      <Panel
        title="Which workflows are paying off"
        info="Workflows ranked by attributed revenue, sales influenced, and hours saved."
        action={
          <button className="inline-flex items-center gap-1 text-[11.5px] font-medium text-muted-foreground transition-colors hover:text-foreground">
            Manage in Workflows <ArrowRight className="h-3 w-3" />
          </button>
        }
      >
        <p className="px-1 text-[11px] text-muted-foreground">
          Ranked by attributed revenue · last 7 days
        </p>
        <PanelCard className="overflow-hidden p-0">
          <div className="divide-y divide-border">
            {ranked.map((w, i) => {
              const replyRate = 38 + i * 4; // mock
              const conversion = w.enrolled
                ? Math.round((w.attributedSales / w.enrolled) * 100)
                : 0;
              const barPct = (w.attributedRevenue / maxRev) * 100;
              return (
                <motion.div
                  key={w.name}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: i * 0.05 }}
                  className="grid grid-cols-12 items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted/30"
                >
                  <div className="col-span-4">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10.5px] font-semibold text-muted-foreground/70">
                        0{i + 1}
                      </span>
                      <div className="text-[13.5px] font-semibold text-foreground">{w.name}</div>
                    </div>
                    <div className="mt-1 text-[11px] text-muted-foreground">
                      {w.enrolled} enrolled · {w.influenced} influenced · {conversion}% conv
                    </div>
                  </div>

                  <div className="col-span-3">
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${barPct}%` }}
                        transition={{
                          duration: 0.7,
                          delay: 0.1 + i * 0.05,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="h-full bg-gradient-to-r from-ai to-ai/40"
                      />
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[10.5px] text-muted-foreground">
                      <span>Reply rate</span>
                      <span className="font-mono font-semibold text-success">+{replyRate}%</span>
                    </div>
                  </div>

                  <div className="col-span-2 text-center">
                    <div className="font-mono text-[15px] font-semibold tabular-nums text-foreground">
                      {w.attributedSales}
                    </div>
                    <div className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                      Sold
                    </div>
                  </div>

                  <div className="col-span-2 text-center">
                    <div className="font-mono text-[15px] font-semibold tabular-nums text-foreground">
                      ${(w.attributedRevenue / 1000).toFixed(1)}K
                    </div>
                    <div className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                      Revenue
                    </div>
                  </div>

                  <div className="col-span-1 text-right">
                    <div className="font-mono text-[15px] font-semibold tabular-nums text-ai">
                      {w.hoursSaved}h
                    </div>
                    <div className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                      Saved
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </PanelCard>
      </Panel>

      {/* Heatmap + AI handoff side by side */}
      <div className="grid gap-3 lg:grid-cols-3">
        <CadenceHeatmap />
        <AiHandoff />
      </div>

      {/* Trigger activity */}
      <TriggerActivity />

      {/* AI summary */}
      <WorkflowsAiSummary />
    </div>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
  note,
  tone,
  ai,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  note: string;
  tone?: "success";
  ai?: boolean;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-4 shadow-soft ${
        ai ? "border-ai/25 bg-card" : "border-border bg-card"
      }`}
    >
      {ai && (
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
            className={`text-[10.5px] font-semibold uppercase tracking-[0.16em] ${ai ? "text-ai" : "text-muted-foreground"}`}
          >
            {label}
          </span>
        </div>
        <div className="mt-2 font-mono text-[24px] font-semibold leading-none tracking-tight text-foreground">
          {value}
        </div>
        <div
          className={`mt-1.5 text-[11.5px] ${tone === "success" ? "text-success font-medium" : "text-muted-foreground"}`}
        >
          {note}
        </div>
      </div>
    </div>
  );
}

function CadenceHeatmap() {
  return (
    <Panel
      title="Cadence heatmap"
      className="lg:col-span-2"
      info="When automated touches are sent most often across days and time blocks."
      action={<span className="text-[11px] text-muted-foreground">Touches sent · last 7 days</span>}
    >
      <h3 className="px-1 text-[14px] font-semibold tracking-tight text-foreground">
        When automations are firing
      </h3>
      <PanelCard>
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full">
            <div
              className="grid"
              style={{ gridTemplateColumns: `64px repeat(${days.length}, minmax(40px, 1fr))` }}
            >
              <div />
              {days.map((d) => (
                <div key={d} className="px-1 pb-2 text-center text-[10.5px] text-muted-foreground">
                  {d}
                </div>
              ))}
              {blocks.map((b, ri) => (
                <Row key={b} label={b} row={heatmap[ri]} />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-[10.5px] text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <span>Less</span>
            {[0.15, 0.3, 0.5, 0.7, 1].map((o) => (
              <span
                key={o}
                className="h-2.5 w-4 rounded-sm"
                style={{ background: `color-mix(in oklab, var(--ai) ${o * 100}%, transparent)` }}
              />
            ))}
            <span>More</span>
          </div>
          <span>Peak: Thu 3–6p · 62 touches</span>
        </div>
      </PanelCard>
    </Panel>
  );
}

function Row({ label, row }: { label: string; row: number[] }) {
  return (
    <>
      <div className="flex items-center pr-2 text-right text-[10.5px] text-muted-foreground">
        {label}
      </div>
      {row.map((v, i) => {
        const intensity = v / heatMax;
        return (
          <div key={i} className="p-0.5">
            <div
              className="group relative aspect-square w-full rounded-md transition-transform hover:scale-110"
              style={{
                background: `color-mix(in oklab, var(--ai) ${Math.max(intensity * 100, 6)}%, transparent)`,
              }}
              title={`${v} touches`}
            >
              <span className="absolute inset-0 flex items-center justify-center font-mono text-[9.5px] font-semibold text-foreground/70 opacity-0 transition-opacity group-hover:opacity-100">
                {v}
              </span>
            </div>
          </div>
        );
      })}
    </>
  );
}

function AiHandoff() {
  const stats = [
    { label: "AI replies sent", value: "612", note: "this week" },
    { label: "Accepted by reps", value: "91%", note: "+13 pts vs 4 wks ago" },
    { label: "Edited before send", value: "7%", note: "lower = higher trust" },
    { label: "Escalated to human", value: "2%", note: "tone, pricing, complaint" },
  ];
  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          background:
            "radial-gradient(320px 180px at 100% 0%, color-mix(in oklab, var(--ai) 12%, transparent), transparent 70%)",
        }}
      />
      <div className="relative">
        <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ai">
          <Bot className="h-3 w-3" /> AI handoff
        </div>
        <h3 className="mt-1 text-[14px] font-semibold tracking-tight text-foreground">
          How AI and reps are working together
        </h3>

        <ul className="mt-4 space-y-3">
          {stats.map((s) => (
            <li
              key={s.label}
              className="flex items-baseline justify-between border-b border-border/60 pb-3 last:border-0 last:pb-0"
            >
              <div>
                <div className="text-[12.5px] text-foreground">{s.label}</div>
                <div className="text-[10.5px] text-muted-foreground">{s.note}</div>
              </div>
              <div className="font-mono text-[16px] font-semibold tabular-nums text-foreground">
                {s.value}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function TriggerActivity() {
  const total = triggers.reduce((s, t) => s + t.count, 0);
  return (
    <Panel
      title="Trigger activity"
      info="Events that caused automations to fire this week."
      action={
        <span className="text-[11px] text-muted-foreground">
          {total.toLocaleString()} events this week
        </span>
      }
    >
      <h3 className="px-1 text-[14px] font-semibold tracking-tight text-foreground">
        What's setting off your automations
      </h3>
      <PanelCard>
        <div className="grid gap-3 md:grid-cols-2">
          {triggers.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: i * 0.04 }}
            >
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="text-foreground/90">{t.name}</span>
                <span className="font-mono text-foreground">
                  {t.count} <span className="text-muted-foreground">· {t.share}%</span>
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${t.share * 2.4}%` }}
                  transition={{ duration: 0.6, delay: 0.1 + i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full bg-ai/70"
                />
              </div>
            </motion.div>
          ))}
        </div>
      </PanelCard>
    </Panel>
  );
}

function WorkflowsAiSummary() {
  const items = [
    {
      tone: "success" as const,
      title: "Top performer",
      lead: "Speed-to-Lead < 5 min",
      detail:
        "$52K attributed revenue and 18 sold this week. Reply rate +42% vs unenrolled leads. Keep it on every paid source.",
      action: "Apply to walk-ins",
    },
    {
      tone: "warning" as const,
      title: "Underperforming",
      lead: "Quote Follow-Up Cadence",
      detail:
        "Touch 3 reply rate dropped to 9%. Swap email → SMS at touch 3 and personalize with vehicle photo to recover ≈$8K/mo.",
      action: "Edit cadence",
    },
    {
      tone: "ai" as const,
      title: "Suggested new workflow",
      lead: "No-Show Recovery v2",
      detail:
        "Drivee detected 3 no-shows last week with no follow-up. A 24h SMS + 48h call cadence could lift recovery rate from 18% → ~28%.",
      action: "Create workflow",
    },
  ];
  return (
    <section className="relative overflow-hidden rounded-2xl border border-ai/25 bg-card p-5 shadow-soft">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(420px 200px at 0% 0%, color-mix(in oklab, var(--ai) 10%, transparent), transparent 65%)",
        }}
      />
      <div className="relative">
        <div className="mb-3 flex items-end justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ai">
              <Sparkles className="h-3 w-3" /> Drivee verdict
            </div>
            <h3 className="mt-1 text-[15px] font-semibold tracking-tight text-foreground">
              What to keep, change, or add this week
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <CheckCircle2 className="h-3 w-3 text-success" /> Estimated upside ≈ $12K/mo
          </span>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {items.map((it) => {
            const tone =
              it.tone === "success"
                ? { dot: "bg-success", badge: "positive" as const }
                : it.tone === "warning"
                  ? { dot: "bg-warning", badge: "warning" as const }
                  : { dot: "bg-ai", badge: "ai" as const };
            return (
              <div
                key={it.title}
                className="rounded-xl border border-border/70 bg-background/60 p-3.5"
              >
                <div className="flex items-center gap-2">
                  <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
                  <StatusBadge tone={tone.badge}>{it.title}</StatusBadge>
                </div>
                <div className="mt-2 text-[13px] font-semibold text-foreground">{it.lead}</div>
                <p className="mt-1 text-[11.5px] leading-snug text-muted-foreground">{it.detail}</p>
                <button className="mt-2.5 inline-flex items-center gap-0.5 text-[11.5px] font-medium text-foreground transition-colors hover:text-ai">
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
