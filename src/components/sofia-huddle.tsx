import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Coffee, Smile, Flame, Sparkles, Send, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRole } from "./role-context";
import { sofiaStore, useSofia } from "@/lib/sofia-store";
import { DriveeBot } from "./drivee-bot";

/* --------------------------- time-of-day config --------------------------- */

type Phase = "morning" | "afternoon" | "evening";

function phaseFor(d: Date): Phase {
  const h = d.getHours();
  if (h < 12) return "morning";
  if (h < 18) return "afternoon";
  return "evening";
}

const PHASE_COPY: Record<Phase, { greet: string; headline: string; sub: string }> = {
  morning: {
    greet: "Good morning",
    headline: "Your day is already moving.",
    sub: "Sofia kept your leads warm overnight and found your best first move.",
  },
  afternoon: {
    greet: "Good afternoon",
    headline: "You're on pace — let's stay sharp.",
    sub: "A few conversations need a nudge before the day winds down.",
  },
  evening: {
    greet: "Good evening",
    headline: "Let's close the loop before the day ends.",
    sub: "A quick sweep before close keeps tomorrow light.",
  },
};

/* Background scenes per time of day — full-bleed, no card, ambient. */
function PhaseBackground({ phase }: { phase: Phase }) {
  if (phase === "morning") {
    return (
      <>
        {/* warm sunrise wash */}
        <div className="absolute inset-0 bg-gradient-to-b from-amber-50 via-rose-50/70 to-background dark:from-amber-500/10 dark:via-rose-500/5 dark:to-transparent" />
        {/* sun glow */}
        <motion.div
          aria-hidden
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-40 right-[8%] h-[520px] w-[520px] rounded-full bg-gradient-radial from-amber-200/70 via-amber-100/40 to-transparent blur-3xl dark:from-amber-400/20 dark:via-amber-400/5"
          style={{
            background:
              "radial-gradient(closest-side, rgba(253,224,170,0.85), rgba(253,224,170,0.25), transparent)",
          }}
        />
        {/* violet halo */}
        <motion.div
          aria-hidden
          animate={{ opacity: [0.45, 0.7, 0.45] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
          className="absolute -left-32 top-20 h-[420px] w-[420px] rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(closest-side, rgba(196,181,253,0.55), rgba(196,181,253,0.15), transparent)",
          }}
        />
      </>
    );
  }
  if (phase === "afternoon") {
    return (
      <>
        <div className="absolute inset-0 bg-gradient-to-b from-sky-50 via-emerald-50/40 to-background dark:from-sky-500/10 dark:via-emerald-500/5 dark:to-transparent" />
        <motion.div
          aria-hidden
          animate={{ opacity: [0.5, 0.85, 0.5] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-32 right-[12%] h-[480px] w-[480px] rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(closest-side, rgba(186,230,253,0.7), rgba(186,230,253,0.2), transparent)",
          }}
        />
        <motion.div
          aria-hidden
          animate={{ opacity: [0.4, 0.65, 0.4] }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute -left-24 top-10 h-[400px] w-[400px] rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(closest-side, rgba(167,243,208,0.55), rgba(167,243,208,0.15), transparent)",
          }}
        />
      </>
    );
  }
  return (
    <>
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-100/60 via-violet-50/50 to-background dark:from-indigo-500/12 dark:via-violet-500/8 dark:to-transparent" />
      <motion.div
        aria-hidden
        animate={{ opacity: [0.45, 0.75, 0.45] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-32 right-[10%] h-[480px] w-[480px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(closest-side, rgba(196,181,253,0.6), rgba(196,181,253,0.18), transparent)",
        }}
      />
      <motion.div
        aria-hidden
        animate={{ opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute -left-32 top-10 h-[440px] w-[440px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(closest-side, rgba(165,180,252,0.55), rgba(165,180,252,0.15), transparent)",
        }}
      />
    </>
  );
}

/* ------------------------------ energy modes ------------------------------ */

type Energy = "warming" | "good" | "locked";

const ENERGY: Record<
  Energy,
  {
    label: string;
    Icon: typeof Coffee;
    accent: string;
    response: string;
    primary: string;
    secondary: string;
  }
> = {
  warming: {
    label: "Warming up",
    Icon: Coffee,
    accent: "text-amber-600 dark:text-amber-400",
    response:
      "Got it. We'll start with the easiest win. Marcus Johnson is finance-ready, asking about price, and has been waiting 23 minutes.",
    primary: "Open Marcus",
    secondary: "Start my queue",
  },
  good: {
    label: "Feeling good",
    Icon: Smile,
    accent: "text-emerald-600 dark:text-emerald-400",
    response:
      "Love it. You've already got momentum. Drivee protected 3 conversations overnight and found 2 customers most likely to book today.",
    primary: "Show my best leads",
    secondary: "Start my queue",
  },
  locked: {
    label: "Locked in",
    Icon: Flame,
    accent: "text-rose-600 dark:text-rose-400",
    response:
      "That's the energy. Let's clear the hot queue first. You have 2 high-intent customers waiting and 1 appointment that needs confirmation.",
    primary: "Clear hot queue",
    secondary: "View all priorities",
  },
};

const WIN_CHIPS = [
  "3 deals protected",
  "2 hot leads surfaced",
  "4-day booking streak",
  "12 appointments booked",
  "2× faster replies yesterday",
];

const SPARKS = [
  "Speed wins the lead before price enters the conversation.",
  "Start with the customer who is already leaning in.",
  "A reply in five minutes beats a perfect reply in an hour.",
];

const SUGGESTED_QUESTIONS = [
  "Who should I call first?",
  "Show my hot leads",
  "What did Drivee do overnight?",
  "What needs attention?",
];

function SofiaAvatar({ size = 40 }: { size?: number }) {
  return (
    <div
      aria-hidden
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-violet-500 via-fuchsia-500 to-amber-400 shadow-md ring-2 ring-white/70 dark:ring-white/10"
      style={{ width: size, height: size }}
    >
      <motion.span
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
        className="absolute inset-[2px] rounded-full bg-[conic-gradient(from_0deg,transparent,rgba(255,255,255,0.55),transparent_60%)] opacity-60"
      />
      <span
        className="relative font-semibold text-white drop-shadow-sm"
        style={{ fontSize: size * 0.4 }}
      >
        S
      </span>
    </div>
  );
}

/* ----------------------------- driving car ----------------------------- */

function DrivingCar() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute -top-16 left-0 right-0 h-16 overflow-visible"
    >
      {/* road dashes */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-foreground/15" />
      <motion.div
        className="absolute bottom-[3px] left-0 right-0 h-px"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, currentColor 0 10px, transparent 10px 20px)",
          color: "rgba(120,120,140,0.35)",
        }}
        animate={{ backgroundPositionX: ["0px", "-40px"] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
      />
      {/* mascot — matches the Drivee on top of the leads segments rail */}
      <motion.div
        className="absolute bottom-0"
        initial={{ x: "-12%" }}
        animate={{ x: ["-12%", "110%"] }}
        transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
      >
        <DriveeBot size={64} variant="bot-solid" mood="thinking" driveIn driveInFrom={105} />
      </motion.div>
    </div>
  );
}

