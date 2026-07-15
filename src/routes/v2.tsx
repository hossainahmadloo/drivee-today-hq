import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Sparkles,
  ArrowRight,
  Play,
  SlidersHorizontal,
  Bot,
  Users,
  MessageCircle,
  CalendarDays,
  ArrowLeft,
  Workflow,
  Zap,
  Brain,
  type LucideIcon,
} from "lucide-react";
import { v2LaunchConfig } from "@/lib/v2-launch-config";
import { Countdown } from "@/components/v2/countdown";
import { EarlyAccessDialog } from "@/components/v2/early-access-dialog";
import { HappenedLastNight } from "@/components/v2/timeline";
import { AiOrb } from "@/components/v2/ai-orb";
import { InteractiveDemo } from "@/components/v2/interactive-demo";

export const Route = createFileRoute("/v2")({
  head: () => ({
    meta: [
      { title: "A New Era in Dealership AI — Drivee AI V2" },
      {
        name: "description",
        content:
          "Faster. Smarter. More Intelligent. Drivee AI V2 helps dealerships respond instantly, understand every customer, and turn more conversations into appointments — 24/7.",
      },
      { property: "og:title", content: "A New Era in Dealership AI — Drivee AI V2" },
      {
        property: "og:description",
        content: "Be one of the first dealers to experience Drivee AI V2.",
      },
    ],
  }),
  component: V2LaunchPage,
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

function V2LaunchPage() {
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

  return (
    <main className="relative overflow-hidden">
      {/* Cinematic launch backdrop */}
      <div className="pointer-events-none absolute inset-0 v2-stage" />
      <div className="pointer-events-none absolute inset-0 v2-aurora opacity-70" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[70vh] v2-speedlines" />

      {/* Top nav */}
      <div className="relative mx-auto max-w-[1240px] px-6 pt-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="h-3 w-3" />
          Back to dashboard
        </Link>
      </div>

      {/* ============== HERO ============== */}
      <section className="relative mx-auto grid min-h-[88vh] max-w-[1240px] items-center gap-10 px-6 pb-24 pt-10 lg:grid-cols-[1.05fr_1fr]">
        {/* Left — launch copy */}
        <div className="relative z-10 text-center lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-ai/40 bg-background/80 px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.18em] text-ai shadow-glow backdrop-blur">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ai opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-ai" />
            </span>
            {v2LaunchConfig.badge}
          </span>

          <h1 className="mt-6 text-[44px] font-semibold leading-[1.02] tracking-[-0.02em] text-foreground md:text-[68px] lg:text-[76px]">
            A New Era in
            <br />
            <span className="bg-gradient-to-r from-foreground via-foreground to-ai bg-clip-text text-transparent">
              Dealership AI
            </span>
            <br />
            Is Here
          </h1>

          <p className="mt-5 text-[16px] font-semibold tracking-tight text-foreground md:text-[20px]">
            {v2LaunchConfig.launchTagline}
          </p>
          <p className="mx-auto mt-3 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground md:text-[15.5px] lg:mx-0">
            {v2LaunchConfig.launchSubtitle}
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <button
              onClick={() => setEaOpen(true)}
              className="v2-cta-glow group inline-flex items-center gap-2 rounded-md bg-foreground px-6 py-3 text-[14px] font-semibold text-background"
            >
              Request Early Access
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </button>
            <a
              href="#preview"
              className="v2-cta-glow inline-flex items-center gap-2 rounded-md border border-border bg-card/80 px-6 py-3 text-[14px] font-semibold text-foreground backdrop-blur"
            >
              <Play className="h-3.5 w-3.5" />
              Watch Launch Preview
            </a>
          </div>

          <p className="mt-5 text-[12px] italic text-muted-foreground">
            {v2LaunchConfig.trustLine}
          </p>
        </div>

        {/* Right — AI core */}
        <div className="relative">
          <AiOrb />
        </div>
      </section>

      {/* ============== COUNTDOWN ============== */}
      <section className="relative mx-auto max-w-[1240px] px-6">
        <div className="v2-glow-border v2-glass relative overflow-hidden rounded-3xl p-6 md:p-8">
          <div className="pointer-events-none absolute inset-0 v2-aurora opacity-50" />
          <div className="relative flex flex-col items-center gap-4 text-center md:flex-row md:justify-between md:text-left">
            <div>
              <div className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-ai">
                V2 Launch Countdown
              </div>
              <div className="mt-1 text-[20px] font-semibold tracking-tight text-foreground md:text-[24px]">
                The next era arrives in
              </div>
            </div>
            <Countdown date={v2LaunchConfig.launchDate} size="lg" />
          </div>
        </div>
      </section>

      {/* ============== AI-FIRST DEALERSHIP ============== */}
      <section className="relative mx-auto max-w-[1240px] px-6 py-28">
        <div className="text-center">
          <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-ai">
            What V2 unlocks
          </span>
          <h2 className="mt-3 text-[32px] font-semibold tracking-[-0.015em] text-foreground md:text-[44px]">
            Built for the AI-First Dealership
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
            Drivee AI V2 is designed for the next generation of dealerships, where AI responds
            instantly, humans stay in control, and every lead gets the right follow-up at the right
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
                    <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-ai/25 bg-ai-soft text-ai">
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

      {/* ============== FOUNDER KEYNOTE ============== */}
      <section id="preview" className="relative px-6 py-28">
        <div className="v2-stage-dark relative mx-auto max-w-[1240px] overflow-hidden rounded-[36px] p-8 md:p-14">
          <div className="pointer-events-none absolute inset-0 v2-datalines opacity-30" />
          <div className="relative text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.2em] text-white/85 backdrop-blur">
              <Sparkles className="h-3 w-3" />
              Founder Keynote
            </span>
            <h2 className="mt-4 text-[32px] font-semibold tracking-[-0.015em] text-white md:text-[44px]">
              The V2 Launch Message
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-[15px] leading-relaxed text-white/70">
              A founder-led reveal of what changed, why we rebuilt the system, and what dealers can
              expect next.
            </p>
          </div>

          <div className="mx-auto mt-10 max-w-4xl">
            <div className="v2-glow-border group relative aspect-video overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/5 via-white/[0.03] to-transparent shadow-elevated">
              {/* stage lighting */}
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

      {/* ============== "LAST NIGHT" TIMELINE ============== */}
      <section className="relative mx-auto max-w-[1240px] px-6 pb-28">
        <div className="text-center">
          <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-ai">
            A real night, a real lead
          </span>
          <h2 className="mt-3 text-[28px] font-semibold tracking-[-0.015em] text-foreground md:text-[40px]">
            While Your Team Was Offline,
            <br className="hidden md:block" />{" "}
            <span className="bg-gradient-to-r from-foreground to-ai bg-clip-text text-transparent">
              Drivee AI Was Working
            </span>
          </h2>
        </div>
        <div className="mt-10">
          <HappenedLastNight />
        </div>
        <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-border bg-card/80 p-5 text-center backdrop-blur">
          <p className="text-[14px] font-medium text-foreground">
            One lead. One conversation. One appointment your team did not have to chase.
          </p>
        </div>
      </section>

      {/* ============== WHAT MAKES V2 DIFFERENT ============== */}
      <section className="relative mx-auto max-w-[1240px] px-6 py-28">
        <div className="text-center">
          <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-ai">
            The upgrade
          </span>
          <h2 className="mt-3 text-[32px] font-semibold tracking-[-0.015em] text-foreground md:text-[44px]">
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
                <div
                  className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-25 blur-2xl transition group-hover:opacity-80"
                  style={{ background: "radial-gradient(circle, var(--ai-soft), transparent 70%)" }}
                />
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
                    <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-ai-soft text-ai">
                      <span className="absolute inset-0 rounded-xl bg-ai/10 blur-md opacity-0 transition group-hover:opacity-100" />
                      <Icon className="relative h-4.5 w-4.5" />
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

      {/* ============== EARLY ACCESS CTA ============== */}
      <section className="relative mx-auto max-w-[1240px] px-6 pb-28">
        <div className="v2-glow-border relative overflow-hidden rounded-[32px] border border-border bg-card p-8 shadow-elevated md:p-14">
          <div className="pointer-events-none absolute inset-0 v2-aurora opacity-90" />
          <div className="pointer-events-none absolute inset-0 v2-datalines opacity-50" />

          <div className="relative mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ai/40 bg-background/80 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.2em] text-ai backdrop-blur">
              <Sparkles className="h-3 w-3" />
              Limited Early Access
            </span>
            <h2 className="mt-5 text-[30px] font-semibold tracking-[-0.015em] text-foreground md:text-[42px]">
              Early Access Is Opening Soon
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
              A limited group of Drivee dealers will get first access to V2 before the full release.
            </p>

            {/* Waitlist counter */}
            <div className="v2-glass mx-auto mt-7 max-w-md rounded-2xl p-5">
              <div className="flex items-baseline justify-between">
                <div className="flex items-center gap-2">
                  <span className="ai-dot" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-foreground">
                    Early access seats
                  </span>
                </div>
                <span className="font-mono text-[12px] tabular-nums text-muted-foreground">
                  {claimed} / {seats} claimed
                </span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-ai to-bot transition-all duration-700"
                  style={{ width: `${claimedPct}%` }}
                />
              </div>
              <div className="mt-2 text-[11.5px] text-muted-foreground">
                Only <span className="font-semibold text-foreground">{remaining} seats</span>{" "}
                remaining
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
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
        </div>
      </section>

      <EarlyAccessDialog open={eaOpen} onOpenChange={setEaOpen} />
    </main>
  );
}
