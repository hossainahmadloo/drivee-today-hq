import { motion } from "framer-motion";
import { Sparkles, ArrowRight } from "lucide-react";
import { useRole } from "./role-context";
import { DriveeBot } from "./drivee-bot";

function greet() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

type Brief = {
  headline: string;
  highlights: { label: string; tone: "ai" | "warning" | "success" | "muted" }[];
  body: string;
  cta: string;
};

const briefs: Record<"bdc" | "manager" | "owner", Brief> = {
  bdc: {
    headline: "Your morning is in good shape.",
    highlights: [
      { label: "6 priority replies", tone: "ai" },
      { label: "2 hot overnight leads", tone: "warning" },
      { label: "Lighter than yesterday", tone: "success" },
    ],
    body: "The assistant reviewed 47 conversations overnight, drafted 6 replies, and surfaced the leads most likely to book today. You can clear the queue before lunch.",
    cta: "Start my day",
  },
  manager: {
    headline: "Two interventions worth your time.",
    highlights: [
      { label: "Tony — 3 SLA breaches", tone: "warning" },
      { label: "Marcus ahead of pace", tone: "success" },
      { label: "2 appts need confirm", tone: "ai" },
    ],
    body: "The assistant scanned the team's morning activity. Coaching and confirmation are the two highest-leverage moves before noon.",
    cta: "Start my day",
  },
  owner: {
    headline: "Store is steady, with one signal to investigate.",
    highlights: [
      { label: "Health 86", tone: "success" },
      { label: "Cars.com −14%", tone: "warning" },
      { label: "F-150 stock low", tone: "ai" },
    ],
    body: "The assistant analyzed yesterday's funnel and source mix. Revenue pace is on plan; one source is underperforming and worth a closer look.",
    cta: "Start my day",
  },
};

const toneClass: Record<Brief["highlights"][number]["tone"], string> = {
  ai: "bg-ai-soft text-ai ring-ai/20",
  warning: "bg-warning/15 text-warning ring-warning/25",
  success: "bg-success/12 text-success ring-success/25",
  muted: "bg-muted text-muted-foreground ring-border",
};

export function Greeting() {
  const { role, name } = useRole();
  const brief = briefs[role];
  const now = new Date();
  const stamp = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  return (
    <motion.section
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="ai-rail relative rounded-2xl border border-border bg-card p-6 pl-20 shadow-soft"
    >
      {/* Assistant mascot sits on top of the card border, top-left */}
      <div className="pointer-events-none absolute -left-3 -top-7 select-none" aria-hidden>
        <DriveeBot size={64} variant="bot-solid" mood="thinking" interactive title="Assistant" />
      </div>

      <div className="flex items-start justify-between gap-6">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            <span className="ai-dot" aria-hidden />
            <span className="text-ai">Command briefing</span>
            <span className="text-border">·</span>
            <span>Updated {stamp}</span>
          </div>

          <div>
            <h1 className="text-[26px] font-semibold tracking-tight text-foreground">
              {greet()}, {name}.
            </h1>
            <p className="mt-1 text-[15px] font-medium text-foreground/85">{brief.headline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {brief.highlights.map((h) => (
              <span
                key={h.label}
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${toneClass[h.tone]}`}
              >
                {h.label}
              </span>
            ))}
          </div>

          <p className="max-w-[72ch] text-[13px] leading-relaxed text-muted-foreground">
            {brief.body}
          </p>
        </div>

        <div className="hidden shrink-0 sm:flex sm:flex-col sm:items-end sm:gap-1.5">
          <button className="group inline-flex items-center gap-2 rounded-lg bg-ai px-4 py-2.5 text-[13px] font-semibold text-ai-foreground shadow-elevated transition-opacity hover:opacity-95">
            <Sparkles className="h-3.5 w-3.5" />
            {brief.cta}
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
          <button className="text-[11px] font-medium text-muted-foreground hover:text-foreground">
            Clear priority queue
          </button>
        </div>
      </div>
    </motion.section>
  );
}