/* ================================ component =============================== */

export function SofiaHuddle() {
  const { name } = useRole();
  const { dismissed, heroHidden, restoreNonce } = useSofia();
  const [phase, setPhase] = useState<Phase>(() => phaseFor(new Date()));
  const [energy, setEnergy] = useState<Energy | null>(null);
  const [draft, setDraft] = useState("");
  const heroRef = useRef<HTMLElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  const copy = PHASE_COPY[phase];
  const spark = useMemo(() => SPARKS[new Date().getDate() % SPARKS.length], []);
  const stamp = useMemo(
    () => new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
    [],
  );

  useEffect(() => {
    const id = setInterval(() => setPhase(phaseFor(new Date())), 5 * 60_000);
    return () => clearInterval(id);
  }, []);

  // Scroll-driven exit: hero fades + drifts up as the user scrolls, then is
  // permanently removed once they've scrolled past it. It does NOT come back
  // on scroll-up — the bottom HUD's Sofia pill reopens it as a drawer.
  useEffect(() => {
    if (heroHidden) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const el = heroRef.current;
      if (!el) return;
      const h = el.offsetHeight;
      const y = window.scrollY;
      const p = Math.min(1, Math.max(0, y / Math.max(1, h * 0.85)));
      setScrollProgress(p);
      sofiaStore.set({ collapsed: y > h * 0.35 });
      if (y >= h - 8) {
        // Fully scrolled past — unmount and compensate so nothing jumps.
        sofiaStore.set({ collapsed: true, heroHidden: true });
        window.scrollTo({ top: Math.max(0, y - h) });
      }
    };
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [heroHidden]);

  // When the bottom HUD's Sofia pill is clicked, the store bumps restoreNonce.
  // Bring the hero back in its original spot and scroll to the very top.
  useEffect(() => {
    if (restoreNonce === 0) return;
    setScrollProgress(0);
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }, [restoreNonce]);

  const onAsk = (q?: string) => {
    const text = (q ?? draft).trim();
    if (!text) return;
    setDraft("");
    setEnergy("good");
  };

  const dismissToBar = () => {
    // Manual minimize from the chat panel — same end state as scroll-past.
    sofiaStore.set({ drawerOpen: false, collapsed: true, heroHidden: true });
    window.scrollTo({ top: 0 });
  };

  if (dismissed) return null;

  const e = energy ? ENERGY[energy] : null;

  const Body = (
    <div className="mx-auto flex w-full max-w-[760px] flex-col items-center gap-7 text-center">
      {/* greeting line — mascot + name */}
      <div className="flex items-center justify-center gap-4">
        <DriveeBot size={56} variant="bot-solid" mood="happy" driveIn driveInFrom={120} />
        <h1 className="font-serif text-[44px] font-normal leading-none tracking-tight text-foreground sm:text-[56px]">
          {copy.greet}, {name}
        </h1>
      </div>

      {/* one-line insight (keeps the numbers, no card) */}
      <p className="max-w-[60ch] text-[14.5px] leading-relaxed text-muted-foreground">
        <span className="font-semibold text-rose-600 dark:text-rose-400">2 hot</span>,{" "}
        <span className="font-semibold text-amber-600 dark:text-amber-400">3 warm</span>,{" "}
        <span className="font-semibold text-emerald-600 dark:text-emerald-400">1 easy win</span>{" "}
        waiting · updated {stamp}
      </p>

      {/* centered ask input */}
      <form
        onSubmit={(ev) => {
          ev.preventDefault();
          onAsk();
        }}
        className="w-full"
      >
        <div className="flex flex-col gap-2 rounded-2xl bg-white/60 px-4 pt-4 pb-2 ring-1 ring-foreground/[0.08] backdrop-blur-md transition-shadow focus-within:ring-foreground/25 dark:bg-white/[0.04] dark:ring-white/10">
          <input
            value={draft}
            onChange={(ev) => setDraft(ev.target.value)}
            placeholder="Ask Sofia what to work next…"
            className="w-full bg-transparent text-left text-[15px] text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
          />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Sofia · ready
            </div>
            <div className="flex items-center gap-2">
              {(Object.keys(ENERGY) as Energy[]).map((k) => {
                const opt = ENERGY[k];
                const Icon = opt.Icon;
                const active = energy === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setEnergy(active ? null : k)}
                    title={opt.label}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[11.5px] font-medium transition-colors",
                      active
                        ? "border-foreground bg-foreground text-background"
                        : "border-foreground/15 bg-background/60 text-foreground/75 hover:text-foreground hover:border-foreground/35",
                    )}
                  >
                    <Icon className={cn("h-3.5 w-3.5", !active && opt.accent)} />
                    {opt.label}
                  </button>
                );
              })}
              <button
                type="submit"
                aria-label="Send"
                className="rounded-full bg-foreground p-1.5 text-background transition-opacity hover:opacity-90"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* energy response — appears inline once a mood is picked */}
      <AnimatePresence mode="wait">
        {e && (
          <motion.div
            key={energy}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.25 }}
            className="flex w-full flex-col items-center gap-3"
          >
            <p className="max-w-[58ch] text-[13.5px] leading-relaxed text-foreground/85">
              {e.response}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                className="group inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-1.5 text-[12.5px] font-semibold text-background transition-opacity hover:opacity-90"
              >
                {e.primary}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
              <button
                type="button"
                className="rounded-full bg-background/60 px-4 py-1.5 text-[12.5px] font-semibold text-foreground ring-1 ring-foreground/[0.1] hover:ring-foreground/30"
              >
                {e.secondary}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* suggested questions — minimal pill row */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => onAsk(q)}
            className="inline-flex items-center gap-1.5 rounded-full border border-foreground/12 bg-background/40 px-3 py-1 text-[12px] font-medium text-foreground/75 transition-colors hover:text-foreground hover:border-foreground/30"
          >
            <Sparkles className="h-3 w-3 text-violet-500/80" />
            {q}
          </button>
        ))}
      </div>

      {/* Drivee tip — promoted from the floating popup into the hero */}
      <div className="flex max-w-[60ch] flex-col items-center gap-1.5 rounded-xl border border-purple-200/50 bg-purple-50/70 px-4 py-2.5 backdrop-blur-sm dark:border-purple-800/40 dark:bg-purple-950/30">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-purple-700 dark:text-purple-300">
          ✦ Drivee Tip
        </div>
        <p className="text-[12.5px] leading-relaxed text-foreground/85">
          You close 2× faster when you reply within 5 min. Right now you're at 4m. Keep it up.
        </p>
        <p className="text-[11px] italic text-foreground/55">“{spark}”</p>
      </div>

      {/* dismiss to bar */}
      <button
        type="button"
        onClick={dismissToBar}
        aria-label="Minimize Sofia"
        className="absolute right-4 top-4 rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );

  return (
    <>
      {/* FULL-WIDTH IMMERSIVE HERO — fades + drifts up as the user scrolls,
          then is permanently unmounted. */}
      {!heroHidden && (
        <section ref={heroRef} className="relative overflow-hidden">
          <PhaseBackground phase={phase} />
          <div
            className="relative mx-auto flex w-full max-w-[1400px] flex-col justify-center px-6 pb-24 pt-10 sm:pt-14 min-h-[calc(100vh-72px)] will-change-transform"
            style={{
              opacity: 1 - scrollProgress * 1.05,
              transform: `translate3d(0, ${-scrollProgress * 60}px, 0)`,
            }}
          >
            {Body}
            <div className="pointer-events-none mt-10 hidden items-center justify-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-foreground/40 sm:flex">
              <span className="h-px w-8 bg-foreground/15" />
              Scroll for today's work
              <span className="h-px w-8 bg-foreground/15" />
            </div>
          </div>
          {/* long soft fade into page below */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-background"
          />
        </section>
      )}
    </>
  );
}

