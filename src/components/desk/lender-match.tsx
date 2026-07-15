import { useState } from "react";
import { Landmark, Sparkles, CheckCircle2, ArrowRight, Info } from "lucide-react";
import { deals, type Deal } from "@/lib/desk-data";
import { Avatar, ConfidenceBar, StatusPill, WhyBadge } from "./ui";
import { Panel, PanelCard } from "@/components/ui/panel";
import { cn } from "@/lib/utils";

export function LenderMatch() {
  const [dealId, setDealId] = useState(deals[0].id);
  const deal = deals.find((d) => d.id === dealId)!;
  const [chosen, setChosen] = useState(
    deal.lenders.find((l) => l.preferred)?.id ?? deal.lenders[0].id,
  );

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
              onClick={() => {
                setDealId(d.id);
                setChosen(d.lenders.find((l) => l.preferred)?.id ?? d.lenders[0].id);
              }}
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

      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <div className="border-b border-border bg-background px-8 pb-5 pt-6">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-foreground text-background">
              <Landmark className="h-4 w-4" />
            </span>
            <div>
              <h1 className="text-[20px] font-semibold tracking-tight">Lender Match</h1>
              <p className="text-[12.5px] text-muted-foreground">
                AI-ranked recommendation for {deal.customer.name} · {deal.vehicleShort}
              </p>
            </div>
            <div className="ml-auto flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-[11px] text-muted-foreground">
              <Info className="h-3 w-3" />
              Drivee recommends — never submits on the dealer's behalf.
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            <Input label="Credit tier" value={deal.brief.customer.creditTier} />
            <Input label="Income" value={deal.brief.customer.estIncome} />
            <Input
              label="Existing relationship"
              value={deal.lenders.find((l) => l.preferred)?.name ?? "—"}
            />
            <Input label="Loan amount" value="$48,200" />
          </div>
        </div>

        <div className="px-8 py-6">
          <Panel title="Ranked lenders" count={deal.lenders.length}>
            <PanelCard className="overflow-hidden p-0">
              <table className="w-full text-[12.5px]">
                <thead>
                  <tr className="bg-muted/40 text-left text-[10px] uppercase tracking-wider text-muted-foreground">
                    <th className="px-4 py-2.5 font-semibold">Lender</th>
                    <th className="px-4 py-2.5 font-semibold">Tier</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Predicted rate</th>
                    <th className="px-4 py-2.5 font-semibold">Approval confidence</th>
                    <th className="px-4 py-2.5 font-semibold">Notes</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {deal.lenders.map((l) => (
                    <tr
                      key={l.id}
                      className={cn(
                        "border-t border-border transition-colors",
                        l.id === chosen && "bg-ai-soft/40",
                      )}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">{l.name}</span>
                          {l.preferred && <StatusPill tone="ai">Top pick</StatusPill>}
                        </div>
                      </td>
                      <td className="num px-4 py-3 font-semibold">{l.tier}</td>
                      <td className="num px-4 py-3 text-right font-semibold text-foreground">
                        {l.predictedRate.toFixed(2)}%
                      </td>
                      <td className="px-4 py-3">
                        <ConfidenceBar value={l.approvalConfidence} />
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <span className="line-clamp-1">{l.notes}</span>
                          {l.preferred && (
                            <WhyBadge text="Captive lender for this make. Existing customer relationship + best historical approval rate at this credit tier." />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setChosen(l.id)}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[11.5px] font-semibold transition-colors",
                            l.id === chosen
                              ? "bg-foreground text-background"
                              : "border border-border hover:bg-muted",
                          )}
                        >
                          {l.id === chosen ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" /> Selected
                            </>
                          ) : (
                            <>
                              Use this <ArrowRight className="h-3 w-3" />
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </PanelCard>
          </Panel>

          <div className="ai-surface mt-4 rounded-xl p-4">
            <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-wider text-ai">
              <Sparkles className="h-3 w-3" /> Why this ranking
            </div>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground">
              Drivee ranks lenders by historical approval rate at this credit tier, captive
              incentives available on this trim, and your existing relationship strength. Predicted
              rates are derived from anonymized funding data — actual approval terms may vary.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Input({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-soft">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="text-[13px] font-semibold text-foreground">{value}</div>
    </div>
  );
}
