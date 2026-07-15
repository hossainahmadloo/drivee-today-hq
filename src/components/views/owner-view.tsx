import { Heart, Calendar, AlertTriangle, TrendingUp, Sparkles, ArrowRight } from "lucide-react";
import { MetricCard } from "../metric-card";
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { funnelData, sources, alerts } from "@/lib/mock-data";
import { MyTasksSection } from "../tasks/my-tasks-section";

function Funnel() {
  const max = funnelData[0].value;
  return (
    <div className="space-y-2">
      {funnelData.map((s, i) => {
        const pct = (s.value / max) * 100;
        const next = funnelData[i + 1];
        const conv = next ? Math.round((next.value / s.value) * 100) : null;
        return (
          <div key={s.stage}>
            <div className="mb-1 flex items-center justify-between text-[12px]">
              <span className="font-medium text-foreground">{s.stage}</span>
              <div className="flex items-center gap-2">
                <span className="num font-semibold text-foreground">{s.value}</span>
                {conv !== null && (
                  <span className="num text-[10px] text-muted-foreground">→ {conv}%</span>
                )}
              </div>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-gradient-to-r from-ai to-ai/60 transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function OwnerView() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <MetricCard
          label="Store health"
          value={86}
          suffix="/100"
          icon={Heart}
          delta="Healthy"
          trend="up"
        />
        <MetricCard
          label="Appointments today"
          value={18}
          icon={Calendar}
          delta="+3 vs avg"
          trend="up"
        />
        <MetricCard
          label="Deals at risk"
          value={5}
          icon={AlertTriangle}
          delta="$184k exposed"
          trend="down"
        />
        <MetricCard
          label="Lead volume"
          value="412"
          icon={TrendingUp}
          delta="−14% WoW"
          trend="down"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <Panel
          title="Store health"
          action={
            <button className="text-[11px] font-medium text-muted-foreground hover:text-foreground">
              Open insights
            </button>
          }
        >
          <p className="px-1 text-[12px] text-muted-foreground">
            Lead-to-sale funnel · last 30 days
          </p>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.4fr_1fr]">
            <PanelCard>
              <Funnel />
            </PanelCard>
            <div className="space-y-3">
              <PanelCard className="p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Deals at risk
                </div>
                <div className="num mt-1 text-[22px] font-semibold">$184k</div>
                <div className="text-[11px] text-muted-foreground">
                  5 deals · finance pending or stalled
                </div>
              </PanelCard>
              <div className="ai-gradient ai-border rounded-lg p-3">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-ai">
                  <Sparkles className="h-3 w-3" /> Recommended intervention
                </div>
                <p className="mt-1.5 text-[13px] text-foreground">
                  Have GSM call Foster & Bennett today — both finance approvals expire Friday.
                </p>
                <button className="mt-2.5 w-full rounded-md bg-ai py-1.5 text-[11px] font-semibold text-ai-foreground hover:opacity-90">
                  Open both deals
                </button>
              </div>
            </div>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Source ROI">
            <PanelCard className="overflow-hidden p-0">
              <ul className="divide-y divide-border/60">
                {sources.map((s) => (
                  <li
                    key={s.name}
                    className="flex items-center justify-between px-3 py-2 hover:bg-muted"
                  >
                    <div>
                      <div className="text-[13px] font-medium">{s.name}</div>
                      <div className="num text-[11px] text-muted-foreground">
                        {s.leads} leads · {s.cost}
                      </div>
                    </div>
                    <StatusBadge tone="positive" className="num normal-case">
                      {s.roi}
                    </StatusBadge>
                  </li>
                ))}
              </ul>
            </PanelCard>
          </Panel>

          <Panel title="Team performance">
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { label: "Top rep", value: "Marcus", sub: "12 deals" },
                { label: "Close rate", value: "27%", sub: "+3% MoM" },
                { label: "Avg deal", value: "$38k", sub: "—" },
              ].map((s) => (
                <PanelCard key={s.label} padding="sm">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {s.label}
                  </div>
                  <div className="num mt-0.5 text-[14px] font-semibold">{s.value}</div>
                  <div className="text-[10px] text-muted-foreground">{s.sub}</div>
                </PanelCard>
              ))}
            </div>
          </Panel>

          <Panel
            title="Alerts & anomalies"
            icon={<AlertTriangle className="h-3.5 w-3.5 text-warning" />}
          >
            <PanelCard className="overflow-hidden p-0">
              <ul className="divide-y divide-border/60">
                {alerts.map((a, i) => (
                  <li key={i} className="flex items-center gap-3 px-3 py-2 hover:bg-muted">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${a.severity === "warning" ? "bg-warning" : "bg-ai"}`}
                    />
                    <div className="flex-1">
                      <div className="text-[12px] font-medium">{a.title}</div>
                      <div className="text-[11px] text-muted-foreground">{a.hint}</div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                  </li>
                ))}
              </ul>
            </PanelCard>
          </Panel>

          <section className="ai-gradient ai-border hover-lift rounded-xl p-4 shadow-soft">
            <div className="flex items-start gap-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-ai text-ai-foreground">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <div className="flex-1">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-ai">
                  Executive action
                </div>
                <h3 className="mt-0.5 text-[13px] font-semibold">Cars.com spend review</h3>
                <p className="mt-1 text-[12px] text-muted-foreground">
                  Cost-per-lead up 22% MoM. Consider rebalancing $1.5k to AutoTrader.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

      <MyTasksSection />
    </div>
  );
}
