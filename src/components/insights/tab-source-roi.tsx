import { Fragment, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Minus,
  Sparkles,
  Table as TableIcon,
  ScatterChart as ScatterIcon,
} from "lucide-react";
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { ChartInfo } from "@/components/insights/chart-info";
import { sourceRows, type BenchVerdict, type SourceRow, type Trend } from "@/lib/insights-data";

const benchTone: Record<BenchVerdict, StatusTone> = {
  above: "positive",
  at: "neutral",
  below: "warning",
  "way-below": "critical",
};

const benchTier: Record<BenchVerdict, { label: string }> = {
  above: { label: "Top tier" },
  at: { label: "On par" },
  below: { label: "Underperforming" },
  "way-below": { label: "Cut or fix" },
};

function TrendIcon({ t }: { t: Trend }) {
  if (t === "up") return <ArrowUpRight className="h-3 w-3 text-success" />;
  if (t === "down") return <ArrowDownRight className="h-3 w-3 text-warning" />;
  return <Minus className="h-3 w-3 text-muted-foreground" />;
}

type SortKey = "leads" | "apptsPct" | "showPct" | "sold" | "cpl" | "cpd" | "gross" | "roi";

function deriveRow(s: SourceRow) {
  const apptsPct = s.leads ? Math.round((s.appts / s.leads) * 100) : 0;
  const showPct = s.appts ? Math.round((s.showed / s.appts) * 100) : 0;
  const cpd = s.sold ? Math.round(s.cost / s.sold) : 0;
  const gross = s.sold ? Math.round(s.revenue / s.sold) : 0;
  return { ...s, apptsPct, showPct, cpd, gross };
}

