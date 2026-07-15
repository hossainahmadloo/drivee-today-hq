import {
  Sparkles,
  Trophy,
  AlertCircle,
  Eye,
  Calendar,
  Quote,
  ArrowRight,
  Phone,
  MessageSquare,
  Mail,
} from "lucide-react";
import { MetricCard } from "@/components/metric-card";
import { reviewQueue, skillMatrix, oneOnOnes, teamWins } from "@/lib/coach-data";
import type { ReviewItem, SkillKey } from "@/lib/coach-data";

const skillCols: { key: SkillKey; label: string }[] = [
  { key: "discovery", label: "Discovery" },
  { key: "objection", label: "Objection" },
  { key: "followup", label: "Follow-up" },
  { key: "appointment", label: "Appts" },
  { key: "trade", label: "Trade-in" },
  { key: "tone", label: "Tone" },
];

const severityStyle = {
  celebrate: {
    ring: "bg-success/12 text-success ring-success/25",
    label: "Celebrate",
    icon: Trophy,
  },
  coach: { ring: "bg-ai-soft text-ai ring-ai/25", label: "Coach", icon: Sparkles },
  watch: { ring: "bg-warning/15 text-warning ring-warning/30", label: "Watch", icon: AlertCircle },
} as const;

const channelIcon = { Call: Phone, SMS: MessageSquare, Email: Mail } as const;

