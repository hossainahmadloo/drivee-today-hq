import {
  Activity,
  AlertTriangle,
  GraduationCap,
  Clock,
  Sparkles,
  ArrowRight,
  Trophy,
} from "lucide-react";
import { MetricCard } from "../metric-card";
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { reps, coachingFlags, apptsAtRisk, wins } from "@/lib/mock-data";
import { MyTasksSection } from "../tasks/my-tasks-section";

const statusTone: Record<(typeof reps)[number]["status"], StatusTone> = {
  ahead: "positive",
  "on-pace": "neutral",
  "needs-help": "warning",
  slipping: "critical",
};

const statusLabel = {
  ahead: "Ahead",
  "on-pace": "On pace",
  "needs-help": "Needs help",
  slipping: "Slipping",
} as const;

export function ManagerView() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <MetricCard
          label="Team pace"
          value="92"
          suffix="%"
          icon={Activity}
          delta="+4% vs target"
          trend="up"
        />
        <MetricCard
          label="Appointments at risk"
          value={2}
          icon={Clock}
          delta="2 unconfirmed"
          trend="down"
        />
        <MetricCard
          label="Coaching flags"
          value={2}
          icon={GraduationCap}
          delta="1 high priority"
          trend="neutral"
        />
        <MetricCard
          label="SLA breach rate"
          value="8"
          suffix="%"
          icon={AlertTriangle}
          delta="−3% WoW"
          trend="up"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <Panel
          title="Team board"
          action={
            <span className="text-[11px] text-muted-foreground">
              Live status across {reps.length} reps
            </span>
          }
          className="self-start"
        >
          <PanelCard className="overflow-hidden p-0">
            <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] items-center gap-4 border-b border-border bg-muted/40 px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              <span>Rep</span>
              <span>Response</span>
              <span>Queue</span>
              <span>Appts</span>
              <span>Replies</span>
              <span className="w-24 text-right">Status</span>
            </div>
            {reps.map((r) => (
              <div
                key={r.name}
                className="group grid grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] items-center gap-4 border-b border-border px-4 py-3 last:border-0 transition-colors hover:bg-muted/40"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-muted to-accent text-[11px] font-semibold">
                    {r.initials}
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold">{r.name}</div>
                    <div className="text-[11px] text-muted-foreground">BDC · West floor</div>
                  </div>
                </div>
                <span className="num text-[13px] font-medium">{r.responseTime}</span>
                <span className="num text-[13px]">{r.queue}</span>
                <span className="num text-[13px]">{r.appts}</span>
                <span className="num text-[13px]">{r.replies}</span>
                <div className="flex w-24 items-center justify-end gap-2">
                  <StatusBadge tone={statusTone[r.status]}>{statusLabel[r.status]}</StatusBadge>
                </div>
              </div>
            ))}
          </PanelCard>
        </Panel>

        <div className="space-y-4">
          <Panel
            title="Coaching queue"
            icon={<GraduationCap className="h-3.5 w-3.5 text-muted-foreground" />}
          >
            <PanelCard className="overflow-hidden p-0">
              <ul className="divide-y divide-border/60">
                {coachingFlags.map((c, i) => (
                  <li key={i} className="flex items-center gap-3 px-3 py-2 hover:bg-muted">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${c.severity === "high" ? "bg-destructive" : "bg-warning"}`}
                    />
                    <div className="flex-1">
                      <div className="text-[13px] font-medium">{c.rep}</div>
                      <div className="text-[11px] text-muted-foreground">{c.issue}</div>
                    </div>
                    <button className="rounded-md border border-border px-2 py-1 text-[11px] font-medium hover:bg-muted">
                      Coach
                    </button>
                  </li>
                ))}
              </ul>
            </PanelCard>
          </Panel>

          <Panel
            title="Appointments at risk"
            icon={<Clock className="h-3.5 w-3.5 text-muted-foreground" />}
          >
            <PanelCard className="overflow-hidden p-0">
              <ul className="divide-y divide-border/60">
                {apptsAtRisk.map((a, i) => (
                  <li key={i} className="flex items-center gap-3 px-3 py-2 hover:bg-muted">
                    <span className="num w-16 text-[12px] font-semibold">{a.time}</span>
                    <div className="flex-1">
                      <div className="text-[13px] font-medium">{a.customer}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {a.rep} · {a.risk}
                      </div>
                    </div>
                    <button className="text-muted-foreground hover:text-ai">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </PanelCard>
          </Panel>

          <Panel title="Team wins" icon={<Trophy className="h-3.5 w-3.5 text-muted-foreground" />}>
            <PanelCard padding="sm">
              <ul className="space-y-2">
                {wins.map((w, i) => (
                  <li key={i} className="flex items-center gap-2 text-[12px]">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-success/15 text-[10px] font-semibold text-success">
                      {w.rep[0]}
                    </span>
                    <span className="flex-1">
                      <span className="font-semibold">{w.rep}</span>{" "}
                      <span className="text-muted-foreground">
                        {w.action} {w.customer}
                      </span>
                    </span>
                    <span className="num text-[10px] text-muted-foreground">{w.time}</span>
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
                  Next best action
                </div>
                <h3 className="mt-0.5 text-[13px] font-semibold">
                  Reassign Tony's overflow to Marcus
                </h3>
                <p className="mt-1 text-[12px] text-muted-foreground">
                  Marcus has bandwidth · Tony at 14 in queue
                </p>
              </div>
            </div>
            <button className="mt-3 w-full rounded-md bg-ai py-1.5 text-[12px] font-semibold text-ai-foreground hover:opacity-90">
              Reassign 4 leads
            </button>
          </section>
        </div>
      </div>

      <MyTasksSection />
    </div>
  );
}