/* ------------------------------ chat panel ------------------------------ */

function SofiaChatPanel({
  name,
  energy,
  setEnergy,
  draft,
  setDraft,
  onAsk,
  onDismiss,
}: {
  name: string;
  energy: Energy | null;
  setEnergy: (e: Energy | null) => void;
  draft: string;
  setDraft: (s: string) => void;
  onAsk: (q?: string) => void;
  onDismiss: () => void;
}) {
  const e = energy ? ENERGY[energy] : null;

  return (
    <div className="relative flex flex-col gap-3 rounded-2xl bg-white/55 p-4 ring-1 ring-foreground/[0.06] backdrop-blur-md dark:bg-white/[0.04] dark:ring-white/10 sm:p-5">
      {/* Driving car animation across the top */}
      <DrivingCar />
      {/* header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <SofiaAvatar size={32} />
          <div className="leading-tight">
            <div className="text-[13px] font-semibold text-foreground">Sofia</div>
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
              AI co-pilot · ready
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Minimize Sofia to bottom bar"
          className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* opening message */}
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="max-w-[94%] rounded-2xl rounded-tl-sm bg-foreground/[0.05] px-3.5 py-2.5 text-[13px] leading-snug text-foreground"
      >
        Good morning, {name} ☀️ I kept an eye on your leads while you were away. You've got{" "}
        <span className="font-semibold text-rose-600 dark:text-rose-400">2 hot customers</span> back
        in the conversation,{" "}
        <span className="font-semibold text-amber-600 dark:text-amber-400">3 warm leads</span> ready
        for your touch, and{" "}
        <span className="font-semibold text-emerald-600 dark:text-emerald-400">one easy win</span>{" "}
        to start with.
      </motion.div>

      {!energy && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.15 }}
          className="max-w-[94%] rounded-2xl rounded-tl-sm bg-foreground/[0.05] px-3.5 py-2.5 text-[13px] font-medium text-foreground"
        >
          What's your energy today?
        </motion.div>
      )}

      {!energy && (
        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(ENERGY) as Energy[]).map((k) => {
            const opt = ENERGY[k];
            const Icon = opt.Icon;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setEnergy(k)}
                className="group flex flex-col items-center gap-1.5 rounded-xl bg-background/80 px-2 py-3 text-center ring-1 ring-foreground/[0.06] transition-all hover:-translate-y-0.5 hover:ring-foreground/30 hover:shadow-md"
              >
                <Icon
                  className={cn("h-5 w-5 transition-transform group-hover:scale-110", opt.accent)}
                />
                <span className="text-[12px] font-semibold text-foreground">{opt.label}</span>
              </button>
            );
          })}
        </div>
      )}

      <AnimatePresence mode="wait">
        {e && (
          <motion.div
            key={energy}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col gap-3"
          >
            <div className="ml-auto max-w-[80%] rounded-2xl rounded-tr-sm bg-foreground px-3 py-1.5 text-[12.5px] font-medium text-background">
              <span className="inline-flex items-center gap-1.5">
                <e.Icon className="h-3.5 w-3.5" />
                {e.label}
              </span>
            </div>
            <div className="max-w-[94%] rounded-2xl rounded-tl-sm bg-foreground/[0.05] px-3.5 py-2.5 text-[13px] leading-snug text-foreground">
              {e.response}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="group inline-flex items-center gap-1.5 rounded-lg bg-foreground px-3.5 py-2 text-[12.5px] font-semibold text-background transition-opacity hover:opacity-90"
              >
                {e.primary}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
              <button
                type="button"
                className="rounded-lg bg-background/80 px-3.5 py-2 text-[12.5px] font-semibold text-foreground ring-1 ring-foreground/[0.08] hover:bg-background"
              >
                {e.secondary}
              </button>
              <button
                type="button"
                onClick={() => setEnergy(null)}
                className="ml-auto text-[11.5px] font-medium text-muted-foreground hover:text-foreground"
              >
                Change mood
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-1 flex flex-wrap gap-1.5">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => onAsk(q)}
            className="rounded-full bg-background/70 px-2.5 py-1 text-[11.5px] font-medium text-foreground/75 ring-1 ring-foreground/[0.06] transition-colors hover:text-foreground hover:ring-foreground/30"
          >
            {q}
          </button>
        ))}
      </div>

      <form
        onSubmit={(ev) => {
          ev.preventDefault();
          onAsk();
        }}
        className="mt-1 flex items-center gap-2 rounded-xl bg-background/85 px-3 py-2 ring-1 ring-foreground/[0.08] focus-within:ring-foreground/30"
      >
        <Sparkles className="h-3.5 w-3.5 text-violet-500" />
        <input
          value={draft}
          onChange={(ev) => setDraft(ev.target.value)}
          placeholder="Ask Sofia what to work next…"
          className="min-w-0 flex-1 bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground/80 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Send"
          className="rounded-md bg-foreground px-2 py-1 text-background opacity-90 transition-opacity hover:opacity-100"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
