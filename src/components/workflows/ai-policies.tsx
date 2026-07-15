import { Sparkles, Shield, MessageSquare, Lock, Bell, ChevronRight } from "lucide-react";
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import type { AIPolicy } from "@/lib/workflows-data";
import { stateLabel } from "@/lib/workflows-data";

const categoryIcon = {
  handoff: Shield,
  response: MessageSquare,
  permissions: Lock,
  escalation: Bell,
} as const;

const stateTone: Record<AIPolicy["state"], StatusTone> = {
  smart: "ai",
  always: "positive",
  never: "neutral",
  "after-hours": "warning",
};

export function AIPoliciesView({ policies }: { policies: AIPolicy[] }) {
  const handoff = policies.find((p) => p.category === "handoff");
  const others = policies.filter((p) => p.category !== "handoff");
  return (
    <div className="space-y-4">
      {handoff && <HandoffPolicyCard policy={handoff} />}
      <Panel title="Behavior & permissions" count={others.length}>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {others.map((p) => (
            <PolicyCard key={p.id} policy={p} />
          ))}
        </div>
      </Panel>
    </div>
  );
}

function HandoffPolicyCard({ policy }: { policy: AIPolicy }) {
  const s = stateLabel[policy.state];
  return (
    <article className="ai-surface ai-rail relative overflow-hidden rounded-2xl p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ai">
            <span className="ai-dot" aria-hidden /> Drivee · Trust anchor
          </div>
          <h3 className="mt-1 text-[17px] font-semibold tracking-tight text-foreground">
            {policy.name}
          </h3>
          <p className="mt-1 max-w-xl text-[12.5px] text-muted-foreground">{policy.description}</p>
        </div>
        <StatusBadge tone={stateTone[policy.state]}>
          <Sparkles className="h-3 w-3" /> {s.label}
        </StatusBadge>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-3">
        {[
          {
            mode: "Handles autonomously",
            items: ["Greetings", "Qualification", "Scheduling", "FAQs"],
          },
          {
            mode: "Hands off to rep",
            items: ["Pricing negotiation", "Financing terms", "Complaints", "Low confidence"],
          },
          {
            mode: "Always loops in human",
            items: ["Within 5 min of handoff", "Manager CC on hot leads", "Full transcript shared"],
          },
        ].map((b) => (
          <div key={b.mode} className="rounded-xl border border-border bg-card/60 p-3">
            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-foreground">
              {b.mode}
            </div>
            <ul className="mt-2 space-y-1">
              {b.items.map((i) => (
                <li
                  key={i}
                  className="flex items-center gap-1.5 text-[11.5px] text-muted-foreground"
                >
                  <span className="h-1 w-1 rounded-full bg-foreground/40" /> {i}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/60 pt-3">
        <div className="text-[11px] text-muted-foreground">
          Smart mode is recommended for most dealerships — proven across 1,200+ stores.
        </div>
        <button className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1.5 text-[12px] font-semibold text-foreground hover:bg-muted">
          Configure handoff <ChevronRight className="h-3 w-3" />
        </button>
      </div>
    </article>
  );
}

function PolicyCard({ policy }: { policy: AIPolicy }) {
  const Icon = categoryIcon[policy.category];
  const s = stateLabel[policy.state];
  return (
    <PanelCard>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted text-foreground">
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h4 className="text-[13.5px] font-semibold text-foreground">{policy.name}</h4>
            <p className="mt-0.5 text-[11.5px] text-muted-foreground">{policy.description}</p>
          </div>
        </div>
        <StatusBadge tone={stateTone[policy.state]} className="shrink-0">
          {s.label}
        </StatusBadge>
      </div>
      <ul className="mt-3 space-y-1.5">
        {policy.details.map((d, i) => (
          <li
            key={i}
            className="flex items-start gap-1.5 text-[11.5px] leading-relaxed text-foreground/80"
          >
            <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-foreground/40" />
            {d}
          </li>
        ))}
      </ul>
      <button className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-semibold text-foreground hover:underline">
        Edit policy <ChevronRight className="h-3 w-3" />
      </button>
    </PanelCard>
  );
}
