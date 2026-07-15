import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Sparkles,
  ArrowRight,
  Play,
  ArrowLeft,
  CalendarDays,
  CalendarPlus,
  Zap,
  Brain,
  SlidersHorizontal,
  Bot,
  MessageCircle,
  Users,
  Workflow,
  Gauge,
  Eye,
  Rocket,
  ShieldCheck,
  HeartHandshake,
  Headphones,
  Clock,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";
import { v2LaunchConfig } from "@/lib/v2-launch-config";
import { Countdown } from "@/components/v2/countdown";
import { EarlyAccessDialog } from "@/components/v2/early-access-dialog";
import { AiOrb } from "@/components/v2/ai-orb";
import { InteractiveDemo } from "@/components/v2/interactive-demo";

export const Route = createFileRoute("/v2-launch")({
  head: () => ({
    meta: [
      { title: "Drivee AI V2 — A New Era in Dealership AI" },
      {
        name: "description",
        content:
          "Faster. Smarter. More Intelligent. Drivee AI V2 is the next era of dealership AI — built to respond instantly, understand intent, and keep every lead moving 24/7.",
      },
      { property: "og:title", content: "Drivee AI V2 — A New Era in Dealership AI" },
      {
        property: "og:description",
        content: "A cinematic reveal of Drivee AI V2. Reserve your early access seat.",
      },
    ],
  }),
  component: V2LaunchRevealPage,
});

const iconMap: Record<string, LucideIcon> = {
  Sparkles,
  SlidersHorizontal,
  Bot,
  Users,
  MessageCircle,
  Workflow,
  Zap,
  Brain,
};