export function ManagerCoachView() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <MetricCard
          label="To review"
          value={reviewQueue.length}
          icon={Eye}
          delta="2 to coach"
          trend="neutral"
        />
        <MetricCard
          label="Wins to amplify"
          value={2}
          icon={Trophy}
          delta="Share in huddle"
          trend="up"
        />
        <MetricCard
          label="1:1s this week"
          value={2}
          icon={Calendar}
          delta="Briefs ready"
          trend="neutral"
        />
        <MetricCard
          label="Team skill lift"
          value="+8"
          suffix="%"
          icon={Sparkles}
          delta="vs last week"
          trend="up"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        {/* Review queue */}
        <section>
          <div className="mb-3.5 flex items-end justify-between">
            <div>
              <h2 className="text-[16px] font-semibold tracking-tight">Review queue</h2>
              <p className="text-[12px] text-muted-foreground">
                What deserves your attention right now — celebrate first, then coach
              </p>
            </div>
            <button className="text-[11px] font-medium text-muted-foreground hover:text-foreground">
              Filter
            </button>
          </div>
          <div className="space-y-3">
            {reviewQueue.map((r) => (
              <ReviewCard key={r.id} item={r} />
            ))}
          </div>
        </section>

        {/* Right rail */}
        <div className="space-y-4">
          {/* 1:1 prep */}
          <section className="ai-surface ai-rail rounded-xl p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-[13px] font-semibold">
                <Calendar className="h-3.5 w-3.5 text-ai" /> 1:1 prep briefs
              </h3>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-ai">
                Auto-drafted
              </span>
            </div>
            <ul className="space-y-3">
              {oneOnOnes.map((b) => (
                <li
                  key={b.rep}
                  className="rounded-lg border border-border bg-card/80 p-3 backdrop-blur"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-muted to-accent text-[10px] font-semibold">
                        {b.initials}
                      </div>
                      <div>
                        <div className="text-[13px] font-semibold">{b.rep}</div>
                        <div className="text-[10px] text-muted-foreground">{b.when}</div>
                      </div>
                    </div>
                    <button className="rounded-md border border-border bg-card px-2 py-1 text-[11px] font-medium hover:bg-muted">
                      Open brief
                    </button>
                  </div>
                  <div className="mt-3 space-y-2 text-[11.5px] leading-relaxed">
                    <BriefRow label="Celebrate" tone="success" items={b.celebrate} />
                    <BriefRow label="Coach" tone="ai" items={b.coach} />
                    <BriefRow label="Ask" tone="muted" items={b.ask} />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Team wins */}
          <section className="hover-lift rounded-xl border border-border bg-card p-4 shadow-soft">
            <h3 className="mb-3 flex items-center gap-2 text-[13px] font-semibold">
              <Trophy className="h-3.5 w-3.5 text-muted-foreground" /> Team wins
            </h3>
            <ul className="space-y-2.5">
              {teamWins.map((w) => (
                <li key={w.id} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-success/15 text-[10px] font-semibold text-success">
                    {w.initials}
                  </span>
                  <div className="flex-1">
                    <div className="text-[12px] leading-snug">
                      <span className="font-semibold">{w.rep}</span>{" "}
                      <span className="text-muted-foreground">{w.what}</span>
                    </div>
                    <span className="num text-[10px] text-muted-foreground">{w.when}</span>
                  </div>
                  <button className="text-[10px] font-medium text-ai hover:underline">Share</button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Skill matrix */}
      <section>
        <div className="mb-3.5 flex items-end justify-between">
          <div>
            <h2 className="text-[16px] font-semibold tracking-tight">Team skill matrix</h2>
            <p className="text-[12px] text-muted-foreground">
              Quick read on where each rep is strong and where to coach
            </p>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
            <LegendDot tone="bg-success/70" label="Strong" />
            <LegendDot tone="bg-foreground/40" label="Solid" />
            <LegendDot tone="bg-warning/70" label="Growing" />
            <LegendDot tone="bg-destructive/60" label="Coach" />
          </div>
        </div>
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-soft">
          <div className="grid grid-cols-[2fr_repeat(6,1fr)] items-center gap-3 border-b border-border bg-muted/40 px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            <span>Rep</span>
            {skillCols.map((c) => (
              <span key={c.key} className="text-center">
                {c.label}
              </span>
            ))}
          </div>
          {skillMatrix.map((row) => (
            <div
              key={row.rep}
              className="grid grid-cols-[2fr_repeat(6,1fr)] items-center gap-3 border-b border-border px-4 py-3 last:border-0 transition-colors hover:bg-muted/40"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-muted to-accent text-[10px] font-semibold">
                  {row.initials}
                </div>
                <div className="text-[13px] font-medium">{row.rep}</div>
              </div>
              {skillCols.map((c) => (
                <div key={c.key} className="flex justify-center">
                  <SkillCell value={row.scores[c.key]} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function ReviewCard({ item }: { item: ReviewItem }) {
  const sev = severityStyle[item.severity];
  const Icon = sev.icon;
  const Channel = channelIcon[item.channel];
  return (
    <article className="hover-lift rounded-xl border border-border bg-card p-4 shadow-soft">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-muted to-accent text-[11px] font-semibold">
          {item.initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[13px] font-semibold">{item.rep}</span>
            <span className="text-[11px] text-muted-foreground">·</span>
            <span className="text-[11px] text-muted-foreground">{item.customer}</span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${sev.ring}`}
            >
              <Icon className="h-3 w-3" /> {sev.label}
            </span>
            <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              {item.skillLabel}
            </span>
            <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <Channel className="h-3 w-3" /> {item.channel} · {item.when}
            </span>
          </div>
          <h3 className="mt-2 text-[14px] font-semibold leading-snug">{item.headline}</h3>
          <div className="mt-2 rounded-lg border border-border bg-muted/40 px-3 py-2">
            <div className="flex items-start gap-2 text-[12px] leading-relaxed text-muted-foreground">
              <Quote className="mt-0.5 h-3 w-3 shrink-0 opacity-60" />
              <span className="italic">{item.excerpt}</span>
            </div>
          </div>
          <div className="ai-surface mt-2 rounded-lg px-3 py-2">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-ai">
              <Sparkles className="h-3 w-3" /> Coaching note
            </div>
            <p className="mt-0.5 text-[12px] leading-relaxed">{item.note}</p>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button className="rounded-md bg-foreground px-2.5 py-1 text-[11px] font-semibold text-background hover:opacity-90">
              {item.severity === "celebrate" ? "Send recognition" : "Open coaching note"}
            </button>
            <button className="rounded-md border border-border bg-card px-2.5 py-1 text-[11px] font-medium hover:bg-muted">
              Add to 1:1
            </button>
            <button className="ml-auto flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground">
              Review full thread <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function BriefRow({
  label,
  tone,
  items,
}: {
  label: string;
  tone: "success" | "ai" | "muted";
  items: string[];
}) {
  const toneText =
    tone === "success" ? "text-success" : tone === "ai" ? "text-ai" : "text-muted-foreground";
  return (
    <div>
      <div className={`text-[10px] font-semibold uppercase tracking-wider ${toneText}`}>
        {label}
      </div>
      <ul className="mt-0.5 space-y-0.5">
        {items.map((t, i) => (
          <li key={i} className="flex gap-1.5 text-[12px] leading-snug">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-muted-foreground/60" />
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SkillCell({ value }: { value: number }) {
  const tone =
    value >= 5
      ? "bg-success/70"
      : value >= 4
        ? "bg-foreground/55"
        : value >= 3
          ? "bg-foreground/35"
          : value >= 2
            ? "bg-warning/70"
            : "bg-destructive/60";
  return (
    <div className="flex items-center gap-1.5">
      <span className={`h-6 w-6 rounded-md ${tone}`} />
      <span className="num text-[11px] text-muted-foreground">{value}</span>
    </div>
  );
}

function LegendDot({ tone, label }: { tone: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-sm ${tone}`} />
      {label}
    </span>
  );
}
