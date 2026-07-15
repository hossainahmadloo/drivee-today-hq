import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Search,
  Filter,
  Sparkles,
  Clock,
  TrendingUp,
  TrendingDown,
  Bookmark,
  Bell,
  CheckCircle2,
  CornerUpLeft,
  ChevronRight,
  Flame,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import {
  deals,
  todayKpis,
  whatMattersNow,
  fmtUSD,
  statusText,
  statusTone,
  urgencyTone,
  currentScenario,
  type Deal,
} from "@/lib/desk-data";
import { Avatar, ConfidenceBar, StatusPill } from "./ui";
import { Panel, PanelCard } from "@/components/ui/panel";
import { cn } from "@/lib/utils";

const savedViews = [
  { label: "All active", count: deals.length, active: true },
  { label: "My deals", count: 4 },
  { label: "Awaiting me", count: 3 },
  { label: "Below floor", count: 1 },
  { label: "Aged > 1h", count: 2 },
  { label: "Agreed", count: 1 },
];

const filterGroups = [
  {
    title: "Status",
    items: [
      { label: "Pre-desk", value: 1 },
      { label: "Scenario pending", value: 1 },
      { label: "Needs review", value: 1 },
      { label: "Approved", value: 1 },
      { label: "Countered", value: 1 },
      { label: "Agreed", value: 1 },
    ],
  },
  {
    title: "Salesperson",
    items: [
      { label: "Marcus Webb", value: 2 },
      { label: "Sarah Allen", value: 1 },
      { label: "Jamal Reed", value: 1 },
      { label: "Priya Singh", value: 1 },
      { label: "Tony Russo", value: 1 },
    ],
  },
  {
    title: "Vehicle",
    items: [
      { label: "Toyota", value: 1 },
      { label: "Ford", value: 1 },
      { label: "Honda", value: 2 },
      { label: "Tesla", value: 1 },
      { label: "Chevy", value: 1 },
    ],
  },
];

