import { useState } from "react";
import { FileText, Mail, MessageSquare, Printer, Download, Sparkles, Car } from "lucide-react";
import { deals, fmtUSD, currentScenario } from "@/lib/desk-data";
import { Avatar, StatusPill } from "./ui";
import { cn } from "@/lib/utils";

export function DealOutput() {
  const [dealId, setDealId] = useState(deals[0].id);
  const [mode, setMode] = useState<"internal" | "customer">("internal");
  const deal = deals.find((d) => d.id === dealId)!;
  const sc = currentScenario(deal);

  return (
    <div className="flex h-full min-h-0 overflow-hidden bg-background">
      <aside className="hidden w-[220px] shrink-0 flex-col border-r border-panel-border bg-panel md:flex">
        <div className="border-b border-border px-3 py-2.5 text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Working
        </div>
        <div className="flex-1 overflow-y-auto p-1.5">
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

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-border bg-background px-6 py-3">
          <h1 className="text-[15px] font-semibold tracking-tight">Deal Output</h1>
          <span className="text-[11.5px] text-muted-foreground">
            · {deal.customer.name} · {deal.vehicleShort}
          </span>

          <div className="ml-auto flex items-center gap-1.5">
            <div className="flex rounded-md border border-border bg-card p-0.5">
              <button
                onClick={() => setMode("internal")}
                className={cn(
                  "rounded-sm px-2.5 py-1 text-[11.5px] font-semibold",
                  mode === "internal"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                Internal four-square
              </button>
              <button
                onClick={() => setMode("customer")}
                className={cn(
                  "rounded-sm px-2.5 py-1 text-[11.5px] font-semibold",
                  mode === "customer"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                Customer-facing
              </button>
            </div>
            <button className="flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-[11.5px] font-semibold hover:bg-muted">
              <Printer className="h-3.5 w-3.5" /> Print
            </button>
            <button className="flex h-8 items-center gap-1.5 rounded-md bg-foreground px-3 text-[11.5px] font-semibold text-background hover:opacity-90">
              <Download className="h-3.5 w-3.5" /> Download PDF
            </button>
          </div>
        </div>

        {/* Preview */}
        <div className="flex-1 overflow-y-auto bg-panel p-8">
          <div className="mx-auto max-w-[820px]">
            {mode === "internal" ? (
              <InternalFourSquare deal={deal} sc={sc} />
            ) : (
              <CustomerSummary deal={deal} sc={sc} />
            )}
          </div>
        </div>

        {mode === "customer" && (
          <div className="border-t border-border bg-background px-6 py-2.5">
            <div className="flex items-center gap-2">
              <span className="text-[11.5px] text-muted-foreground">Send to customer:</span>
              <button className="flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2 text-[11px] font-semibold hover:bg-muted">
                <Mail className="h-3 w-3" /> Email
              </button>
              <button className="flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2 text-[11px] font-semibold hover:bg-muted">
                <MessageSquare className="h-3 w-3" /> SMS link
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function InternalFourSquare({
  deal,
  sc,
}: {
  deal: ReturnType<typeof deals.find> & {} extends infer T ? any : any;
  sc: any;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-8 shadow-elevated">
      {/* Letterhead */}
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Car className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[14px] font-semibold tracking-tight">Bay Area Auto Group</div>
            <div className="text-[10.5px] text-muted-foreground">
              Working Worksheet · INTERNAL USE
            </div>
          </div>
        </div>
        <div className="text-right text-[10.5px] text-muted-foreground">
          <div>Date · {new Date().toLocaleDateString()}</div>
          <div>Stock # {deal.stock}</div>
        </div>
      </div>

      {/* Header */}
      <div className="mt-4 grid grid-cols-2 gap-4 text-[12px]">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Customer
          </div>
          <div className="text-[14px] font-semibold">{deal.customer.name}</div>
          <div className="text-muted-foreground">{deal.customer.phone}</div>
        </div>
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Vehicle
          </div>
          <div className="text-[14px] font-semibold">{deal.vehicle}</div>
          <div className="text-muted-foreground">MSRP {fmtUSD(sc.msrp)}</div>
        </div>
      </div>

      {/* Four square */}
      <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border-2 border-foreground bg-foreground">
        <SquareCell
          label="TRADE ALLOWANCE"
          value={fmtUSD(sc.tradeAllowance)}
          sub={`Payoff ${fmtUSD(sc.payoff)} · Net ${fmtUSD(sc.netEquity)}`}
        />
        <SquareCell
          label="VEHICLE PRICE"
          value={fmtUSD(sc.vehiclePrice)}
          sub={`Discount ${fmtUSD(sc.msrp - sc.vehiclePrice)}`}
        />
        <SquareCell
          label="CASH DOWN"
          value={fmtUSD(sc.cashDown)}
          sub={`Total down ${fmtUSD(sc.totalDown)}`}
        />
        <SquareCell
          label="MONTHLY PAYMENT"
          value={`${fmtUSD(sc.monthlyPayment)}/mo`}
          sub={`${sc.termMonths}mo · ${sc.apr.toFixed(2)}% APR`}
          hero
        />
      </div>

      {/* Footer meta */}
      <div className="mt-4 grid grid-cols-3 gap-4 border-t border-border pt-4 text-[11px]">
        <Meta label="Salesperson" value={deal.salesperson.name} />
        <Meta label="Manager" value={deal.manager.name} />
        <Meta label="Est gross" value={fmtUSD(sc.estGross)} highlight />
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-md bg-ai-soft px-3 py-2 text-[10.5px] text-ai">
        <Sparkles className="h-3 w-3" />
        Drivee AI authored this scenario · close probability {Math.round(sc.closeProbability * 100)}
        %
      </div>

      <div className="mt-4 grid grid-cols-2 gap-6 pt-2 text-[10.5px] text-muted-foreground">
        <div className="border-t border-foreground pt-1">Customer signature</div>
        <div className="border-t border-foreground pt-1">Manager signature</div>
      </div>
    </div>
  );
}

function CustomerSummary({ deal, sc }: { deal: any; sc: any }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-elevated">
      <div className="bg-gradient-to-br from-foreground to-primary p-8 text-primary-foreground">
        <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-wider opacity-80">
          <Car className="h-3 w-3" /> Bay Area Auto Group · Your offer
        </div>
        <h2 className="mt-2 text-[24px] font-semibold leading-tight tracking-tight">
          Hi {deal.customer.name.split(" ")[0]} — here's the deal we put together for you.
        </h2>
        <div className="mt-1 text-[13px] opacity-80">{deal.vehicle}</div>
      </div>

      <div className="grid grid-cols-1 gap-px bg-border md:grid-cols-3">
        <BigStat label="Monthly payment" value={fmtUSD(sc.monthlyPayment)} suffix="/mo" hero />
        <BigStat label="Term" value={`${sc.termMonths}`} suffix="months" />
        <BigStat label="APR" value={`${sc.apr.toFixed(2)}`} suffix="%" />
      </div>

      <div className="grid grid-cols-1 gap-3 p-8 md:grid-cols-2">
        <Line label="Vehicle price" value={fmtUSD(sc.vehiclePrice)} />
        {sc.tradeAllowance > 0 && (
          <Line label="Your trade-in value" value={fmtUSD(sc.tradeAllowance)} good />
        )}
        <Line label="Cash down" value={fmtUSD(sc.cashDown)} />
        <Line label="Total drive-off" value={fmtUSD(sc.totalDriveOff)} bold />
      </div>

      <div className="border-t border-border bg-muted/30 p-8">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Alternate options
        </div>
        <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
          <AltOption term={60} payment={Math.round(sc.monthlyPayment * 1.16)} apr={sc.apr - 0.4} />
          <AltOption term={84} payment={Math.round(sc.monthlyPayment * 0.86)} apr={sc.apr + 0.6} />
        </div>
      </div>

      <div className="border-t border-border bg-card p-6 text-[10.5px] leading-relaxed text-muted-foreground">
        Estimated figures based on the credit information you provided. Final terms subject to
        lender approval and verification. Taxes, title, and dealer fees are included in drive-off
        where applicable.
      </div>
    </div>
  );
}

function SquareCell({
  label,
  value,
  sub,
  hero,
}: {
  label: string;
  value: string;
  sub: string;
  hero?: boolean;
}) {
  return (
    <div className={cn("flex flex-col gap-1 p-4", hero ? "bg-ai-soft" : "bg-card")}>
      <span className="text-[10px] font-bold tracking-wider text-muted-foreground">{label}</span>
      <span
        className={cn(
          "num text-[20px] font-bold tracking-tight",
          hero ? "text-ai" : "text-foreground",
        )}
      >
        {value}
      </span>
      <span className="num text-[10px] text-muted-foreground">{sub}</span>
    </div>
  );
}

function Meta({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div>
      <div className="text-[9.5px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div
        className={cn(
          "text-[12px] font-semibold",
          highlight ? "text-success num" : "text-foreground",
        )}
      >
        {value}
      </div>
    </div>
  );
}

function BigStat({
  label,
  value,
  suffix,
  hero,
}: {
  label: string;
  value: string;
  suffix: string;
  hero?: boolean;
}) {
  return (
    <div className={cn("flex flex-col gap-1 p-6", hero ? "bg-ai-soft" : "bg-card")}>
      <span className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <div className="flex items-baseline gap-1">
        <span
          className={cn(
            "num text-[28px] font-semibold tracking-tight",
            hero ? "text-ai" : "text-foreground",
          )}
        >
          {value}
        </span>
        <span className="text-[12px] font-medium text-muted-foreground">{suffix}</span>
      </div>
    </div>
  );
}

function Line({
  label,
  value,
  good,
  bold,
}: {
  label: string;
  value: string;
  good?: boolean;
  bold?: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2.5">
      <span className="text-[12px] text-muted-foreground">{label}</span>
      <span
        className={cn(
          "num text-[13px] font-semibold",
          good && "text-success",
          bold && "text-[14px]",
        )}
      >
        {value}
      </span>
    </div>
  );
}

function AltOption({ term, payment, apr }: { term: number; payment: number; apr: number }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2.5">
      <div>
        <div className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
          {term} months
        </div>
        <div className="num text-[11px] text-muted-foreground">{apr.toFixed(2)}% APR</div>
      </div>
      <div className="num text-[15px] font-semibold text-foreground">
        {fmtUSD(payment)}
        <span className="text-[10.5px] font-medium text-muted-foreground">/mo</span>
      </div>
    </div>
  );
}
