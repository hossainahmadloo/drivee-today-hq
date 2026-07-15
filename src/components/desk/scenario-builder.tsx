import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Lock,
  Unlock,
  Sparkles,
  TrendingUp,
  Send,
  FileOutput,
  Save,
  ArrowRight,
  Shield,
  ChevronDown,
  RotateCcw,
  Landmark,
  ArrowUpRight,
} from "lucide-react";
import { deals, fmtUSD, currentScenario, type Deal, type Scenario } from "@/lib/desk-data";
import { Avatar, ConfidenceBar, StatusPill, WhyBadge } from "./ui";
import { Panel, PanelCard } from "@/components/ui/panel";
import { cn } from "@/lib/utils";

type Cell = "trade" | "price" | "down" | "payment";

export function ScenarioBuilder() {
  const [dealId, setDealId] = useState(deals[0].id);
  const deal = deals.find((d) => d.id === dealId)!;
  const baseScenario = currentScenario(deal);

  const [scenario, setScenario] = useState<Scenario>(baseScenario);
  const [locked, setLocked] = useState<Record<Cell, boolean>>({
    trade: false,
    price: false,
    down: false,
    payment: true,
  });

  // Switching deal resets scenario to that deal's current
  function pickDeal(id: string) {
    setDealId(id);
    const d = deals.find((x) => x.id === id)!;
    setScenario(currentScenario(d));
  }

  function reset() {
    setScenario(baseScenario);
  }

  function update(field: keyof Scenario, value: number) {
    setScenario((s) => {
      const next = { ...s, [field]: value } as Scenario;
      // Recalculate dependent cells (very simplified for demo)
      const principal =
        next.vehiclePrice - next.cashDown - Math.max(next.tradeAllowance - next.payoff, 0);
      const r = next.apr / 100 / 12;
      if (!locked.payment) {
        next.monthlyPayment = Math.round((principal * r) / (1 - Math.pow(1 + r, -next.termMonths)));
      } else if (field !== "monthlyPayment") {
        // payment locked — back-solve trade/price modestly
        // simple heuristic: leave as-is
      }
      next.totalDown = next.cashDown + Math.max(next.tradeAllowance - next.payoff, 0);
      next.netEquity = next.tradeAllowance - next.payoff;
      // Estimated gross drift with discount
      next.estGross = Math.max(
        0,
        baseScenario.estGross +
          (baseScenario.vehiclePrice - next.vehiclePrice) * -1 +
          (baseScenario.tradeAllowance - next.tradeAllowance) * -1,
      );
      return next;
    });
  }

  const drift = useMemo(() => {
    return {
      payment: scenario.monthlyPayment - baseScenario.monthlyPayment,
      gross: scenario.estGross - baseScenario.estGross,
      down: scenario.totalDown - baseScenario.totalDown,
    };
  }, [scenario, baseScenario]);

  return (
    <div className="flex h-full min-h-0 overflow-hidden">
      {/* Deal switcher */}
      <aside className="hidden w-[220px] shrink-0 flex-col border-r border-panel-border bg-panel md:flex">
        <div className="border-b border-border px-3 py-2.5">
          <div className="text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            Working
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-1.5">
          {deals.map((d) => (
            <button
              key={d.id}
              onClick={() => pickDeal(d.id)}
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
              {d.urgency === "now" && <span className="h-1.5 w-1.5 rounded-full bg-destructive" />}
            </button>
          ))}
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Deal header */}
        <DealHeader deal={deal} onReset={reset} dirty={Math.abs(drift.payment) > 0} />

        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* LEFT — four-square */}
          <section className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-background p-6">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Live Four-Square
                </div>
                <h2 className="text-[16px] font-semibold tracking-tight">{scenario.label}</h2>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                <span className="ai-dot" /> Sync · Salesperson sees changes instantly
              </div>
            </div>

            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border shadow-card">
              <FourSquareInput
                label="Trade allowance"
                value={scenario.tradeAllowance}
                onChange={(v) => update("tradeAllowance", v)}
                locked={locked.trade}
                onToggleLock={() => setLocked((l) => ({ ...l, trade: !l.trade }))}
                aside={
                  <>
                    <span>Payoff {fmtUSD(scenario.payoff)}</span>
                    <span>
                      Net{" "}
                      <span
                        className={scenario.netEquity >= 0 ? "text-success" : "text-destructive"}
                      >
                        {fmtUSD(scenario.netEquity)}
                      </span>
                    </span>
                  </>
                }
              />
              <FourSquareInput
                label="Vehicle price"
                value={scenario.vehiclePrice}
                onChange={(v) => update("vehiclePrice", v)}
                locked={locked.price}
                onToggleLock={() => setLocked((l) => ({ ...l, price: !l.price }))}
                aside={
                  <>
                    <span>MSRP {fmtUSD(scenario.msrp)}</span>
                    <span>Disc {fmtUSD(scenario.msrp - scenario.vehiclePrice)}</span>
                  </>
                }
              />
              <FourSquareInput
                label="Cash down"
                value={scenario.cashDown}
                onChange={(v) => update("cashDown", v)}
                locked={locked.down}
                onToggleLock={() => setLocked((l) => ({ ...l, down: !l.down }))}
                aside={<span>Total down {fmtUSD(scenario.totalDown)}</span>}
              />
              <FourSquareInput
                hero
                label="Monthly payment"
                value={scenario.monthlyPayment}
                suffix="/mo"
                onChange={(v) => update("monthlyPayment", v)}
                locked={locked.payment}
                onToggleLock={() => setLocked((l) => ({ ...l, payment: !l.payment }))}
                aside={
                  <>
                    <span>
                      {scenario.termMonths}mo · {scenario.apr.toFixed(1)}%
                    </span>
                    {drift.payment !== 0 && (
                      <span
                        className={cn(
                          "num font-semibold",
                          drift.payment > 0 ? "text-destructive" : "text-success",
                        )}
                      >
                        {drift.payment > 0 ? "+" : ""}
                        {fmtUSD(drift.payment)} vs base
                      </span>
                    )}
                  </>
                }
              />
            </div>

            {/* Term / APR / Drive-off bar */}
            <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
              <SliderRow
                label="Term"
                value={scenario.termMonths}
                min={36}
                max={84}
                step={12}
                suffix="mo"
                onChange={(v) => update("termMonths", v)}
              />
              <SliderRow
                label="APR"
                value={scenario.apr}
                min={3}
                max={14}
                step={0.1}
                suffix="%"
                onChange={(v) => update("apr", v)}
              />
              <PillStat label="Total drive-off" value={fmtUSD(scenario.totalDriveOff)} />
              <PillStat
                label="Est gross"
                value={fmtUSD(scenario.estGross)}
                tone={scenario.estGross >= baseScenario.estGross ? "success" : "warning"}
                hint={
                  drift.gross !== 0
                    ? `${drift.gross > 0 ? "+" : ""}${fmtUSD(drift.gross)}`
                    : undefined
                }
              />
            </div>

            {/* Scenario history */}
            <Panel
              className="mt-6"
              title="Scenario history"
              action={
                <span className="text-[11px] text-muted-foreground">
                  {deal.scenarios.length} versions
                </span>
              }
            >
              <PanelCard className="overflow-hidden p-0">
                <table className="w-full text-[12px]">
                  <thead>
                    <tr className="bg-muted/40 text-left text-[10px] uppercase tracking-wider text-muted-foreground">
                      <th className="px-3 py-2 font-semibold">Label</th>
                      <th className="px-3 py-2 font-semibold">Source</th>
                      <th className="px-3 py-2 text-right font-semibold">Payment</th>
                      <th className="px-3 py-2 text-right font-semibold">Term · APR</th>
                      <th className="px-3 py-2 text-right font-semibold">Gross</th>
                      <th className="px-3 py-2 text-right font-semibold">Close prob</th>
                      <th className="px-3 py-2 text-right font-semibold">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deal.scenarios.map((s) => (
                      <tr
                        key={s.id}
                        className={cn(
                          "border-t border-border",
                          s.id === scenario.id && "bg-ai-soft/40",
                        )}
                      >
                        <td className="px-3 py-2 font-semibold text-foreground">{s.label}</td>
                        <td className="px-3 py-2">
                          <StatusPill tone={s.source === "AI" ? "ai" : "neutral"}>
                            {s.source}
                          </StatusPill>
                        </td>
                        <td className="num px-3 py-2 text-right">{fmtUSD(s.monthlyPayment)}</td>
                        <td className="num px-3 py-2 text-right text-muted-foreground">
                          {s.termMonths}mo · {s.apr.toFixed(1)}%
                        </td>
                        <td className="num px-3 py-2 text-right text-success">
                          {fmtUSD(s.estGross)}
                        </td>
                        <td className="px-3 py-2 text-right">
                          <div className="flex justify-end">
                            <ConfidenceBar value={s.closeProbability} />
                          </div>
                        </td>
                        <td className="num px-3 py-2 text-right text-muted-foreground">
                          {s.createdAt}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </PanelCard>
            </Panel>
          </section>

          {/* RIGHT — AI Assist + embedded Lender */}
          <aside className="hidden w-[380px] shrink-0 flex-col overflow-y-auto border-l border-panel-border bg-panel lg:flex">
            <AiAssistPanel deal={deal} scenario={scenario} drift={drift} />
            <EmbeddedLenderPanel deal={deal} />
          </aside>
        </div>

        {/* Bottom action bar */}
        <div className="border-t border-border bg-background/95 px-6 py-3 backdrop-blur">
          <div className="flex items-center gap-2">
            <button className="flex h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-[12.5px] font-semibold hover:bg-muted">
              <Save className="h-3.5 w-3.5" /> Save scenario
            </button>
            <button className="flex h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-[12.5px] font-semibold hover:bg-muted">
              <Send className="h-3.5 w-3.5" /> Send to salesperson
            </button>
            <Link
              to="/desk/output"
              className="flex h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-[12.5px] font-semibold hover:bg-muted"
            >
              <FileOutput className="h-3.5 w-3.5" /> Generate output
            </Link>
            <div className="ml-auto flex items-center gap-2">
              <span className="text-[11px] text-muted-foreground">
                {Math.abs(drift.payment) > 0 ? "Unsaved changes" : "Synced"}
              </span>
              <button className="flex h-9 items-center gap-1.5 rounded-md bg-foreground px-4 text-[12.5px] font-semibold text-background hover:opacity-90">
                Submit for F&I handoff <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DealHeader({ deal, onReset, dirty }: { deal: Deal; onReset: () => void; dirty: boolean }) {
  return (
    <div className="flex items-center gap-3 border-b border-border bg-background px-6 py-3">
      <Avatar initials={deal.customer.initials} tone="ai" size="md" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h1 className="truncate text-[15px] font-semibold tracking-tight">
            {deal.customer.name}
          </h1>
          <StatusPill tone="warning">Manager review</StatusPill>
          {dirty && <StatusPill tone="ai">Editing</StatusPill>}
        </div>
        <div className="truncate text-[12px] text-muted-foreground">
          {deal.vehicle} · Stock {deal.stock} · SP {deal.salesperson.name}
        </div>
      </div>
      <div className="hidden items-center gap-1.5 md:flex">
        <Link
          to="/desk/brief"
          className="flex h-8 items-center gap-1 rounded-md border border-border bg-background px-2.5 text-[11.5px] font-semibold hover:bg-muted"
        >
          Brief <ArrowUpRight className="h-3 w-3" />
        </Link>
        <button
          onClick={onReset}
          className="flex h-8 items-center gap-1 rounded-md border border-border bg-background px-2.5 text-[11.5px] font-semibold hover:bg-muted"
        >
          <RotateCcw className="h-3 w-3" /> Revert
        </button>
      </div>
    </div>
  );
}

function FourSquareInput({
  label,
  value,
  onChange,
  locked,
  onToggleLock,
  aside,
  hero,
  suffix,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  locked: boolean;
  onToggleLock: () => void;
  aside?: React.ReactNode;
  hero?: boolean;
  suffix?: string;
}) {
  return (
    <div
      className={cn(
        "group relative flex min-h-[120px] flex-col gap-1 p-5",
        hero ? "ai-surface" : "bg-card",
      )}
    >
      <div className="flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
        <span className={cn(hero && "text-ai")}>{label}</span>
        <button
          onClick={onToggleLock}
          className={cn(
            "flex h-5 w-5 items-center justify-center rounded transition-colors",
            locked ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted",
          )}
          title={locked ? "Locked" : "Unlocked"}
        >
          {locked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
        </button>
      </div>
      <div className="flex items-baseline gap-1">
        <span
          className={cn(
            "num text-[10px] font-semibold text-muted-foreground",
            hero && "text-ai/80",
          )}
        >
          $
        </span>
        <input
          type="number"
          value={value}
          disabled={locked}
          onChange={(e) => onChange(Number(e.target.value || 0))}
          className={cn(
            "num w-full bg-transparent text-[26px] font-semibold tracking-tight outline-none",
            hero ? "text-ai" : "text-foreground",
            locked && "opacity-60",
          )}
        />
        {suffix && (
          <span className="text-[12px] font-semibold text-muted-foreground">{suffix}</span>
        )}
      </div>
      {aside && (
        <div className="mt-auto flex items-center justify-between gap-2 text-[10.5px] text-muted-foreground">
          {aside}
        </div>
      )}
    </div>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2.5 shadow-soft">
      <div className="flex items-center justify-between">
        <span className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <span className="num text-[13px] font-semibold text-foreground">
          {value}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1.5 w-full accent-foreground"
      />
    </div>
  );
}

function PillStat({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "success" | "warning";
}) {
  const toneClass = {
    default: "text-foreground",
    success: "text-success",
    warning: "text-warning-foreground",
  }[tone];
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2.5 shadow-soft">
      <div className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className={cn("num text-[15px] font-semibold tracking-tight", toneClass)}>{value}</div>
      {hint && <div className="num text-[10.5px] text-muted-foreground">{hint}</div>}
    </div>
  );
}

function AiAssistPanel({
  deal,
  scenario,
  drift,
}: {
  deal: Deal;
  scenario: Scenario;
  drift: { payment: number; gross: number; down: number };
}) {
  const closeProbability = Math.min(
    0.95,
    Math.max(0.2, scenario.closeProbability + (drift.payment < 0 ? 0.06 : 0)),
  );
  const suggestions: { title: string; body: string; why: string; action: string }[] = [
    {
      title: "Drop payment to $479/mo to hit her target",
      body: "Stretching to 75 months with the captive 6.9% lands at $479/mo and lifts close prob to 84%. Gross drops $220.",
      why: "She stated $490/mo verbally. Hitting under-target reads as a win and reduces objection on overnight think-it-over.",
      action: "Apply",
    },
    {
      title: "Hold price, raise trade to $19,500",
      body: "Increasing trade allowance by $500 has the same monthly impact as a $500 discount but feels like 'they paid more for my car'.",
      why: "Customer's emotional anchor is on the trade. Wholesale supports up to $19,800 — we have $300 of room.",
      action: "Try it",
    },
    {
      title: "Bundle 24-month maintenance ($420 cost)",
      body: "Adds tangible $1,200 perceived value at low real cost. Likely closes the cross-shop on Honda dealer.",
      why: "Customer asked about maintenance pricing — she's primed to value this bundle higher than its sticker.",
      action: "Add",
    },
  ];

  return (
    <div className="border-b border-border p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="ai-dot" />
        <h3 className="text-2xs font-semibold uppercase tracking-[0.08em] text-ai">
          Drivee AI · live assist
        </h3>
      </div>

      {/* Profitability + close prob */}
      <div className="grid grid-cols-2 gap-2">
        <PanelCard padding="sm">
          <div className="flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
            Est gross
            <TrendingUp className="h-3 w-3 text-success" />
          </div>
          <div className="num mt-1 text-[18px] font-semibold tracking-tight text-success">
            {fmtUSD(scenario.estGross)}
          </div>
          {drift.gross !== 0 && (
            <div
              className={cn(
                "num mt-0.5 text-[10.5px] font-semibold",
                drift.gross > 0 ? "text-success" : "text-destructive",
              )}
            >
              {drift.gross > 0 ? "+" : ""}
              {fmtUSD(drift.gross)} vs base
            </div>
          )}
        </PanelCard>
        <PanelCard padding="sm">
          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
            Close probability
          </div>
          <div className="num mt-1 text-[18px] font-semibold tracking-tight text-foreground">
            {Math.round(closeProbability * 100)}%
          </div>
          <div className="mt-1.5">
            <ConfidenceBar value={closeProbability} />
          </div>
        </PanelCard>
      </div>

      {/* Guardrails */}
      <PanelCard padding="sm" className="mt-3">
        <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-warning-foreground">
          <Shield className="h-3 w-3" /> Guardrails
        </div>
        <ul className="mt-1.5 space-y-1 text-[12px] text-foreground">
          <li className="flex items-center gap-2">
            <span className="h-1 w-1 rounded-full bg-warning" />
            Min gross floor: <span className="num font-semibold">$1,800</span>{" "}
            <span className="text-muted-foreground">· current {fmtUSD(scenario.estGross)} ✓</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="h-1 w-1 rounded-full bg-warning" />
            Max term: <span className="num font-semibold">75mo</span>{" "}
            <span className="text-muted-foreground">· current {scenario.termMonths}mo ✓</span>
          </li>
        </ul>
      </PanelCard>

      {/* Suggestions */}
      <div className="mt-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            Live suggestions
          </span>
          <span className="text-[10px] text-muted-foreground">3 ranked</span>
        </div>
        {suggestions.map((s, i) => (
          <SuggestionCard key={i} {...s} />
        ))}
      </div>
    </div>
  );
}

function SuggestionCard({
  title,
  body,
  why,
  action,
}: {
  title: string;
  body: string;
  why: string;
  action: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <PanelCard padding="sm">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-start gap-2 text-left"
      >
        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ai" />
        <div className="flex-1">
          <div className="text-[12.5px] font-semibold leading-snug text-foreground">{title}</div>
          {open && (
            <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">{body}</p>
          )}
        </div>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-muted-foreground transition-transform",
            open && "rotate-180",
          )}
        />
      </button>
      <div className="mt-2 flex items-center gap-2">
        <WhyBadge text={why} />
        <button className="ml-auto flex h-7 items-center gap-1 rounded-md bg-foreground px-2.5 text-[11px] font-semibold text-background hover:opacity-90">
          {action} <ArrowRight className="h-3 w-3" />
        </button>
      </div>
    </PanelCard>
  );
}

