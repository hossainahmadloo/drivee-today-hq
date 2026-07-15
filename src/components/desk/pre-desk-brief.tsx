import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ChevronDown,
  Sparkles,
  User,
  Car,
  Repeat,
  Heart,
  Target,
  AlertTriangle,
  Shield,
  Printer,
  Share2,
  Clock,
} from "lucide-react";
import { deals, fmtUSD, type Deal } from "@/lib/desk-data";
import { Avatar, ConfidenceBar, StatusPill, KeyValue } from "./ui";
import { Panel, PanelCard } from "@/components/ui/panel";
import { cn } from "@/lib/utils";

export function PreDeskBrief() {
  const [dealId, setDealId] = useState(deals[0].id);
  const deal = deals.find((d) => d.id === dealId)!;
  const b = deal.brief;

  return (
    <div className="flex h-full min-h-0 overflow-hidden bg-background">
      {/* Deal switcher rail */}
      <aside className="hidden w-[240px] shrink-0 flex-col border-r border-panel-border bg-panel md:flex">
        <div className="border-b border-border px-4 py-3">
          <div className="text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            Active deals
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {deals.map((d) => (
            <button
              key={d.id}
              onClick={() => setDealId(d.id)}
              className={cn(
                "mb-1 flex w-full items-center gap-2 rounded-lg border px-2 py-1.5 text-left text-[12px] transition-all",
                d.id === dealId
                  ? "border-ai/40 bg-card shadow-sm"
                  : "border-border bg-card text-muted-foreground hover:shadow-sm",
              )}
            >
              <Avatar initials={d.customer.initials} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-foreground">{d.customer.name}</div>
                <div className="truncate text-[10.5px] text-muted-foreground">{d.vehicleShort}</div>
              </div>
            </button>
          ))}
        </div>
      </aside>

      {/* Brief */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Header */}
        <div className="border-b border-border bg-background">
          <div className="mx-auto max-w-[980px] px-8 pb-5 pt-6">
            <div className="flex items-start gap-4">
              <Avatar initials={deal.customer.initials} tone="ai" size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-[22px] font-semibold tracking-tight">{deal.customer.name}</h1>
                  <StatusPill tone="ai">
                    <Sparkles className="h-2.5 w-2.5" /> AI brief · 30s read
                  </StatusPill>
                  {b.customer.sentiment === "warm" && <StatusPill tone="success">Warm</StatusPill>}
                </div>
                <div className="mt-1 text-[13.5px] text-muted-foreground">
                  {deal.vehicle} · Created {deal.createdAt} ·{" "}
                  <span className="font-medium text-foreground">{deal.salesperson.name}</span>
                </div>
              </div>
              <div className="hidden shrink-0 items-center gap-1.5 md:flex">
                <button className="flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-[11.5px] font-semibold hover:bg-muted">
                  <Printer className="h-3.5 w-3.5" /> Print
                </button>
                <button className="flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-[11.5px] font-semibold hover:bg-muted">
                  <Share2 className="h-3.5 w-3.5" /> Share
                </button>
                <Link
                  to="/desk/scenario"
                  className="flex h-8 items-center gap-1.5 rounded-md bg-foreground px-3 text-[11.5px] font-semibold text-background hover:opacity-90"
                >
                  Open Scenario
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Headline strip */}
            <div className="ai-surface brief-shimmer mt-5 rounded-xl p-4">
              <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-wider text-ai">
                <Sparkles className="h-3 w-3" /> Headline · AI opening recommendation
              </div>
              <p className="mt-1.5 text-[15.5px] font-semibold leading-snug text-foreground">
                {b.openingStructure.headline}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-[12.5px] sm:grid-cols-4">
                <KeyValue
                  label="Close prob"
                  value={`${Math.round(b.confidence.closeProbability * 100)}%`}
                  tone="ai"
                />
                <KeyValue label="Credit tier" value={b.customer.creditTier} />
                <KeyValue label="Vehicle MSRP" value={fmtUSD(b.vehicle.msrp)} />
                {b.trade && (
                  <KeyValue label="Trade equity" value={fmtUSD(b.trade.netEquity)} tone="success" />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-background">
          <div className="mx-auto max-w-[980px] grid grid-cols-1 gap-3 px-8 py-6 md:grid-cols-2">
            {/* Customer */}
            <BriefCard icon={<User className="h-3.5 w-3.5" />} title="Customer snapshot">
              <p className="text-[13px] leading-relaxed text-foreground">{b.customer.summary}</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <KeyValue label="Credit tier" value={b.customer.creditTier} />
                <KeyValue label="Est income" value={b.customer.estIncome} mono={false} />
                <KeyValue label="Household" value={b.customer.household} mono={false} />
                <KeyValue label="Past visits" value={b.customer.pastVisits} />
              </div>
            </BriefCard>

            {/* Vehicle */}
            <BriefCard icon={<Car className="h-3.5 w-3.5" />} title="Vehicle of interest">
              <p className="text-[13px] font-medium text-foreground">{b.vehicle.interest}</p>
              <div className="mt-3 grid grid-cols-3 gap-3">
                <KeyValue label="MSRP" value={fmtUSD(b.vehicle.msrp)} />
                <KeyValue label="Days on lot" value={b.vehicle.daysOnLot} />
                <KeyValue label="Floor traffic" value={b.vehicle.floorTraffic} mono={false} />
              </div>
              <p className="mt-3 rounded-md bg-muted/60 px-2.5 py-2 text-[12px] text-muted-foreground">
                {b.vehicle.notes}
              </p>
            </BriefCard>

            {/* Trade */}
            <BriefCard icon={<Repeat className="h-3.5 w-3.5" />} title="Trade-in snapshot">
              {b.trade ? (
                <>
                  <p className="text-[13px] font-medium text-foreground">{b.trade.vehicle}</p>
                  <div className="mt-3 grid grid-cols-3 gap-3">
                    <KeyValue label="Est value" value={fmtUSD(b.trade.estValue)} />
                    <KeyValue label="Payoff" value={fmtUSD(b.trade.payoff)} />
                    <KeyValue
                      label="Net equity"
                      value={fmtUSD(b.trade.netEquity)}
                      tone={b.trade.netEquity >= 0 ? "success" : "destructive"}
                    />
                  </div>
                  <p className="mt-3 rounded-md bg-muted/60 px-2.5 py-2 text-[12px] text-muted-foreground">
                    {b.trade.notes}
                  </p>
                </>
              ) : (
                <p className="text-[12.5px] text-muted-foreground">No trade-in.</p>
              )}
            </BriefCard>

            {/* Preferences */}
            <BriefCard icon={<Heart className="h-3.5 w-3.5" />} title="Stated preferences">
              <ul className="space-y-1.5">
                {b.preferences.map((p, i) => (
                  <li key={i} className="flex gap-2 text-[12.5px] text-foreground">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-foreground/60" />
                    {p}
                  </li>
                ))}
              </ul>
            </BriefCard>

            {/* Opening structure (full width) */}
            <BriefCard
              className="md:col-span-2"
              icon={<Target className="h-3.5 w-3.5" />}
              title="AI-recommended opening structure"
              tag="AI"
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto_1fr]">
                <ul className="space-y-2">
                  {b.openingStructure.bullets.map((bl, i) => (
                    <li key={i} className="flex gap-2 text-[13px] text-foreground">
                      <span className="num mt-0.5 h-4 w-4 shrink-0 rounded-full bg-foreground text-center text-[10px] font-bold leading-4 text-background">
                        {i + 1}
                      </span>
                      {bl}
                    </li>
                  ))}
                </ul>
                <div className="hidden w-px bg-border md:block" />
                <div>
                  <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-ai">
                    <Sparkles className="h-3 w-3" /> Why
                  </div>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/85">
                    {b.openingStructure.why}
                  </p>
                </div>
              </div>
            </BriefCard>

            {/* Objections (full width) */}
            <BriefCard
              className="md:col-span-2"
              icon={<AlertTriangle className="h-3.5 w-3.5" />}
              title="Top likely objections"
              flush
            >
              <div className="space-y-2">
                {b.objections.map((o, i) => (
                  <ObjectionRow
                    key={i}
                    objection={o.objection}
                    response={o.response}
                    likelihood={o.likelihood}
                  />
                ))}
              </div>
            </BriefCard>

            {/* Confidence */}
            <BriefCard icon={<Shield className="h-3.5 w-3.5" />} title="Confidence indicators">
              <div className="mb-3 flex items-center gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Close probability
                </span>
                <ConfidenceBar value={b.confidence.closeProbability} />
              </div>
              <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-success">
                Intent signals
              </div>
              <ul className="space-y-1">
                {b.confidence.intentSignals.map((s, i) => (
                  <li key={i} className="flex gap-1.5 text-[12.5px] text-foreground">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-success" />
                    {s}
                  </li>
                ))}
              </ul>
            </BriefCard>

            {/* Risk flags */}
            <BriefCard icon={<AlertTriangle className="h-3.5 w-3.5" />} title="Risk flags">
              {b.confidence.riskFlags.length === 0 ? (
                <p className="text-[12.5px] text-muted-foreground">No flags raised.</p>
              ) : (
                <ul className="space-y-1">
                  {b.confidence.riskFlags.map((s, i) => (
                    <li key={i} className="flex gap-1.5 text-[12.5px] text-foreground">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-destructive" />
                      {s}
                    </li>
                  ))}
                </ul>
              )}
            </BriefCard>

            {/* Footer meta */}
            <div className="md:col-span-2 mt-1 flex items-center justify-between rounded-lg border border-border bg-card px-4 py-2.5 text-[11px] text-muted-foreground shadow-soft">
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 text-ai" />
                Brief generated by Drivee AI · {deal.createdAt} · model v3.1
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-3 w-3" />
                Refreshes when scenario updates
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BriefCard({
  icon,
  title,
  tag,
  flush,
  children,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  tag?: string;
  /** Render children directly on the panel (for content that is already PanelCards). */
  flush?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Panel
      title={title}
      icon={<span className="flex items-center text-muted-foreground">{icon}</span>}
      action={tag ? <StatusPill tone="ai">{tag}</StatusPill> : undefined}
      className={className}
    >
      {flush ? children : <PanelCard>{children}</PanelCard>}
    </Panel>
  );
}

function ObjectionRow({
  objection,
  response,
  likelihood,
}: {
  objection: string;
  response: string;
  likelihood: "high" | "medium" | "low";
}) {
  const [open, setOpen] = useState(false);
  const tone =
    likelihood === "high" ? "destructive" : likelihood === "medium" ? "warning" : "neutral";
  return (
    <PanelCard className="overflow-hidden p-0">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted/40"
      >
        <StatusPill tone={tone}>{likelihood}</StatusPill>
        <span className="flex-1 text-[13px] font-medium text-foreground">{objection}</span>
        <ChevronDown
          className={cn("h-4 w-4 text-muted-foreground transition-transform", open && "rotate-180")}
        />
      </button>
      {open && (
        <div className="border-t border-border bg-muted/30 px-3 py-2.5 text-[12.5px] leading-relaxed text-foreground">
          <StatusPill tone="ai" className="mr-1.5">
            <Sparkles className="h-2.5 w-2.5" /> Suggested response
          </StatusPill>
          {response}
        </div>
      )}
    </PanelCard>
  );
}