export function DealInbox() {
  const [selectedId, setSelectedId] = useState(deals[0].id);
  const selected = useMemo(() => deals.find((d) => d.id === selectedId)!, [selectedId]);

  // Sort by urgency (now > soon > watch), then time on desk desc
  const sorted = useMemo(() => {
    const order = { now: 0, soon: 1, watch: 2 };
    return [...deals].sort((a, b) => {
      const u = order[a.urgency] - order[b.urgency];
      if (u !== 0) return u;
      return b.timeOnDeskMin - a.timeOnDeskMin;
    });
  }, []);

  const wmn = whatMattersNow();

  return (
    <div className="flex h-full min-h-0">
      {/* LEFT — filters & saved views */}
      <aside className="hidden w-[228px] shrink-0 flex-col border-r border-panel-border bg-panel md:flex">
        <div className="px-4 pb-2 pt-4">
          <div className="text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            Saved views
          </div>
        </div>
        <div className="px-2">
          {savedViews.map((v) => (
            <button
              key={v.label}
              className={cn(
                "flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-[12.5px] transition-colors",
                v.active
                  ? "bg-card font-semibold text-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
              )}
            >
              <span className="flex items-center gap-2">
                <Bookmark className="h-3.5 w-3.5 opacity-70" />
                {v.label}
              </span>
              <span className="num text-[10.5px] text-muted-foreground">{v.count}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 flex-1 overflow-y-auto px-4 pb-4">
          {filterGroups.map((g) => (
            <div key={g.title} className="mt-4 first:mt-0">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  {g.title}
                </span>
                <Filter className="h-3 w-3 text-muted-foreground" />
              </div>
              <div className="flex flex-col gap-0.5">
                {g.items.map((it) => (
                  <label
                    key={it.label}
                    className="flex cursor-pointer items-center justify-between rounded px-1.5 py-1 text-[12px] text-muted-foreground hover:bg-card/60 hover:text-foreground"
                  >
                    <span className="flex items-center gap-2">
                      <input type="checkbox" className="h-3 w-3 rounded border-border" />
                      {it.label}
                    </span>
                    <span className="num text-[10.5px]">{it.value}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* MIDDLE — ROI bar + WMN + deal list */}
      <section className="flex min-w-0 flex-1 flex-col">
        {/* ROI top bar */}
        <div className="grid grid-cols-2 gap-px border-b border-border bg-border md:grid-cols-5">
          <KpiCell
            label="Desked today"
            value={todayKpis.deskedToday}
            delta={todayKpis.deskedDelta}
          />
          <KpiCell label="At desk now" value={todayKpis.atDeskNow} live />
          <KpiCell
            label="Closed today"
            value={todayKpis.closedToday}
            delta={todayKpis.closedDelta}
          />
          <KpiCell
            label="Avg gross"
            value={fmtUSD(todayKpis.avgGross)}
            delta={todayKpis.avgGrossDelta}
          />
          <KpiCell label="vs 30-day" value="+8.2%" tone="success" />
        </div>

        {/* What Matters Now */}
        <div className="border-b border-border bg-background px-5 py-4">
          <Panel
            title="What matters now"
            icon={<Flame className="h-3.5 w-3.5 text-warning-foreground" />}
            action={
              <span className="inline-flex items-center gap-1 text-[10.5px] text-muted-foreground">
                <span className="ai-dot" /> updated 12s ago
              </span>
            }
          >
            <div className="px-1 text-[11px] text-muted-foreground">
              3 highest-priority deals, ranked by AI
            </div>
            <div className="grid grid-cols-1 gap-2 lg:grid-cols-3">
              {wmn.map(({ deal, reason }, i) => (
                <button
                  key={deal.id}
                  onClick={() => setSelectedId(deal.id)}
                  className={cn(
                    "ai-surface group relative rounded-xl p-3 text-left transition-colors hover-lift",
                    selectedId === deal.id && "ring-1 ring-ai/40",
                  )}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-foreground text-[10px] font-bold text-background">
                      {i + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-[13px] font-semibold text-foreground">
                          {deal.customer.name}
                        </span>
                        <span className="truncate text-[11.5px] text-muted-foreground">
                          · {deal.vehicleShort}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-foreground/80">
                        {reason}
                      </p>
                      <div className="mt-2 flex items-center gap-2 text-[10.5px] text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span className="num">{deal.timeOnDesk} on desk</span>
                        <ChevronRight className="ml-auto h-3.5 w-3.5 opacity-50 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </Panel>
        </div>

        {/* Search */}
        <div className="flex items-center gap-3 border-b border-border bg-background px-5 py-2.5">
          <div className="flex flex-1 items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1.5 shadow-sm">
            <Search className="h-3.5 w-3.5 text-muted-foreground" />
            <input
              placeholder="Search by customer, vehicle, stock #…"
              className="flex-1 bg-transparent text-[12.5px] outline-none placeholder:text-muted-foreground"
            />
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              ⌘K
            </kbd>
          </div>
        </div>

        {/* Deal list */}
        <div className="flex-1 overflow-y-auto bg-background px-5 py-4">
          <Panel
            title="Deals"
            count={sorted.length}
            action={
              <span className="flex items-center gap-1 text-[11.5px] text-muted-foreground">
                <Sparkles className="h-3 w-3 text-ai" />
                Sorted by AI urgency
              </span>
            }
          >
            <PanelCard className="overflow-hidden p-0">
              <div className="grid grid-cols-[1fr_auto] items-center gap-2 border-b border-border bg-muted/40 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                <span>Customer · Vehicle · Salesperson · Status</span>
                <span className="num">Payment · Confidence</span>
              </div>
              <div className="divide-y divide-border/60">
                {sorted.map((d) => (
                  <DealRow
                    key={d.id}
                    deal={d}
                    selected={d.id === selectedId}
                    onSelect={() => setSelectedId(d.id)}
                  />
                ))}
              </div>
            </PanelCard>
          </Panel>
        </div>
      </section>

      {/* RIGHT — preview */}
      <aside className="hidden w-[360px] shrink-0 flex-col border-l border-panel-border bg-panel lg:flex">
        <DealPreview deal={selected} />
      </aside>
    </div>
  );
}

function KpiCell({
  label,
  value,
  delta,
  tone,
  live,
}: {
  label: string;
  value: string | number;
  delta?: number;
  tone?: "success" | "destructive";
  live?: boolean;
}) {
  const deltaTone = delta == null ? "" : delta >= 0 ? "text-success" : "text-destructive";
  return (
    <div className="flex flex-col gap-1 bg-background px-5 py-3">
      <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
        {live && <span className="ai-dot" />}
      </div>
      <div className="flex items-baseline gap-2">
        <span
          className={cn(
            "num text-[20px] font-semibold tracking-tight text-foreground",
            tone === "success" && "text-success",
            tone === "destructive" && "text-destructive",
          )}
        >
          {value}
        </span>
        {delta != null && (
          <span className={cn("flex items-center gap-0.5 text-[11px] font-semibold", deltaTone)}>
            {delta >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {Math.abs(delta * 100).toFixed(1)}%
          </span>
        )}
      </div>
    </div>
  );
}

function DealRow({
  deal,
  selected,
  onSelect,
}: {
  deal: Deal;
  selected: boolean;
  onSelect: () => void;
}) {
  const sc = currentScenario(deal);
  return (
    <button
      onClick={onSelect}
      className={cn(
        "group grid w-full grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/40",
        selected && "bg-muted/60",
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <Avatar initials={deal.customer.initials} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-[13.5px] font-semibold text-foreground">
              {deal.customer.name}
            </span>
            <StatusPill tone={statusTone(deal.status)}>{statusText(deal.status)}</StatusPill>
            {deal.urgency === "now" && (
              <StatusPill tone={urgencyTone(deal.urgency)}>Now</StatusPill>
            )}
          </div>
          <div className="mt-0.5 flex items-center gap-2 truncate text-[11.5px] text-muted-foreground">
            <span className="truncate">{deal.vehicleShort}</span>
            <span className="opacity-50">·</span>
            <span className="truncate">SP {deal.salesperson.name}</span>
            <span className="opacity-50">·</span>
            <Clock className="h-3 w-3" />
            <span className="num">{deal.timeOnDesk}</span>
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-[11.5px] text-foreground/80">
            <Sparkles className="h-3 w-3 shrink-0 text-ai" />
            <span className="line-clamp-1">{deal.aiOneLiner}</span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-4">
        <div className="text-right">
          <div className="num text-[14px] font-semibold text-foreground">
            {fmtUSD(sc.monthlyPayment)}
            <span className="text-[10.5px] font-medium text-muted-foreground">/mo</span>
          </div>
          <div className="num text-[10.5px] text-muted-foreground">
            {sc.termMonths}mo · {sc.apr.toFixed(1)}%
          </div>
        </div>
        <ConfidenceBar value={deal.aiConfidence} />
        <div className="hidden items-center gap-1 lg:flex">
          <RowAction icon={<ArrowUpRight className="h-3.5 w-3.5" />} label="Open" />
          <RowAction
            icon={<CheckCircle2 className="h-3.5 w-3.5" />}
            label="Approve"
            tone="success"
          />
          <RowAction
            icon={<CornerUpLeft className="h-3.5 w-3.5" />}
            label="Send back"
            tone="warning"
          />
        </div>
      </div>
    </button>
  );
}

function RowAction({
  icon,
  label,
  tone = "neutral",
}: {
  icon: React.ReactNode;
  label: string;
  tone?: "neutral" | "success" | "warning";
}) {
  const tones = {
    neutral: "text-foreground hover:bg-muted",
    success: "text-success hover:bg-success/15",
    warning: "text-warning-foreground hover:bg-warning/15",
  };
  return (
    <button
      onClick={(e) => e.stopPropagation()}
      className={cn(
        "flex items-center gap-1 rounded-md border border-border px-1.5 py-1 text-[10.5px] font-semibold transition-colors",
        tones[tone],
      )}
    >
      {icon}
      {label}
    </button>
  );
}

function DealPreview({ deal }: { deal: Deal }) {
  const sc = currentScenario(deal);
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <Avatar initials={deal.customer.initials} tone="ai" size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate text-[14px] font-semibold">{deal.customer.name}</span>
              <StatusPill tone={statusTone(deal.status)}>{statusText(deal.status)}</StatusPill>
            </div>
            <div className="truncate text-[11.5px] text-muted-foreground">{deal.vehicle}</div>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
          <PreviewKv label="Salesperson" value={deal.salesperson.name} />
          <PreviewKv label="Stock" value={deal.stock} mono />
          <PreviewKv label="Time on desk" value={deal.timeOnDesk} mono />
          <PreviewKv label="Created" value={deal.createdAt} mono />
        </div>
      </div>

      <div className="px-4 py-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            Current scenario
          </span>
          <span className="text-[10.5px] text-muted-foreground">{sc.label}</span>
        </div>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border">
          <FourSquareCell label="Trade" value={fmtUSD(sc.tradeAllowance)} />
          <FourSquareCell label="Price" value={fmtUSD(sc.vehiclePrice)} />
          <FourSquareCell label="Cash down" value={fmtUSD(sc.cashDown)} />
          <FourSquareCell label="Payment" value={`${fmtUSD(sc.monthlyPayment)}/mo`} hero />
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-2 text-[10.5px] text-muted-foreground">
          <span>
            <span className="block text-foreground/60">Term</span>
            <span className="num font-semibold text-foreground">{sc.termMonths}mo</span>
          </span>
          <span>
            <span className="block text-foreground/60">APR</span>
            <span className="num font-semibold text-foreground">{sc.apr.toFixed(1)}%</span>
          </span>
          <span>
            <span className="block text-foreground/60">Est gross</span>
            <span className="num font-semibold text-success">{fmtUSD(sc.estGross)}</span>
          </span>
        </div>
      </div>

      <div className="px-4 py-3">
        <div className="mb-2 flex items-center gap-2">
          <Sparkles className="h-3 w-3 text-ai" />
          <span className="text-2xs font-semibold uppercase tracking-[0.08em] text-ai">
            AI recommendation
          </span>
          <ConfidenceBar value={deal.aiConfidence} />
        </div>
        <PanelCard padding="sm">
          <p className="text-[12.5px] leading-relaxed text-foreground">{deal.aiOneLiner}</p>
        </PanelCard>
      </div>

      <div className="flex flex-col gap-1.5 px-4 py-3">
        <Link
          to="/desk/scenario"
          className="flex items-center justify-center gap-1.5 rounded-md bg-foreground px-3 py-2 text-[12.5px] font-semibold text-background transition-opacity hover:opacity-90"
        >
          Open in Scenario Builder
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
        <div className="grid grid-cols-3 gap-1.5">
          <Link
            to="/desk/brief"
            className="flex items-center justify-center gap-1 rounded-md border border-border bg-card px-2 py-1.5 text-[11.5px] font-semibold transition-colors hover:bg-muted"
          >
            Brief
          </Link>
          <Link
            to="/desk/lender"
            className="flex items-center justify-center gap-1 rounded-md border border-border bg-card px-2 py-1.5 text-[11.5px] font-semibold transition-colors hover:bg-muted"
          >
            Lender
          </Link>
          <Link
            to="/desk/output"
            className="flex items-center justify-center gap-1 rounded-md border border-border bg-card px-2 py-1.5 text-[11.5px] font-semibold transition-colors hover:bg-muted"
          >
            Output
          </Link>
        </div>
        <button className="mt-1 flex items-center justify-center gap-1 rounded-md border border-border bg-card px-2 py-1.5 text-[11.5px] font-semibold text-warning-foreground transition-colors hover:bg-warning/15">
          <Bell className="h-3 w-3" /> Send back to salesperson
        </button>
      </div>

      <div className="mt-auto px-4 py-3">
        <div className="mb-2 text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Audit log
        </div>
        <PanelCard padding="sm">
          <ul className="space-y-1.5">
            {deal.audit
              .slice(-4)
              .reverse()
              .map((a) => (
                <li key={a.id} className="flex items-start gap-2 text-[11.5px]">
                  <span className="num mt-0.5 w-12 shrink-0 text-muted-foreground">{a.at}</span>
                  <span className="flex-1 text-foreground/80">
                    <span className="font-semibold text-foreground">{a.actor}</span> · {a.action}
                  </span>
                </li>
              ))}
          </ul>
        </PanelCard>
      </div>
    </div>
  );
}

function PreviewKv({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex flex-col">
      <span className="text-[9.5px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <span className={cn("text-[12px] font-medium text-foreground", mono && "num")}>{value}</span>
    </div>
  );
}

function FourSquareCell({ label, value, hero }: { label: string; value: string; hero?: boolean }) {
  return (
    <div className={cn("flex flex-col gap-0.5 bg-card p-2.5", hero && "bg-ai-soft")}>
      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <span
        className={cn(
          "num text-[14px] font-semibold tracking-tight",
          hero ? "text-ai" : "text-foreground",
        )}
      >
        {value}
      </span>
    </div>
  );
}