function EmbeddedLenderPanel({ deal }: { deal: Deal }) {
  return (
    <div className="p-4">
      <div className="mb-2 flex items-center gap-2">
        <Landmark className="h-3.5 w-3.5 text-muted-foreground" />
        <h3 className="text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Lender match
        </h3>
        <Link
          to="/desk/lender"
          className="ml-auto flex items-center gap-1 text-[10.5px] font-semibold text-muted-foreground hover:text-foreground"
        >
          Expand <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>
      <PanelCard className="overflow-hidden p-0">
        {deal.lenders.slice(0, 3).map((l, i) => (
          <div
            key={l.id}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 text-[12px]",
              i > 0 && "border-t border-border",
            )}
          >
            <div
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[10px] font-bold",
                l.preferred ? "bg-foreground text-background" : "bg-muted text-foreground",
              )}
            >
              {l.tier}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="truncate font-semibold text-foreground">{l.name}</span>
                {l.preferred && <StatusPill tone="ai">Top pick</StatusPill>}
              </div>
              <div className="truncate text-[10.5px] text-muted-foreground">{l.notes}</div>
            </div>
            <div className="text-right">
              <div className="num text-[12px] font-semibold text-foreground">
                {l.predictedRate.toFixed(1)}%
              </div>
              <div className="num text-[10px] text-muted-foreground">
                {Math.round(l.approvalConfidence * 100)}% appr
              </div>
            </div>
          </div>
        ))}
      </PanelCard>
      <p className="mt-2 text-[10.5px] leading-relaxed text-muted-foreground">
        Drivee recommends — never submits on the dealer's behalf.
      </p>
    </div>
  );
}