function V2LaunchRevealPage() {
  const [eaOpen, setEaOpen] = useState(false);
  const seats = v2LaunchConfig.earlyAccessSeats;
  const claimed = v2LaunchConfig.earlyAccessClaimed;
  const remaining = Math.max(0, seats - claimed);
  const claimedPct = Math.round((claimed / seats) * 100);

  function openBooking() {
    if (typeof window !== "undefined") {
      window.open(v2LaunchConfig.bookingUrl, "_blank", "noopener,noreferrer");
    }
  }

  function addToCalendar() {
    if (typeof window === "undefined") return;
    const start = new Date(v2LaunchConfig.launchDate);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const fmt = (d: Date) =>
      d
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}/, "");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Drivee//V2 Launch//EN",
      "BEGIN:VEVENT",
      `UID:${Date.now()}@drivee.ai`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      "SUMMARY:Drivee AI V2 — Launch",
      "DESCRIPTION:A new era in dealership AI is here.",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "drivee-v2-launch.ics";
    a.click();
    URL.revokeObjectURL(url);
  }

  const whyCards = [
    {
      icon: Zap,
      label: "Faster response",
      copy: "Engage every lead in seconds — not hours — at any time of day or night.",
    },
    {
      icon: Workflow,
      label: "Consistent follow-up",
      copy: "AI knows when to nudge, when to wait, and when to escalate. Nothing slips.",
    },
    {
      icon: Eye,
      label: "Clear buyer intent",
      copy: "See exactly what each customer wants and how close they are to a decision.",
    },
    {
      icon: Gauge,
      label: "Higher team output",
      copy: "Your team focuses on the conversations that close — not the ones that don't.",
    },
  ];

  const earlyBenefits = [
    { icon: Rocket, label: "Priority onboarding" },
    { icon: HeartHandshake, label: "Direct input on rollout" },
    { icon: ShieldCheck, label: "Early access to V2 functionality" },
    { icon: Headphones, label: "Closer access to our team" },
  ];

  return (
    <main className="relative overflow-hidden">
      {/* ===== Cinematic backdrop ===== */}
      <div className="pointer-events-none absolute inset-0 v2-stage" />
      <div className="pointer-events-none absolute inset-0 v2-aurora opacity-70" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[80vh] v2-speedlines" />
      <div className="pointer-events-none absolute inset-0 v2-datalines opacity-[0.18]" />

      {/* Top nav */}
      <div className="relative mx-auto flex max-w-[1240px] items-center justify-between px-6 pt-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="h-3 w-3" />
          Back to dashboard
        </Link>
        <Link
          to="/v2"
          className="text-[12px] font-medium text-muted-foreground transition hover:text-foreground"
        >
          View V2 overview →
        </Link>
      </div>

      {/* ============== HERO ============== */}
      <section className="relative mx-auto grid min-h-[92vh] max-w-[1240px] items-center gap-12 px-6 pb-24 pt-10 lg:grid-cols-[1.1fr_1fr]">
        <div className="relative z-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-ai/40 bg-background/80 px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.22em] text-ai shadow-glow backdrop-blur">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ai opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-ai" />
            </span>
            Drivee AI V2 Launch
          </span>

          <h1 className="mt-7 text-[48px] font-semibold leading-[0.98] tracking-[-0.025em] text-foreground md:text-[78px] lg:text-[92px]">
            A new era in
            <br />
            <span className="bg-gradient-to-r from-foreground via-foreground to-ai bg-clip-text text-transparent">
              dealership AI
            </span>
            <br />
            is here.
          </h1>

          <p className="mt-6 text-[18px] font-semibold tracking-tight text-foreground md:text-[22px]">
            Faster. Smarter. More Intelligent.
          </p>
          <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground md:text-[15.5px]">
            Drivee AI V2 is built to help dealerships respond instantly, understand intent,
            personalize every conversation, and keep leads moving 24/7.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#preview"
              className="v2-cta-glow group inline-flex items-center gap-2 rounded-md bg-foreground px-6 py-3 text-[14px] font-semibold text-background"
            >
              <Play className="h-3.5 w-3.5" fill="currentColor" />
              Watch Launch Preview
            </a>
            <button
              onClick={() => setEaOpen(true)}
              className="v2-cta-glow inline-flex items-center gap-2 rounded-md border border-border bg-card/80 px-6 py-3 text-[14px] font-semibold text-foreground backdrop-blur"
            >
              Request Early Access
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </button>
          </div>

          <p className="mt-6 text-[12px] text-muted-foreground">
            Built from real dealer feedback · AI-native workflows · Designed for modern dealerships
          </p>
        </div>

        <div className="relative">
          <AiOrb />
        </div>
      </section>

      {/* ============== COUNTDOWN ============== */}
      <section className="relative mx-auto max-w-[1240px] px-6">
        <div className="v2-glow-border v2-glass relative overflow-hidden rounded-[28px] p-6 md:p-9">
          <div className="pointer-events-none absolute inset-0 v2-aurora opacity-50" />
          <div className="relative grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <div className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-ai">
                V2 Launch Countdown
              </div>
              <div className="mt-2 text-[22px] font-semibold tracking-tight text-foreground md:text-[28px]">
                The next era arrives in
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  onClick={addToCalendar}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-[12px] font-semibold text-foreground transition hover:bg-muted"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Add to calendar
                </button>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-ai/30 bg-ai-soft px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-ai">
                  <Sparkles className="h-3 w-3" />
                  Limited early access
                </span>
              </div>
            </div>
            <Countdown date={v2LaunchConfig.launchDate} size="lg" />
          </div>
        </div>
      </section>

      {/* ============== AI-FIRST DEALERSHIP ============== */}
      <section className="relative mx-auto max-w-[1240px] px-6 py-28">
        <div className="text-center">
          <span className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-ai">
            What V2 unlocks
          </span>
          <h2 className="mt-3 text-[34px] font-semibold tracking-[-0.018em] text-foreground md:text-[48px]">
            Built for the AI-First Dealership
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
            Drivee AI V2 is designed for the next generation of dealerships, where AI responds
            faster, humans stay in control, and every lead gets the right next step at the right
            time.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {v2LaunchConfig.pillars.map((p, i) => {
            const Icon = iconMap[p.icon] ?? Sparkles;
            return (
              <div
                key={p.title}
                className="v2-card-rays group relative overflow-hidden rounded-3xl border border-border bg-card/85 p-7 shadow-soft backdrop-blur transition hover:-translate-y-1 hover:shadow-elevated"
              >
                <div
                  className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full opacity-40 blur-3xl transition group-hover:opacity-90"
                  style={{
                    background:
                      "radial-gradient(circle, color-mix(in oklab, var(--ai) 40%, transparent), transparent 70%)",
                  }}
                />
                <div className="relative">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-ai/25 bg-ai-soft text-ai">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className="mt-5 text-[22px] font-semibold tracking-tight text-foreground">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{p.copy}</p>
                  <svg
                    viewBox="0 0 100 6"
                    preserveAspectRatio="none"
                    className="mt-5 h-1.5 w-full"
                    aria-hidden
                  >
                    <line
                      x1="0"
                      y1="3"
                      x2="100"
                      y2="3"
                      stroke="var(--ai)"
                      strokeOpacity="0.45"
                      strokeWidth="0.6"
                      strokeLinecap="round"
                      className="v2-flow"
                    />
                  </svg>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ============== INTERACTIVE DEMO ============== */}
      <section className="relative mx-auto max-w-[1240px] px-6 pb-28">
        <InteractiveDemo />
      </section>

      {/* ============== WHAT MAKES V2 DIFFERENT ============== */}
      <section className="relative mx-auto max-w-[1240px] px-6 pb-28">
        <div className="text-center">
          <span className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-ai">
            The upgrade
          </span>
          <h2 className="mt-3 text-[34px] font-semibold tracking-[-0.018em] text-foreground md:text-[48px]">
            What Makes V2 Different
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[14.5px] text-muted-foreground">
            Six fundamental upgrades that change how your dealership runs.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {v2LaunchConfig.featureCards.map((card, i) => {
            const Icon = iconMap[card.icon] ?? Sparkles;
            return (
              <div
                key={card.title}
                className="v2-card-rays group relative overflow-hidden rounded-2xl border border-border bg-card/85 p-6 shadow-soft backdrop-blur transition hover:-translate-y-1 hover:shadow-elevated"
              >
                <svg
                  viewBox="0 0 100 6"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-x-0 top-0 h-1.5 w-full"
                  aria-hidden
                >
                  <line
                    x1="0"
                    y1="3"
                    x2="100"
                    y2="3"
                    stroke="var(--ai)"
                    strokeOpacity="0.5"
                    strokeWidth="0.6"
                    strokeLinecap="round"
                    className="v2-flow"
                  />
                </svg>
                <div className="relative">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ai-soft text-ai">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="font-mono text-[10.5px] tabular-nums text-muted-foreground">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-5 text-[16px] font-semibold tracking-tight text-foreground">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                    {card.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ============== WHY V2 MATTERS (churn reduction) ============== */}
      <section className="relative mx-auto max-w-[1240px] px-6 pb-28">
        <div className="text-center">
          <span className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-ai">
            Why this matters now
          </span>
          <h2 className="mt-3 text-[34px] font-semibold tracking-[-0.018em] text-foreground md:text-[48px]">
            Why V2 Matters
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
            Dealers do not need more software. They need a system that responds faster, misses less,
            works smarter, and helps their team close more of the opportunities they already have.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {whyCards.map((c, i) => {
            const Icon = c.icon;
            return (
              <div
                key={c.label}
                className="group relative overflow-hidden rounded-2xl border border-border bg-card/85 p-6 shadow-soft backdrop-blur transition hover:-translate-y-1 hover:shadow-elevated"
              >
                <div
                  className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-30 blur-2xl transition group-hover:opacity-80"
                  style={{ background: "radial-gradient(circle, var(--ai-soft), transparent 70%)" }}
                />
                <div className="relative">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ai-soft text-ai">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="font-mono text-[10.5px] tabular-nums text-muted-foreground">
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[15px] font-semibold tracking-tight text-foreground">
                    {c.label}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                    {c.copy}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ============== FOUNDER MESSAGE ============== */}
      <section id="preview" className="relative px-6 py-28">
        <div className="v2-stage-dark relative mx-auto max-w-[1240px] overflow-hidden rounded-[36px] p-8 md:p-14">
          <div className="pointer-events-none absolute inset-0 v2-datalines opacity-30" />
          <div className="relative grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.22em] text-white/85 backdrop-blur">
                <Sparkles className="h-3 w-3" />A Message From the Founder
              </span>
              <h2 className="mt-4 text-[32px] font-semibold tracking-[-0.018em] text-white md:text-[44px]">
                Built with dealers.
                <br />
                Built for what's next.
              </h2>
              <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-white/70">
                Drivee AI V2 is not just a product upgrade. It is a new standard for how dealerships
                connect, convert, and grow — shaped by thousands of hours of real dealer
                conversations.
              </p>
              <div className="mt-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-ai to-bot text-[12px] font-semibold text-white">
                  DV
                </div>
                <div>
                  <div className="text-[13px] font-semibold text-white">Drivee Founders</div>
                  <div className="text-[11.5px] text-white/60">Drivee AI</div>
                </div>
              </div>
            </div>

            <div className="v2-glow-border group relative aspect-video overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/5 via-white/[0.03] to-transparent shadow-elevated">
              <div
                className="pointer-events-none absolute inset-0 opacity-90"
                style={{
                  background:
                    "radial-gradient(circle at 50% 40%, color-mix(in oklab, var(--ai) 35%, transparent), transparent 65%)",
                }}
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 opacity-70"
                style={{
                  background:
                    "linear-gradient(180deg, transparent, color-mix(in oklab, var(--bot) 25%, transparent))",
                }}
              />
              <button
                className="absolute inset-0 flex items-center justify-center"
                aria-label="Play founder keynote"
              >
                <span className="v2-pulse-ring relative flex h-24 w-24 items-center justify-center rounded-full bg-white text-foreground shadow-elevated transition group-hover:scale-105">
                  <Play className="relative h-9 w-9 translate-x-0.5" fill="currentColor" />
                </span>
              </button>
              <div className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-white/80 backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-ai" />
                Founder Keynote
              </div>
              <div className="absolute bottom-5 left-5 text-[12px] font-medium text-white/80">
                Drivee AI V2 — first look
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============== EARLY ACCESS PRE-SELL ============== */}
      <section className="relative mx-auto max-w-[1240px] px-6 pb-28">
        <div className="v2-glow-border relative overflow-hidden rounded-[32px] border border-border bg-card p-8 shadow-elevated md:p-14">
          <div className="pointer-events-none absolute inset-0 v2-aurora opacity-90" />
          <div className="pointer-events-none absolute inset-0 v2-datalines opacity-50" />

          <div className="relative grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ai/40 bg-background/80 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.22em] text-ai backdrop-blur">
                <Sparkles className="h-3 w-3" />
                Limited Early Access
              </span>
              <h2 className="mt-5 text-[32px] font-semibold tracking-[-0.018em] text-foreground md:text-[44px]">
                Early Access Is
                <br />
                Opening Soon
              </h2>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
                A limited group of Drivee dealers will get first access to V2 before the full
                rollout. Reserve your seat and shape what comes next.
              </p>

              <ul className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {earlyBenefits.map((b) => {
                  const Icon = b.icon;
                  return (
                    <li
                      key={b.label}
                      className="flex items-center gap-2.5 rounded-xl border border-border bg-background/70 px-3 py-2.5 text-[13px] font-medium text-foreground backdrop-blur"
                    >
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-ai-soft text-ai">
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      {b.label}
                    </li>
                  );
                })}
              </ul>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setEaOpen(true)}
                  className="v2-cta-glow group inline-flex items-center gap-2 rounded-md bg-foreground px-6 py-3 text-[14px] font-semibold text-background"
                >
                  Request Early Access
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </button>
                <button
                  onClick={openBooking}
                  className="v2-cta-glow inline-flex items-center gap-2 rounded-md border border-border bg-card/80 px-6 py-3 text-[14px] font-semibold text-foreground backdrop-blur"
                >
                  <CalendarDays className="h-3.5 w-3.5" />
                  Book Private Walkthrough
                </button>
              </div>
            </div>

            {/* Waitlist visual */}
            <div className="v2-glass relative overflow-hidden rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="ai-dot" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-foreground">
                    Early access seats
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-ai/30 bg-ai-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ai">
                  <Clock className="h-3 w-3" />
                  Live
                </span>
              </div>

              <div className="mt-5 flex items-baseline gap-2">
                <span className="font-mono text-[42px] font-semibold tabular-nums text-foreground md:text-[56px]">
                  {remaining}
                </span>
                <span className="text-[13px] text-muted-foreground">seats left</span>
              </div>
              <div className="mt-1 font-mono text-[11.5px] tabular-nums text-muted-foreground">
                {claimed} of {seats} claimed
              </div>

              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-ai to-bot transition-all duration-700"
                  style={{ width: `${claimedPct}%` }}
                />
              </div>

              <div className="mt-5 space-y-2 border-t border-border pt-4">
                {[
                  "Hand-picked rooftops",
                  "First-look at V2 agents",
                  "Direct line to product team",
                ].map((t) => (
                  <div key={t} className="flex items-center gap-2 text-[12.5px] text-foreground">
                    <CheckCircle2 className="h-3.5 w-3.5 text-ai" />
                    {t}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <EarlyAccessDialog open={eaOpen} onOpenChange={setEaOpen} />
    </main>
  );
}
