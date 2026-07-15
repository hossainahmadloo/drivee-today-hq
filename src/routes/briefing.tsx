import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowDownRight,
  Printer,
  Share2,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Target,
  Mail,
} from "lucide-react";
import {
  briefMeta,
  briefSummary,
  actionsThisWeek,
  topWins,
  topRisks,
  storeHealth,
} from "@/lib/insights-data";
import { CountUp } from "@/components/insights/count-up";

function parseStat(raw: string) {
  const match = raw.match(/^([^\d-]*)(-?[\d,.]+)(.*)$/);
  if (!match) return { prefix: "", value: 0, suffix: raw, decimals: 0 };
  const [, prefix, num, suffix] = match;
  const cleaned = num.replace(/,/g, "");
  const value = parseFloat(cleaned) || 0;
  const decimals = cleaned.includes(".") ? (cleaned.split(".")[1]?.length ?? 0) : 0;
  return { prefix, value, suffix, decimals };
}

export const Route = createFileRoute("/briefing")({
  head: () => ({
    meta: [
      { title: "Weekly Briefing · Drivee AI" },
      {
        name: "description",
        content:
          "Executive weekly briefing — what worked, what to watch, and the recommended actions for the week.",
      },
    ],
  }),
  component: BriefingPage,
});

function BriefingPage() {
  const handlePrint = () => {
    const id = toast.loading("Preparing your briefing for PDF…", {
      description: "Optimizing layout for letter-size print.",
    });
    // Let the toast paint before opening the print dialog.
    setTimeout(() => {
      window.print();
      toast.success("Briefing ready", {
        id,
        description: "Use your browser's Save as PDF to export.",
      });
    }, 350);
  };
  return (
    <main className="bg-muted/30 print:bg-white">
      {/* Action bar (screen only) */}
      <div className="no-print sticky top-0 z-20 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-[860px] items-center justify-between px-6 py-3">
          <Link
            to="/insights"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Insights
          </Link>
          <div className="flex items-center gap-1.5">
            <button className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-muted">
              <Mail className="h-3.5 w-3.5" /> Email
            </button>
            <button className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-muted">
              <Share2 className="h-3.5 w-3.5" /> Share link
            </button>
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-lg bg-foreground px-2.5 py-1.5 text-[12px] font-semibold text-background shadow-soft transition-opacity hover:opacity-90"
            >
              <Printer className="h-3.5 w-3.5" /> Print / PDF
            </button>
          </div>
        </div>
      </div>

      {/* Memo paper */}
      <article className="brief-memo mx-auto my-8 max-w-[860px] rounded-2xl border border-border/70 bg-card px-12 py-12 shadow-elevated print:my-0 print:rounded-none print:px-0 print:py-0 print:shadow-none">
        {/* Letterhead */}
        <header className="flex items-start justify-between gap-6 border-b border-border pb-6">
          <div>
            <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-ai">
              <Sparkles className="h-3 w-3" /> Drivee Weekly Brief
            </div>
            <h1 className="mt-2 text-[28px] font-semibold leading-tight tracking-tight text-foreground">
              Weekly Performance Memo
            </h1>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              {briefMeta.storeName} · {briefMeta.weekRange}
            </p>
          </div>
          <div className="text-right text-[11px] leading-relaxed text-muted-foreground">
            <div className="font-mono uppercase tracking-[0.14em] text-foreground/70">
              Memo · 04/21
            </div>
            <div className="mt-1">Prepared by Drivee AI</div>
            <div>Generated {briefMeta.generatedAt}</div>
            <div>Confidence 94%</div>
          </div>
        </header>

        {/* Memo addressing */}
        <section className="mt-6 grid grid-cols-[80px_1fr] gap-y-1.5 text-[12.5px] leading-relaxed">
          <div className="font-medium uppercase tracking-[0.14em] text-muted-foreground">To</div>
          <div className="text-foreground">Diane Chen, General Manager</div>
          <div className="font-medium uppercase tracking-[0.14em] text-muted-foreground">From</div>
          <div className="text-foreground">Drivee · Weekly Insights</div>
          <div className="font-medium uppercase tracking-[0.14em] text-muted-foreground">Re</div>
          <div className="text-foreground">
            Store performance, wins, risks &amp; recommended actions
          </div>
        </section>

        {/* TL;DR */}
        <section className="mt-8">
          <SectionLabel>TL;DR</SectionLabel>
          <h2 className="mt-2 text-balance text-[20px] font-semibold leading-snug tracking-tight text-foreground">
            {briefSummary.headline}
          </h2>
          <p className="mt-3 text-[13.5px] leading-[1.75] text-foreground/85">
            Appointments hit a quarterly high while close rate held above industry. The single
            biggest issue this week is{" "}
            <span className="font-medium text-foreground">Cars.com lead quality</span>, which is
            dragging cost per appointment and is recoverable with a budget adjustment. One rep needs
            coaching support on response time. Inventory on F-150 is becoming a constraint on a
            strong demand signal.
          </p>
        </section>

        <Divider />

        {/* Numbers at a glance */}
        <section>
          <SectionLabel>Numbers at a glance</SectionLabel>
          <div className="mt-3 overflow-hidden rounded-xl border border-border">
            <table className="w-full text-[12.5px]">
              <thead className="bg-muted/50 text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 text-left font-semibold">Metric</th>
                  <th className="px-4 py-2.5 text-right font-semibold">This week</th>
                  <th className="px-4 py-2.5 text-right font-semibold">vs last week</th>
                  <th className="px-4 py-2.5 text-right font-semibold">vs benchmark</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70 bg-card">
                {numbersTable.map((row) => (
                  <tr key={row.metric}>
                    <td className="px-4 py-2.5 text-foreground">{row.metric}</td>
                    <td className="px-4 py-2.5 text-right font-mono font-semibold text-foreground tabular-nums">
                      {(() => {
                        const p = parseStat(row.value);
                        return (
                          <CountUp
                            value={p.value}
                            decimals={p.decimals}
                            prefix={p.prefix}
                            suffix={p.suffix}
                          />
                        );
                      })()}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <DeltaCell value={row.delta} positive={row.deltaPositive} />
                    </td>
                    <td className="px-4 py-2.5 text-right text-[12px] text-muted-foreground">
                      {row.bench}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Health score line */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background/40 px-4 py-3">
            <div className="flex items-baseline gap-3">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Store health
              </span>
              <span className="font-mono text-[20px] font-semibold tracking-tight text-foreground">
                {storeHealth.score}
              </span>
              <span className="rounded-md bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
                {storeHealth.band}
              </span>
              <span className="text-[11.5px] text-muted-foreground">{storeHealth.trendDelta}</span>
            </div>
            <div className="text-[11.5px] text-muted-foreground">
              5 of 5 pillars tracked · 4 above or at industry benchmark
            </div>
          </div>
        </section>

        <Divider />

        {/* What worked */}
        <section>
          <SectionLabel tone="success">
            <CheckCircle2 className="h-3 w-3" /> What worked
          </SectionLabel>
          <p className="mt-2 text-[13.5px] leading-[1.75] text-foreground/85">
            {briefSummary.paragraphs[0]}
          </p>
          <ul className="mt-3 space-y-2">
            {topWins.map((w) => (
              <MemoBullet key={w.title} title={w.title} detail={w.detail} tone="success" />
            ))}
          </ul>
        </section>

        <Divider />

        {/* What to watch */}
        <section>
          <SectionLabel tone="warning">
            <AlertTriangle className="h-3 w-3" /> What to watch
          </SectionLabel>
          <p className="mt-2 text-[13.5px] leading-[1.75] text-foreground/85">
            {briefSummary.paragraphs[1]}
          </p>
          <ul className="mt-3 space-y-2">
            {topRisks.map((r) => (
              <MemoBullet key={r.title} title={r.title} detail={r.detail} tone="warning" />
            ))}
          </ul>
          <p className="mt-3 text-[13.5px] leading-[1.75] text-foreground/85">
            {briefSummary.paragraphs[2]}
          </p>
        </section>

        <Divider />

        {/* Recommended actions */}
        <section>
          <SectionLabel tone="ai">
            <Target className="h-3 w-3" /> Recommended actions
          </SectionLabel>
          <p className="mt-2 text-[12.5px] text-muted-foreground">
            Three plays for this week, in priority order. Each is sized by likely financial impact.
          </p>
          <ol className="mt-4 space-y-3">
            {actionsThisWeek.map((a, i) => (
              <li key={a.id} className="rounded-xl border border-border bg-background/40 p-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-foreground text-[11px] font-semibold text-background">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-[14px] font-semibold tracking-tight text-foreground">
                        {a.title}
                      </h3>
                      <span className="rounded-md border border-border bg-card px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                        Owner · {a.owner}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/80">
                      <span className="font-medium text-foreground">Why:</span> {a.why}
                    </p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-foreground/80">
                      <span className="font-medium text-foreground">Impact:</span> {a.impact}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <Divider />

        {/* Highlights footer panel */}
        <section>
          <SectionLabel>Headline metrics</SectionLabel>
          <div className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border/60 sm:grid-cols-4">
            {briefSummary.highlights.map((h) => (
              <div key={h.label} className="bg-card p-4">
                <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  {h.label}
                </div>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <span className="font-mono text-[20px] font-semibold leading-none tracking-tight text-foreground">
                    {h.value}
                  </span>
                  <span
                    className={`flex items-center gap-0.5 text-[11px] font-semibold ${
                      h.positive ? "text-success" : "text-destructive"
                    }`}
                  >
                    {h.positive ? (
                      <ArrowUpRight className="h-3 w-3" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3" />
                    )}
                    {h.delta}
                  </span>
                </div>
                <div className="mt-1 text-[10.5px] text-muted-foreground/80">vs. last week</div>
              </div>
            ))}
          </div>
        </section>

        {/* Sign-off */}
        <footer className="mt-10 border-t border-border pt-5 text-[11.5px] leading-relaxed text-muted-foreground">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              Synthesized from 1,284 events across leads, conversations, appointments &amp;
              workflows. AI-authored, no human review. Confidence 94%.
            </div>
            <div className="font-mono uppercase tracking-[0.14em]">
              Drivee · Weekly Brief · Page 1 of 1
            </div>
          </div>
        </footer>
      </article>
    </main>
  );
}

function SectionLabel({
  children,
  tone = "default",
}: {
  children: React.ReactNode;
  tone?: "default" | "success" | "warning" | "ai";
}) {
  const toneClass =
    tone === "success"
      ? "text-success"
      : tone === "warning"
        ? "text-warning"
        : tone === "ai"
          ? "text-ai"
          : "text-muted-foreground";
  return (
    <div
      className={`flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] ${toneClass}`}
    >
      {children}
    </div>
  );
}

function Divider() {
  return <div className="my-8 h-px w-full bg-border/70" />;
}

function DeltaCell({ value, positive }: { value: string; positive: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-0.5 font-mono text-[12px] font-semibold ${
        positive ? "text-success" : "text-destructive"
      }`}
    >
      {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
      {value}
    </span>
  );
}

function MemoBullet({
  title,
  detail,
  tone,
}: {
  title: string;
  detail: string;
  tone: "success" | "warning";
}) {
  const dot = tone === "success" ? "bg-success" : "bg-warning";
  return (
    <li className="flex items-start gap-3">
      <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold tracking-tight text-foreground">{title}</div>
        <div className="text-[12.5px] leading-relaxed text-muted-foreground">{detail}</div>
      </div>
    </li>
  );
}

const numbersTable: {
  metric: string;
  value: string;
  delta: string;
  deltaPositive: boolean;
  bench: string;
}[] = [
  { metric: "Leads received", value: "412", delta: "+9%", deltaPositive: true, bench: "On pace" },
  {
    metric: "Appointments set",
    value: "124",
    delta: "+18%",
    deltaPositive: true,
    bench: "Above industry",
  },
  {
    metric: "Show rate",
    value: "71%",
    delta: "+4 pts",
    deltaPositive: true,
    bench: "Above industry",
  },
  {
    metric: "Sold units",
    value: "34",
    delta: "+21%",
    deltaPositive: true,
    bench: "Above industry",
  },
  {
    metric: "Gross / unit",
    value: "$2,840",
    delta: "+$120",
    deltaPositive: true,
    bench: "At industry",
  },
  {
    metric: "Avg response time",
    value: "8 min",
    delta: "−2 min",
    deltaPositive: true,
    bench: "Above industry",
  },
  {
    metric: "Cars.com CPL",
    value: "$30",
    delta: "+44%",
    deltaPositive: false,
    bench: "Below industry",
  },
  {
    metric: "Cost per appointment",
    value: "$142",
    delta: "+$44",
    deltaPositive: false,
    bench: "Watch",
  },
];
