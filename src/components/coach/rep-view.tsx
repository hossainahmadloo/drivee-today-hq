import { Sparkles, Flame, Target, BookOpen, Play, Plus, Quote } from "lucide-react";
import { useRole } from "@/components/role-context";
import { repSkills, growthMoments, repGoals, practiceLibrary } from "@/lib/coach-data";
import { SkillBar } from "./skill-bar";

export function RepCoachView() {
  const { name } = useRole();

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="ai-surface ai-rail relative overflow-hidden rounded-2xl p-6 md:p-7">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="ai-dot" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ai">
                Your week so far
              </span>
            </div>
            <h1 className="mt-2 text-[24px] font-semibold tracking-tight md:text-[28px]">
              Nice work, {name}. You're on a 7-day response streak — your best yet.
            </h1>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
              Every hot lead got a reply under 5 minutes this week. That's why your appointment-set
              rate is up — buyers can feel when you're paying attention.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <button className="rounded-md bg-foreground px-3 py-1.5 text-[12px] font-semibold text-background hover:opacity-90">
                See this week's wins
              </button>
              <button className="rounded-md border border-border bg-card px-3 py-1.5 text-[12px] font-medium hover:bg-muted">
                Review growth moments
              </button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <HeroStat icon={Flame} label="Streak" value="7" suffix="days" tone="warm" />
            <HeroStat icon={Target} label="Appts set" value="14" suffix="/ 18" tone="ai" />
            <HeroStat icon={Sparkles} label="Skills up" value="4" suffix="this wk" tone="success" />
          </div>
        </div>
      </section>

      {/* Skills */}
      <section>
        <div className="mb-3.5 flex items-end justify-between">
          <div>
            <h2 className="text-[16px] font-semibold tracking-tight">Skills you're growing</h2>
            <p className="text-[12px] text-muted-foreground">
              Built from your real conversations this week
            </p>
          </div>
          <span className="text-[11px] text-muted-foreground">Updated 12 min ago</span>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {repSkills.map((s) => (
            <SkillBar key={s.key} skill={s} />
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        {/* Growth moments */}
        <section>
          <div className="mb-3.5 flex items-end justify-between">
            <div>
              <h2 className="text-[16px] font-semibold tracking-tight">Recent growth moments</h2>
              <p className="text-[12px] text-muted-foreground">
                Specific moments from this week — both wins and chances to grow
              </p>
            </div>
          </div>
          <div className="space-y-3">
            {growthMoments.map((g) => (
              <article
                key={g.id}
                className="hover-lift rounded-xl border border-border bg-card p-4 shadow-soft"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      g.positive ? "bg-success/15 text-success" : "bg-ai-soft text-ai"
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                        {g.skillLabel}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {g.when} · {g.customer}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-[14px] font-semibold leading-snug">{g.headline}</h3>
                    <div className="mt-2.5 rounded-lg border border-border bg-muted/40 px-3 py-2">
                      <div className="flex items-start gap-2 text-[12px] leading-relaxed text-muted-foreground">
                        <Quote className="mt-0.5 h-3 w-3 shrink-0 opacity-60" />
                        <span className="italic">{g.excerpt}</span>
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
                      <div className="rounded-lg bg-muted/40 px-3 py-2">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          What happened
                        </div>
                        <p className="mt-0.5 text-[12px] leading-relaxed">{g.what}</p>
                      </div>
                      <div className="ai-surface rounded-lg px-3 py-2">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-ai">
                          Try next time
                        </div>
                        <p className="mt-0.5 text-[12px] leading-relaxed">{g.better}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Right rail */}
        <div className="space-y-4">
          <section className="rounded-xl border border-border bg-card p-4 shadow-soft">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-[13px] font-semibold">
                <Target className="h-3.5 w-3.5 text-muted-foreground" /> Personal goals
              </h3>
              <button className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground">
                <Plus className="h-3 w-3" /> Add
              </button>
            </div>
            <ul className="space-y-3">
              {repGoals.map((g) => (
                <li key={g.id}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[13px] font-medium leading-snug">{g.label}</span>
                    <span className="num shrink-0 text-[11px] text-muted-foreground">
                      {g.target}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full ${
                          g.on === "ahead"
                            ? "bg-success"
                            : g.on === "behind"
                              ? "bg-warning"
                              : "bg-foreground"
                        }`}
                        style={{ width: `${g.progress}%` }}
                      />
                    </div>
                    {g.source === "ai" && (
                      <span className="flex items-center gap-1 text-[10px] font-medium text-ai">
                        <Sparkles className="h-2.5 w-2.5" /> Suggested
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-border bg-card p-4 shadow-soft">
            <h3 className="mb-3 flex items-center gap-2 text-[13px] font-semibold">
              <BookOpen className="h-3.5 w-3.5 text-muted-foreground" /> Practice library
            </h3>
            <ul className="space-y-2">
              {practiceLibrary.map((p) => (
                <li
                  key={p.id}
                  className="group flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-muted"
                >
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-ai-soft text-ai">
                    <Play className="h-3 w-3" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-medium leading-snug">{p.title}</span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                        {p.skillLabel}
                      </span>
                      <span className="num">{p.minutes} min</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                      {p.why}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

function HeroStat({
  icon: Icon,
  label,
  value,
  suffix,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  suffix: string;
  tone: "warm" | "ai" | "success";
}) {
  const toneClass =
    tone === "warm"
      ? "bg-bot/15 text-bot"
      : tone === "ai"
        ? "bg-ai-soft text-ai"
        : "bg-success/15 text-success";
  return (
    <div className="rounded-xl border border-border bg-card/80 p-3 backdrop-blur">
      <div className={`flex h-7 w-7 items-center justify-center rounded-lg ${toneClass}`}>
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="mt-0.5 flex items-baseline gap-1">
        <span className="num text-[20px] font-semibold tracking-tight">{value}</span>
        <span className="text-[11px] text-muted-foreground">{suffix}</span>
      </div>
    </div>
  );
}