export function TabSourceRoi() {
  const [view, setView] = useState<"table" | "bubble">("table");
  const [sortKey, setSortKey] = useState<SortKey>("roi");
  const [sortDir, setSortDir] = useState<"desc" | "asc">("desc");
  const [openId, setOpenId] = useState<string | null>(null);

  const enriched = useMemo(() => sourceRows.map(deriveRow), []);

  const sorted = useMemo(() => {
    const copy = [...enriched];
    copy.sort((a, b) => {
      const av = (a as any)[sortKey] as number;
      const bv = (b as any)[sortKey] as number;
      return sortDir === "desc" ? bv - av : av - bv;
    });
    return copy;
  }, [enriched, sortKey, sortDir]);

  const totalRevenue = enriched.reduce((a, s) => a + s.revenue, 0);
  const totalCost = enriched.reduce((a, s) => a + s.cost, 0);
  const totalSold = enriched.reduce((a, s) => a + s.sold, 0);
  const blendedRoas = totalRevenue / Math.max(totalCost, 1);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const SortHeader = ({
    k,
    label,
    align = "right",
  }: {
    k: SortKey;
    label: string;
    align?: "left" | "right";
  }) => (
    <th
      onClick={() => handleSort(k)}
      className={`cursor-pointer select-none px-3 py-2.5 text-${align} font-semibold transition-colors hover:text-foreground ${
        sortKey === k ? "text-foreground" : ""
      }`}
    >
      <span
        className={`inline-flex items-center gap-0.5 ${align === "right" ? "justify-end" : ""}`}
      >
        {label}
        {sortKey === k && (
          <ChevronDown
            className={`h-3 w-3 transition-transform ${sortDir === "asc" ? "rotate-180" : ""}`}
          />
        )}
      </span>
    </th>
  );

  // Bubble chart data: x = CPL, y = ROAS, z = leads
  const bubbleData = enriched
    .filter((s) => s.cpl > 0)
    .map((s) => ({
      x: s.cpl,
      y: Math.min(s.roi, 10),
      z: s.leads,
      name: s.name,
      bench: s.bench,
    }));

  return (
    <div className="space-y-4">
      {/* Top KPIs */}
      <div className="grid gap-3 md:grid-cols-4">
        <KpiCard
          label="Ad spend"
          value={`$${(totalCost / 1000).toFixed(1)}K`}
          note="4 paid sources"
        />
        <KpiCard
          label="Attributed revenue"
          value={`$${(totalRevenue / 1000).toFixed(0)}K`}
          note="+19% WoW"
          tone="success"
        />
        <KpiCard
          label="Cost per deal"
          value={`$${Math.round(totalCost / Math.max(totalSold, 1))}`}
          note="industry $410"
        />
        <KpiCard
          label="Blended ROAS"
          value={`${blendedRoas.toFixed(1)}x`}
          note="industry 4.2x"
          ai
        />
      </div>

      {/* View switcher + table/bubble */}
      <Panel
        title="Source ROI breakdown"
        info="Compares cost per lead, cost per deal, and return on ad spend across lead sources."
        action={
          <div className="flex items-center gap-0.5 rounded-lg border border-border bg-card p-0.5">
            <button
              onClick={() => setView("table")}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                view === "table"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <TableIcon className="h-3 w-3" /> Table
            </button>
            <button
              onClick={() => setView("bubble")}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                view === "bubble"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <ScatterIcon className="h-3 w-3" /> Bubble
            </button>
          </div>
        }
      >
        <p className="px-1 text-[11px] text-muted-foreground">
          Last 7 days · Click a row to drill down
        </p>
        <PanelCard className="overflow-hidden p-0">
          {view === "table" ? (
            <div className="overflow-x-auto">
              <table className="w-full text-[12.5px]">
                <thead className="bg-muted/40 text-[10.5px] uppercase tracking-[0.1em] text-muted-foreground">
                  <tr>
                    <th className="px-5 py-2.5 text-left font-semibold">Source</th>
                    <SortHeader k="leads" label="Leads" />
                    <SortHeader k="apptsPct" label="Appts %" />
                    <SortHeader k="showPct" label="Show %" />
                    <SortHeader k="sold" label="Sold" />
                    <SortHeader k="cpl" label="CPL" />
                    <SortHeader k="cpd" label="CPD" />
                    <SortHeader k="gross" label="Gross / unit" />
                    <SortHeader k="roi" label="ROI tier" />
                    <th className="px-3 py-2.5 text-right font-semibold w-8"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {sorted.map((s) => {
                    const tier = benchTier[s.bench];
                    const isOpen = openId === s.name;
                    return (
                      <Fragment key={s.name}>
                        <tr
                          onClick={() => setOpenId(isOpen ? null : s.name)}
                          className={`cursor-pointer transition-colors hover:bg-muted/40 ${
                            isOpen ? "bg-muted/30" : ""
                          }`}
                        >
                          <td className="px-5 py-3 font-medium text-foreground">
                            <div className="flex items-center gap-2">
                              <TrendIcon t={s.trend} />
                              {s.name}
                            </div>
                          </td>
                          <td className="px-3 py-3 text-right font-mono tabular-nums text-foreground">
                            {s.leads}
                          </td>
                          <td className="px-3 py-3 text-right font-mono tabular-nums text-foreground">
                            {s.apptsPct}%
                          </td>
                          <td className="px-3 py-3 text-right font-mono tabular-nums text-foreground">
                            {s.showPct}%
                          </td>
                          <td className="px-3 py-3 text-right font-mono tabular-nums text-foreground">
                            {s.sold}
                          </td>
                          <td className="px-3 py-3 text-right font-mono tabular-nums text-foreground">
                            {s.cpl ? `$${s.cpl}` : "—"}
                          </td>
                          <td className="px-3 py-3 text-right font-mono tabular-nums text-foreground">
                            {s.cpd ? `$${s.cpd}` : "—"}
                          </td>
                          <td className="px-3 py-3 text-right font-mono tabular-nums text-foreground">
                            {s.gross ? `$${s.gross.toLocaleString()}` : "—"}
                          </td>
                          <td className="px-3 py-3 text-right">
                            <StatusBadge tone={benchTone[s.bench]} className="gap-1.5">
                              <span className="font-mono">
                                {s.roi >= 50 ? "∞" : `${s.roi.toFixed(1)}x`}
                              </span>
                              <span className="text-[9.5px] opacity-80">{tier.label}</span>
                            </StatusBadge>
                          </td>
                          <td className="px-3 py-3 text-right text-muted-foreground">
                            <ChevronDown
                              className={`ml-auto h-3.5 w-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`}
                            />
                          </td>
                        </tr>
                        <AnimatePresence>
                          {isOpen && (
                            <tr key={`${s.name}-detail`}>
                              <td colSpan={10} className="bg-muted/20 p-0">
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                                  className="overflow-hidden"
                                >
                                  <SourceDrilldown s={s} />
                                </motion.div>
                              </td>
                            </tr>
                          )}
                        </AnimatePresence>
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-5">
              <div className="mb-2 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>X-axis: Cost per lead · Y-axis: ROAS · Bubble size: Lead volume</span>
                <span className="hidden md:inline">Top-left = best efficiency</span>
              </div>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 16, right: 16, left: 0, bottom: 16 }}>
                    <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                    <XAxis
                      type="number"
                      dataKey="x"
                      name="CPL"
                      unit="$"
                      stroke="var(--muted-foreground)"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      type="number"
                      dataKey="y"
                      name="ROAS"
                      unit="x"
                      stroke="var(--muted-foreground)"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <ZAxis dataKey="z" range={[80, 600]} />
                    <Tooltip
                      cursor={{ strokeDasharray: "3 3" }}
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const p: any = payload[0].payload;
                        return (
                          <div className="rounded-lg border border-border bg-popover px-2.5 py-2 text-[11.5px] shadow-elevated">
                            <div className="font-semibold text-foreground">{p.name}</div>
                            <div className="mt-1 text-muted-foreground">
                              CPL ${p.x} · ROAS {p.y.toFixed(1)}x · {p.z} leads
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Scatter
                      data={bubbleData}
                      fill="var(--ai)"
                      shape={(props: any) => {
                        const fill =
                          props.payload.bench === "above"
                            ? "var(--success)"
                            : props.payload.bench === "below" || props.payload.bench === "way-below"
                              ? "var(--warning)"
                              : "var(--ai)";
                        return (
                          <circle
                            cx={props.cx}
                            cy={props.cy}
                            r={Math.sqrt(props.size) / 2}
                            fill={fill}
                            fillOpacity={0.45}
                            stroke={fill}
                            strokeWidth={1.5}
                          />
                        );
                      }}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </PanelCard>
      </Panel>

      {/* AI summary */}
      <AISummary />
    </div>
  );
}

function KpiCard({
  label,
  value,
  note,
  tone,
  ai,
}: {
  label: string;
  value: string;
  note: string;
  tone?: "success" | "warning";
  ai?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 shadow-soft ${
        ai ? "border-ai/25 bg-card relative overflow-hidden" : "border-border bg-card"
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
        <div
          className={`text-[10.5px] font-semibold uppercase tracking-[0.16em] ${ai ? "text-ai" : "text-muted-foreground"}`}
        >
          {label}
        </div>
        <div className="mt-2 font-mono text-[24px] font-semibold leading-none tracking-tight text-foreground">
          {value}
        </div>
        <div
          className={`mt-1.5 text-[11.5px] ${
            tone === "success" ? "text-success font-medium" : "text-muted-foreground"
          }`}
        >
          {note}
        </div>
      </div>
    </div>
  );
}

function SourceDrilldown({ s }: { s: ReturnType<typeof deriveRow> }) {
  return (
    <div className="grid gap-4 px-5 py-4 md:grid-cols-[1.1fr_1fr_1fr]">
      <div>
        <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Funnel
        </div>
        <ul className="mt-2 space-y-1.5 text-[12px]">
          {[
            { label: "Leads", v: s.leads, base: s.leads },
            { label: "Engaged", v: Math.round(s.leads * 0.7), base: s.leads },
            { label: "Appts set", v: s.appts, base: s.leads },
            { label: "Showed", v: s.showed, base: s.leads },
            { label: "Sold", v: s.sold, base: s.leads },
          ].map((stage) => {
            const pct = stage.base ? (stage.v / stage.base) * 100 : 0;
            return (
              <li key={stage.label}>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">{stage.label}</span>
                  <span className="font-mono tabular-nums text-foreground">{stage.v}</span>
                </div>
                <div className="mt-0.5 h-1 overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-ai/60" style={{ width: `${pct}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <div>
        <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Unit economics
        </div>
        <dl className="mt-2 grid grid-cols-2 gap-y-2 text-[12px]">
          <dt className="text-muted-foreground">CPL</dt>
          <dd className="text-right font-mono text-foreground">{s.cpl ? `$${s.cpl}` : "—"}</dd>
          <dt className="text-muted-foreground">Cost per deal</dt>
          <dd className="text-right font-mono text-foreground">{s.cpd ? `$${s.cpd}` : "—"}</dd>
          <dt className="text-muted-foreground">Avg gross / unit</dt>
          <dd className="text-right font-mono text-foreground">${s.gross.toLocaleString()}</dd>
          <dt className="text-muted-foreground">Net contribution</dt>
          <dd className="text-right font-mono font-semibold text-foreground">
            ${(s.revenue - s.cost).toLocaleString()}
          </dd>
        </dl>
      </div>
      <div className="rounded-xl border border-ai/20 bg-ai/5 p-3.5">
        <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ai">
          <Sparkles className="h-3 w-3" /> Drivee take
        </div>
        <p className="mt-1.5 text-[12px] leading-snug text-foreground/90">
          {s.bench === "above"
            ? `${s.name} is your strongest source by ROAS. Consider shifting 10–15% of underperforming budget here.`
            : s.bench === "below" || s.bench === "way-below"
              ? `${s.name} CPL trending up with declining quality. Pause weakest ad sets or reduce daily budget by 30%.`
              : `${s.name} is performing on par. No action needed this week.`}
        </p>
        <button className="mt-2 inline-flex items-center gap-0.5 text-[11.5px] font-medium text-foreground transition-colors hover:text-ai">
          Open in workflows <ArrowRight className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

function AISummary() {
  const items = [
    {
      tone: "success" as const,
      title: "Working",
      lead: "AutoTrader & Website chat",
      detail:
        "Both above industry ROAS (2.4x and 4.1x). Website chat is your most efficient acquisition channel at $12 CPL.",
      action: "Increase budget +15%",
    },
    {
      tone: "warning" as const,
      title: "Wasting money",
      lead: "Cars.com",
      detail:
        "CPL up 44% WoW with quality score dropping from 7.2 to 5.4. Cost per deal climbed to $467 — 1.7× store average.",
      action: "Cut 30% or pause",
    },
    {
      tone: "ai" as const,
      title: "Adjust",
      lead: "Facebook trim mix",
      detail:
        "Generic creative is dragging Facebook to 1.6x. Reallocate to RAV4 Hybrid + F-150 Reels variants where intent is highest.",
      action: "Update creative",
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
              Where to put your next ad dollar
            </h3>
          </div>
          <span className="text-[11px] text-muted-foreground">Estimated upside · ~$6.2K/mo</span>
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
