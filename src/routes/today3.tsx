import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowUp,
  Sparkles,
  Flame,
  MessageSquare,
  CalendarCheck,
  AlertTriangle,
  PenLine,
  Siren,
  Clock,
  CheckCircle2,
  Check,
  Star,
  Phone,
  UserCog,
  Moon,
  ArrowLeft,
  AlertCircle,
  Plus,
  X,
  LayoutDashboard,
  Calendar,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { BdcView } from "@/components/views/bdc-view";
import { DriveeBot } from "@/components/drivee-bot";

export const Route = createFileRoute("/today3")({
  head: () => ({
    meta: [
      { title: "Today · Drivee" },
      { name: "description", content: "Chat-native today page with Sofia." },
    ],
  }),
  component: Today3Page,
});

function getTimeBasedGreeting(name: string): string {
  const hour = new Date().getHours();
  const day = new Date().getDay(); // 0 = Sunday
  const isWeekend = day === 0 || day === 6;

  // Morning: 5am - 11:59am
  if (hour >= 5 && hour < 12) {
    const morningOptions = [
      `Morning ${name}`,
      `Rise and grind ${name}`,
      `Engines warm ${name}`,
      `Fresh leads ${name}`,
      `Pipeline looks juicy ${name}`,
      `New day ${name}`,
      `Best day yet ${name}`,
      `Deals brewing ${name}`,
      `Hot leads waiting ${name}`,
      `Sofia's ready ${name}`,
      hour < 8 ? `Early bird ${name}` : `Mid-morning momentum ${name}`,
    ];
    return morningOptions[Math.floor(Math.random() * morningOptions.length)];
  }

  // Lunch / Midday: 12pm - 1:59pm
  if (hour >= 12 && hour < 14) {
    const lunchOptions = [
      `Lunch deals ${name}`,
      `Midday check-in ${name}`,
      `Halfway there ${name}`,
      `Fuel up ${name}`,
      `Midday grind ${name}`,
      `Leads don't sleep ${name}`,
      `Sold any yet ${name}`,
    ];
    return lunchOptions[Math.floor(Math.random() * lunchOptions.length)];
  }

  // Afternoon: 2pm - 4:59pm
  if (hour >= 14 && hour < 17) {
    const afternoonOptions = [
      `Afternoon push ${name}`,
      `Close some deals ${name}`,
      `Beat the slump ${name}`,
      `Hustle time ${name}`,
      `Sign that deal ${name}`,
      `Power hour ${name}`,
      `Stay fired up ${name}`,
      `Almost there ${name}`,
    ];
    return afternoonOptions[Math.floor(Math.random() * afternoonOptions.length)];
  }

  // Evening: 5pm - 8:59pm
  if (hour >= 17 && hour < 21) {
    const eveningOptions = [
      `Strong finish ${name}`,
      `Evening hustle ${name}`,
      `Make it count ${name}`,
      `Finish line ${name}`,
      `One more deal ${name}`,
      `Golden hour ${name}`,
      `Evening shift ${name}`,
      `Work till close ${name}`,
      `Deals heating up ${name}`,
    ];
    return eveningOptions[Math.floor(Math.random() * eveningOptions.length)];
  }

  // Late night: 9pm - 4:59am
  const lateOptions = [
    `Night shift covered ${name}`,
    `After-hours mode ${name}`,
    `Recharge ${name}`,
    `Sofia never sleeps ${name}`,
    `Go rest ${name}`,
    `Sofia's on it ${name}`,
    `Rest up ${name}`,
    isWeekend ? `Weekend grind ${name}` : `Workday done ${name}`,
  ];
  return lateOptions[Math.floor(Math.random() * lateOptions.length)];
}

function getTimePhaseGradient(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 10) {
    // Sunrise — warm amber/rose
    return "from-amber-50 via-rose-50/70 to-background dark:from-amber-500/10 dark:via-rose-500/5 dark:to-transparent";
  }
  if (hour >= 10 && hour < 14) {
    // Midday — bright sky blue
    return "from-sky-50 via-blue-50/60 to-background dark:from-sky-500/8 dark:via-blue-500/4 dark:to-transparent";
  }
  if (hour >= 14 && hour < 17) {
    // Afternoon — warm golden
    return "from-amber-50/80 via-orange-50/50 to-background dark:from-amber-500/8 dark:via-orange-500/4 dark:to-transparent";
  }
  if (hour >= 17 && hour < 21) {
    // Evening — sunset purple/pink
    return "from-rose-50/70 via-purple-50/50 to-background dark:from-rose-500/8 dark:via-purple-500/5 dark:to-transparent";
  }
  // Late night — deep cool slate
  return "from-slate-100/40 via-slate-50/20 to-background dark:from-slate-500/5 dark:via-slate-500/3 dark:to-transparent";
}

function getTimePhaseHalo(): { right: string; left: string } {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 10) {
    return {
      right:
        "radial-gradient(closest-side, rgba(253,224,170,0.85), rgba(253,224,170,0.25), transparent)",
      left: "radial-gradient(closest-side, rgba(196,181,253,0.55), rgba(196,181,253,0.15), transparent)",
    };
  }
  if (hour >= 10 && hour < 14) {
    return {
      right:
        "radial-gradient(closest-side, rgba(186,230,253,0.7), rgba(186,230,253,0.2), transparent)",
      left: "radial-gradient(closest-side, rgba(147,197,253,0.5), rgba(147,197,253,0.12), transparent)",
    };
  }
  if (hour >= 14 && hour < 17) {
    return {
      right:
        "radial-gradient(closest-side, rgba(253,224,170,0.75), rgba(253,224,170,0.2), transparent)",
      left: "radial-gradient(closest-side, rgba(254,215,170,0.5), rgba(254,215,170,0.12), transparent)",
    };
  }
  if (hour >= 17 && hour < 21) {
    return {
      right:
        "radial-gradient(closest-side, rgba(253,186,186,0.7), rgba(253,186,186,0.2), transparent)",
      left: "radial-gradient(closest-side, rgba(196,181,253,0.5), rgba(196,181,253,0.12), transparent)",
    };
  }
  return {
    right:
      "radial-gradient(closest-side, rgba(148,163,184,0.4), rgba(148,163,184,0.1), transparent)",
    left: "radial-gradient(closest-side, rgba(148,163,184,0.25), rgba(148,163,184,0.06), transparent)",
  };
}

function greet(): string {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return "Good morning";
  if (h >= 12 && h < 17) return "Good afternoon";
  if (h >= 17 && h < 22) return "Good evening";
  return "Late night";
}

const PIXEL_CAR = "🚗";

// =================== Workflow types & data ===================

type WorkflowId = "full-day" | "hot" | "overnight" | "attention" | "confirm-appts";

type WorkflowMeta = {
  id: WorkflowId;
  prompt: string;
  shortLabel: string;
  totalItems: number;
};

const WORKFLOWS: Record<WorkflowId, WorkflowMeta> = {
  "full-day": {
    id: "full-day",
    prompt: "Show me my full day",
    shortLabel: "My day",
    totalItems: 1,
  },
  hot: { id: "hot", prompt: "Show my hot leads", shortLabel: "Hot leads", totalItems: 5 },
  overnight: {
    id: "overnight",
    prompt: "What did Drivee do overnight?",
    shortLabel: "Overnight",
    totalItems: 6,
  },
  attention: {
    id: "attention",
    prompt: "What needs attention?",
    shortLabel: "Attention",
    totalItems: 3,
  },
  "confirm-appts": {
    id: "confirm-appts",
    prompt: "Confirm today's appointments",
    shortLabel: "Confirm appts",
    totalItems: 4,
  },
};

const PROMPT_TO_WF: Record<string, WorkflowId> = {
  "Show me my full day": "full-day",
  "Show my hot leads": "hot",
  "What did Drivee do overnight?": "overnight",
  "What needs attention?": "attention",
  "Confirm today's appointments": "confirm-appts",
};

const QUICK_PROMPTS: WorkflowId[] = ["full-day", "hot", "overnight", "attention", "confirm-appts"];

// =================== Skills framework ===================

type SkillCategory = "core" | "outreach" | "analysis" | "execution";
type Skill = {
  id: WorkflowId;
  name: string;
  pillLabel: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  category: SkillCategory;
  badge?: "NEW" | "BETA" | null;
  position: number;
};

const SKILLS: Skill[] = [
  {
    id: "full-day",
    name: "Show me my full day",
    pillLabel: "My day",
    description:
      "See your complete workspace — impact, customers waiting, priority queue, and tasks.",
    icon: LayoutDashboard,
    category: "core",
    position: 1,
  },
  {
    id: "hot",
    name: "Show my hot leads",
    pillLabel: "Hot leads",
    description: "See your top 5 leads ranked by Drivee score and recency.",
    icon: Flame,
    category: "core",
    position: 2,
  },
  {
    id: "overnight",
    name: "What did Drivee do overnight?",
    pillLabel: "Overnight?",
    description: "Review the work Drivee handled while you were away.",
    icon: Moon,
    category: "analysis",
    position: 3,
  },
  {
    id: "attention",
    name: "What needs attention?",
    pillLabel: "Attention",
    description: "Customers waiting on promises Sofia made — clear them fast.",
    icon: AlertCircle,
    category: "core",
    position: 4,
  },
  {
    id: "confirm-appts",
    name: "Confirm today's appointments",
    pillLabel: "Confirm appts",
    description: "Sofia confirms each appointment for you — cuts no-shows 3×.",
    icon: CalendarCheck,
    category: "execution",
    badge: "NEW",
    position: 5,
  },
];

const CATEGORY_LABEL: Record<SkillCategory, string> = {
  core: "Core",
  execution: "Execution",
  outreach: "Outreach",
  analysis: "Analysis",
};

const COMING_SOON_SKILLS = [
  "Draft my follow-ups",
  "Coach me on a tough lead",
  "Show my Cars.com performance",
];

const MOODS = [
  {
    id: "warming-up" as const,
    emoji: "☕",
    label: "Warming up",
    placeholder: "Take it easy with me today",
  },
  {
    id: "feeling-good" as const,
    emoji: "😌",
    label: "Feeling good",
    placeholder: "Let's have a productive day",
  },
  {
    id: "locked-in" as const,
    emoji: "🔥",
    label: "Locked in",
    placeholder: "Ready to go — let's work fast",
  },
];
type MoodId = (typeof MOODS)[number]["id"];

type WorkflowState = {
  startedAt: number | null;
  completedAt: number | null;
  itemsCleared: string[];
  rating: number | null;
};
const blankWf = (): WorkflowState => ({
  startedAt: null,
  completedAt: null,
  itemsCleared: [],
  rating: null,
});

// ----- Workflow 1: Hot leads (5 cards) -----
type HotLead = {
  id: string;
  customerName: string;
  waitingFor: string;
  score: number;
  scoreBand: string;
  vehicle: string;
  contextTags: string[];
  messagePreview: string;
  actionLabel: string;
  borderColor: "amber" | "purple" | "emerald";
};
const HOT_LEADS: HotLead[] = [
  {
    id: "hl_1",
    customerName: "Marcus Johnson",
    waitingFor: "23 min waiting",
    score: 94,
    scoreBand: "HOT",
    vehicle: "2024 RAV4 Hybrid",
    contextTags: ["Returning visitor", "Pre-qualified"],
    messagePreview: "What's your best out-the-door price?",
    actionLabel: "Reply",
    borderColor: "amber",
  },
  {
    id: "hl_2",
    customerName: "Alex Romano",
    waitingFor: "2pm test drive",
    score: 89,
    scoreBand: "UNCONFIRMED",
    vehicle: "Tesla Model Y · Performance",
    contextTags: ["Test drove yesterday"],
    messagePreview: "Looking forward to coming in at 2pm tomorrow! Should I bring my license?",
    actionLabel: "Confirm",
    borderColor: "amber",
  },
  {
    id: "hl_3",
    customerName: "Sarah Chen",
    waitingFor: "9 min waiting",
    score: 94,
    scoreBand: "NEW REPLY",
    vehicle: "2024 Toyota RAV4 Hybrid · XLE",
    contextTags: ["Pre-approved", "Returning visitor 4×"],
    messagePreview:
      "Hi! Is the silver RAV4 Hybrid still available? Need the Carfax before I can decide tonight.",
    actionLabel: "Reply",
    borderColor: "purple",
  },
  {
    id: "hl_4",
    customerName: "Emily Rodriguez",
    waitingFor: "3 hr ago",
    score: 88,
    scoreBand: "APPT SET",
    vehicle: "2023 Chevy Equinox · LT",
    contextTags: ["Pre-approved", "Returning"],
    messagePreview: "Confirming my appointment for Saturday at 11am.",
    actionLabel: "Confirm appt",
    borderColor: "emerald",
  },
  {
    id: "hl_5",
    customerName: "Jordan Blake",
    waitingFor: "31 min ago",
    score: 86,
    scoreBand: "APPT SET",
    vehicle: "2024 Toyota RAV4 · Hybrid",
    contextTags: ["Confirmed appt"],
    messagePreview: "Looking forward to seeing the RAV4 tomorrow.",
    actionLabel: "View",
    borderColor: "emerald",
  },
];

// ----- Workflow 3: Overnight (events + Got it) -----
type OvernightEvent = { id: string; icon: string; title: string; detail: string };
const OVERNIGHT_EVENTS: OvernightEvent[] = [
  {
    id: "ev_1",
    icon: "💬",
    title: "Replied to 23 inbound messages",
    detail: "Maintained <5 min response time on each",
  },
  {
    id: "ev_2",
    icon: "📅",
    title: "Confirmed 4 upcoming appointments",
    detail: "Jordan Blake, Lena Park, Hana Suzuki, +1",
  },
  {
    id: "ev_3",
    icon: "⚠️",
    title: "Flagged 4 leads going cold",
    detail: "Brian Liu, Olivia Bennett, Megan Clark, Carlos Mendez",
  },
  {
    id: "ev_4",
    icon: "✨",
    title: "Drafted 6 replies pending your review",
    detail: "Marcus, Sarah Chen, Priya Patel, +3",
  },
  {
    id: "ev_5",
    icon: "🚨",
    title: "Escalated 1 customer for immediate attention",
    detail: "Robert Kinsley, Audi Q7, 2h 47m waiting",
  },
  {
    id: "ev_6",
    icon: "🌙",
    title: "Sent 3 nurture cadence messages",
    detail: "Maintained engagement during off-hours",
  },
];

// ----- Workflow 4: Customers waiting (3 cards) -----
type CustomerWaiting = {
  id: string;
  customerName: string;
  vehicle: string;
  status: "AT RISK" | "DUE SOON";
  promiseType: string;
  promisedAtMinutesAgo: number;
  slaMinutes: number;
  customerQuote: string;
  sofiaPromise: string;
  borderColor: "rose" | "amber";
};
const CUSTOMERS_WAITING: CustomerWaiting[] = [
  {
    id: "cw_1",
    customerName: "Robert Kinsley",
    vehicle: "2025 Audi Q7",
    status: "AT RISK",
    promiseType: "Manager callback",
    promisedAtMinutesAgo: 167,
    slaMinutes: 60,
    customerQuote:
      "Very disappointed with the delivery process. Vehicle had scratches on the hood and nobody told me about them before the test drive...",
    sofiaPromise: "I'll have a manager call you within the hour",
    borderColor: "rose",
  },
  {
    id: "cw_2",
    customerName: "Sarah Chen",
    vehicle: "2024 Toyota RAV4 Hybrid",
    status: "AT RISK",
    promiseType: "Carfax",
    promisedAtMinutesAgo: 243,
    slaMinutes: 15,
    customerQuote:
      "Hi! Is the silver RAV4 Hybrid still available? Need the Carfax before I can decide tonight.",
    sofiaPromise: "I'll send the Carfax over in the next 15 minutes",
    borderColor: "rose",
  },
  {
    id: "cw_3",
    customerName: "Monica Ellis",
    vehicle: "2025 Honda CR-V",
    status: "DUE SOON",
    promiseType: "Trade-in worksheet",
    promisedAtMinutesAgo: 38,
    slaMinutes: 60,
    customerQuote:
      "Worst car buying experience ever. Was pressured into add-ons I didn't want. Finance department was unprofessional...",
    sofiaPromise: "Let me get the trade-in worksheet from finance — back to you within the hour",
    borderColor: "amber",
  },
];

// ----- Per-workflow next-step suggestions -----
const NEXT_STEPS: Record<WorkflowId, WorkflowId[]> = {
  "full-day": ["hot", "attention"],
  hot: ["attention", "overnight"],
  overnight: ["attention", "hot"],
  attention: ["hot", "overnight"],
  "confirm-appts": ["hot", "attention"],
};

// =================== Free-text fallback (kept from Pass 1) ===================

type ConvoMessage = { id: string; userText: string; openingText: string };

function StreamingText({ text, onDone }: { text: string; onDone?: () => void }) {
  const reduced = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const [shown, setShown] = useState(reduced ? text : "");
  useEffect(() => {
    if (reduced) {
      onDone?.();
      return;
    }
    const words = text.split(" ");
    let i = 0;
    const id = setInterval(() => {
      i++;
      setShown(words.slice(0, i).join(" "));
      if (i >= words.length) {
        clearInterval(id);
        onDone?.();
      }
    }, 45);
    return () => clearInterval(id);
  }, [text, reduced, onDone]);
  return <span>{shown}</span>;
}

// =================== Workflow surface components ===================

function ProgressBar({ cleared, total }: { cleared: number; total: number }) {
  const pct = total === 0 ? 0 : Math.round((cleared / total) * 100);
  const done = cleared >= total;
  return (
    <div className="text-right">
      <div
        className={cn(
          "text-[13px] font-mono tabular-nums",
          done ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground",
        )}
      >
        {done ? (
          <span className="inline-flex items-center gap-1">
            <Check className="h-3 w-3" /> Done
          </span>
        ) : (
          `${cleared}/${total} cleared`
        )}
      </div>
      <div className="w-32 h-1 bg-muted rounded-full mt-1.5 overflow-hidden">
        <div
          className="h-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function StarRating({ value, onChange }: { value: number | null; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  const active = hover || value || 0;
  return (
    <div className="flex items-center justify-center gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
          className="p-1 transition-transform hover:scale-110"
          aria-label={`Rate ${n} stars`}
        >
          <Star
            className={cn(
              "h-6 w-6 transition-colors",
              n <= active ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30",
            )}
          />
        </button>
      ))}
    </div>
  );
}

function NextStepPills({ from, onPick }: { from: WorkflowId; onPick: (w: WorkflowId) => void }) {
  const options = NEXT_STEPS[from];
  return (
    <div className="flex flex-wrap justify-center gap-2 mt-3">
      {options.map((wid) => {
        const w = WORKFLOWS[wid];
        return (
          <button
            key={wid}
            onClick={() => onPick(wid)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-card border border-border/60 hover:border-purple-300 hover:bg-purple-50/40 dark:hover:bg-purple-950/30 cursor-pointer transition-all text-[13px]"
          >
            <Sparkles className="h-3 w-3 text-purple-500" />
            <span>{w.shortLabel}</span>
            {wid !== "overnight" && <span className="text-muted-foreground">· {w.totalItems}</span>}
          </button>
        );
      })}
    </div>
  );
}

function CompletionScreen({
  workflowId,
  state,
  onRate,
  onJump,
  onBackToSofia,
  onReset,
}: {
  workflowId: WorkflowId;
  state: WorkflowState;
  onRate: (n: number) => void;
  onJump: (w: WorkflowId) => void;
  onBackToSofia: () => void;
  onReset: () => void;
}) {
  const reduced = useReducedMotion();
  const meta = WORKFLOWS[workflowId];

  // Compute display stats
  const elapsedMs = (state.completedAt ?? Date.now()) - (state.startedAt ?? Date.now());
  const minutes = Math.max(1, Math.floor(elapsedMs / 60000));
  const seconds = Math.max(0, Math.floor((elapsedMs % 60000) / 1000));
  const timeLabel = `${minutes}m ${seconds}s`;

  const subline =
    workflowId === "overnight"
      ? "Got it — overnight summary reviewed."
      : workflowId === "hot"
        ? `You cleared ${meta.totalItems} hot leads in ${timeLabel}.`
        : `You cleared ${meta.totalItems} customers waiting in ${timeLabel}.`;

  const stats =
    workflowId === "overnight"
      ? [
          { label: "Replies handled", value: "23" },
          { label: "Time saved", value: "~2h" },
          { label: "Inbox state", value: "At zero" },
        ]
      : [
          { label: "Time taken", value: timeLabel },
          { label: "Compared to usual", value: "2× faster", tone: "up" as const },
          { label: "Customers helped", value: String(meta.totalItems) },
        ];

  return (
    <div className="max-w-2xl mx-auto px-6 mt-8 text-center">
      <motion.div
        initial={reduced ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
        animate={reduced ? { scale: 1, opacity: 1 } : { scale: [0, 1.1, 1], opacity: 1 }}
        transition={{ duration: reduced ? 0 : 0.4, times: [0, 0.7, 1] }}
        className="flex justify-center mb-4"
      >
        <CheckCircle2 className="h-12 w-12 text-emerald-500" />
      </motion.div>

      <motion.h2
        initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduced ? 0 : 0.1, duration: 0.2 }}
        className="text-3xl font-semibold text-foreground"
      >
        Done!
      </motion.h2>
      <motion.p
        initial={reduced ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduced ? 0 : 0.2, duration: 0.2 }}
        className="text-[14px] text-muted-foreground mt-2 mb-6"
      >
        {subline}
      </motion.p>

      <motion.div
        initial={reduced ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduced ? 0 : 0.3, duration: 0.2 }}
        className="grid grid-cols-3 gap-4 mt-6 mb-8 bg-card border border-border/60 rounded-xl p-4"
      >
        {stats.map((s) => (
          <div key={s.label}>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
              {s.label}
            </div>
            <div
              className={cn(
                "text-xl font-semibold",
                "tone" in s && s.tone === "up"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-foreground",
              )}
            >
              {"tone" in s && s.tone === "up" && <span className="mr-1">↑</span>}
              {s.value}
            </div>
          </div>
        ))}
      </motion.div>

      <motion.div
        initial={reduced ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduced ? 0 : 0.5, duration: 0.2 }}
      >
        <div className="text-[14px] text-foreground mb-3">Want to keep the momentum going?</div>
        <NextStepPills from={workflowId} onPick={onJump} />
      </motion.div>

      <motion.div
        initial={reduced ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduced ? 0 : 0.7, duration: 0.2 }}
        className="mt-8 pt-6 border-t border-border/40"
      >
        <div className="text-[13px] text-muted-foreground mb-2">Was this workflow helpful?</div>
        <StarRating value={state.rating} onChange={onRate} />
        {state.rating !== null && (
          <div className="text-[12px] text-muted-foreground mt-2">
            Thanks — we'll learn from this.
          </div>
        )}
      </motion.div>

      <div className="mt-6 flex items-center justify-center gap-4">
        <button
          onClick={onBackToSofia}
          className="text-[12px] text-muted-foreground hover:text-foreground"
        >
          Back to Sofia ↑
        </button>
        <span className="text-muted-foreground/40">·</span>
        <button
          onClick={onReset}
          className="text-[12px] text-muted-foreground hover:text-foreground"
        >
          Start over
        </button>
      </div>
    </div>
  );
}

// ---------- Per-workflow item card components ----------

function ClearedBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
      <Check className="h-3 w-3" /> Cleared
    </span>
  );
}
function ResolvedBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
      <Check className="h-3 w-3" /> Resolved
    </span>
  );
}

function HotLeadCard({
  lead,
  cleared,
  onClear,
}: {
  lead: HotLead;
  cleared: boolean;
  onClear: () => void;
}) {
  const borderClass =
    lead.borderColor === "amber"
      ? "border-l-amber-500"
      : lead.borderColor === "purple"
        ? "border-l-purple-500"
        : "border-l-emerald-500";
  const bandClass =
    lead.scoreBand === "HOT" || lead.scoreBand === "UNCONFIRMED"
      ? "bg-amber-100 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200"
      : lead.scoreBand === "NEW REPLY"
        ? "bg-purple-100 dark:bg-purple-950/40 text-purple-900 dark:text-purple-200"
        : "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200";

  return (
    <motion.div
      animate={{ opacity: cleared ? 0.5 : 1 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "bg-card border border-border/60 border-l-4 rounded-xl p-4 hover:shadow-sm transition-all",
        borderClass,
      )}
    >
      <div className="flex items-start justify-between gap-3 mb-1">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-[14px]">{lead.customerName}</span>
            <span className="text-[12px] text-muted-foreground">· {lead.waitingFor}</span>
            <span
              className={cn(
                "text-[10px] font-bold tracking-wider px-1.5 py-0.5 rounded",
                bandClass,
              )}
            >
              {lead.scoreBand} {lead.score}
            </span>
          </div>
          <div className="text-[12px] text-muted-foreground mt-0.5">
            {lead.vehicle} · {lead.contextTags.join(" · ")}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {cleared ? (
            <ClearedBadge />
          ) : (
            <button
              onClick={onClear}
              className="text-xs px-3 py-1.5 rounded-md font-medium bg-foreground text-background hover:opacity-90"
            >
              {lead.actionLabel} →
            </button>
          )}
        </div>
      </div>
      <div className="text-[12px] italic text-foreground/80 truncate mt-2">
        "{lead.messagePreview}"
      </div>
    </motion.div>
  );
}

function OvernightEventRow({ ev }: { ev: OvernightEvent }) {
  return (
    <div className="bg-card border border-border/60 rounded-lg px-4 py-3 flex items-start gap-3">
      <div className="text-base shrink-0">{ev.icon}</div>
      <div className="min-w-0 flex-1">
        <div className="text-[14px] font-medium text-foreground">{ev.title}</div>
        <div className="text-[12px] text-muted-foreground mt-0.5">{ev.detail}</div>
      </div>
    </div>
  );
}

function CustomerWaitingCardFull({
  item,
  cleared,
  onClear,
}: {
  item: CustomerWaiting;
  cleared: boolean;
  onClear: (verb: string) => void;
}) {
  const overdue = item.promisedAtMinutesAgo > item.slaMinutes;
  const ratio = Math.min(2, item.promisedAtMinutesAgo / item.slaMinutes);
  const fillWidth = `${Math.min(100, ratio * 100)}%`;
  const fillColor = overdue ? "bg-rose-500" : ratio > 0.6 ? "bg-amber-500" : "bg-emerald-500";
  const borderClass = item.borderColor === "rose" ? "border-l-rose-500" : "border-l-amber-500";
  const statusColor =
    item.status === "AT RISK"
      ? "bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300"
      : "bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300";

  const formatAgo = (m: number) => {
    if (m < 60) return `${m}m ago`;
    return `${Math.floor(m / 60)}h ${m % 60}m ago`;
  };

  return (
    <motion.div
      animate={{ opacity: cleared ? 0.5 : 1 }}
      transition={{ duration: 0.3 }}
      className={cn("bg-card border border-border/60 border-l-4 rounded-xl p-5", borderClass)}
    >
      <div className="flex items-start justify-between mb-1">
        <div>
          <div className="text-base font-semibold">{item.customerName}</div>
          <div className="text-[12px] text-muted-foreground">{item.vehicle}</div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "text-[10px] font-bold tracking-wider px-2 py-0.5 rounded uppercase",
              statusColor,
            )}
          >
            {item.status}
          </span>
          {cleared && <ResolvedBadge />}
        </div>
      </div>
      <div className="mt-3 mb-1">
        <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
          <div
            className={cn("h-full transition-all duration-300", fillColor)}
            style={{ width: fillWidth }}
          />
        </div>
      </div>
      <div className="text-[11px] text-muted-foreground flex items-center gap-1 mb-3">
        <Clock className="h-3 w-3" /> {formatAgo(item.promisedAtMinutesAgo)} · SLA {item.slaMinutes}
        m
      </div>
      <div className="bg-muted/40 dark:bg-muted/20 rounded-md px-3 py-2 mb-3 text-[13px] italic text-foreground/85 leading-relaxed">
        "{item.customerQuote}"
      </div>
      <div className="text-[12px] text-foreground/80 mb-4">
        <span className="text-purple-700 dark:text-purple-400 font-medium">Sofia promised:</span> "
        {item.sofiaPromise}" · {formatAgo(item.promisedAtMinutesAgo)}
      </div>
      {!cleared && (
        <>
          <div className="text-[11px] text-muted-foreground mb-2">Suggested actions:</div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onClear("Customer covered")}
              className="inline-flex items-center gap-1.5 bg-foreground text-background px-3 py-2 rounded-md text-[13px] font-medium"
            >
              <Phone className="h-3.5 w-3.5" /> Call {item.customerName.split(" ")[0]} directly
            </button>
            <button
              onClick={() => onClear("Draft sent")}
              className="inline-flex items-center gap-1.5 bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-md text-[13px] font-medium"
            >
              <MessageSquare className="h-3.5 w-3.5" /> View AI-drafted apology
            </button>
            <button
              onClick={() => onClear("Handed off")}
              className="inline-flex items-center gap-1.5 bg-transparent border border-border/60 text-foreground hover:bg-accent/40 px-3 py-2 rounded-md text-[13px]"
            >
              <UserCog className="h-3.5 w-3.5" /> Reassign to manager
            </button>
            <button
              onClick={() => onClear("Cleared")}
              className="inline-flex items-center gap-1.5 bg-transparent border border-border/60 text-foreground hover:bg-accent/40 px-3 py-2 rounded-md text-[13px]"
            >
              <Check className="h-3.5 w-3.5" /> Mark resolved
            </button>
          </div>
        </>
      )}
    </motion.div>
  );
}

// =================== Workflow surface (main router) ===================

function WorkflowSurface({
  workflowId,
  state,
  onClearItem,
  onUncomplete,
  onComplete,
  onJump,
  onRate,
  onBackToSofia,
  onReset,
}: {
  workflowId: WorkflowId;
  state: WorkflowState;
  onClearItem: (itemId: string) => void;
  onUncomplete: () => void;
  onComplete: () => void;
  onJump: (w: WorkflowId) => void;
  onRate: (n: number) => void;
  onBackToSofia: () => void;
  onReset: () => void;
}) {
  const meta = WORKFLOWS[workflowId];
  const cleared = state.itemsCleared.length;
  const total = meta.totalItems;
  const isComplete = !!state.completedAt;

  // hide progress for overnight and full-day (single item / review-only)
  const showProgress = workflowId !== "overnight" && workflowId !== "full-day";

  // headers
  const headerByWf: Record<WorkflowId, { title: string; subline: string }> = {
    "full-day": {
      title: "Your full day",
      subline: "Everything that matters today — impact, customers waiting, queue, and tasks.",
    },
    hot: {
      title: "Your hot leads · 5",
      subline: "Ranked by Drivee score. Start anywhere — scan and act.",
    },
    overnight: {
      title: "Overnight summary",
      subline: "Between 9pm and 8am, I handled the overnight inbox so you didn't have to.",
    },
    attention: {
      title: "Customers waiting on you · 3",
      subline:
        "Three customers are waiting on promises I made. Robert has been waiting almost 3 hours — start there.",
    },
    "confirm-appts": {
      title: "Confirm today's appointments · 4",
      subline: "Sofia will confirm each one for you. Coming in the next pass.",
    },
  };
  const h = headerByWf[workflowId];

  const handleClear = (itemId: string, toastMsg?: string) => {
    if (toastMsg) toast(toastMsg);
    onClearItem(itemId);
    // if this clear completes the workflow
    const willBe = state.itemsCleared.includes(itemId) ? cleared : cleared + 1;
    if (willBe >= total) {
      setTimeout(onComplete, 350);
    }
  };

  return (
    <section className="pb-24">
      <div className="max-w-4xl mx-auto px-6 pt-8 pb-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-2xl font-semibold text-foreground">{h.title}</h2>
          <p className="text-[14px] text-muted-foreground mt-1">{h.subline}</p>
        </div>
        {showProgress && <ProgressBar cleared={cleared} total={total} />}
      </div>

      {isComplete ? (
        <CompletionScreen
          workflowId={workflowId}
          state={state}
          onRate={onRate}
          onJump={onJump}
          onBackToSofia={onBackToSofia}
          onReset={onReset}
        />
      ) : (
        <div
          className={`${workflowId === "full-day" ? "max-w-[1400px]" : "max-w-4xl"} mx-auto px-6 mt-6`}
        >
          {workflowId === "full-day" && <BdcView />}

          {workflowId === "hot" && (
            <div className="space-y-3">
              {HOT_LEADS.map((l) => (
                <HotLeadCard
                  key={l.id}
                  lead={l}
                  cleared={state.itemsCleared.includes(l.id)}
                  onClear={() =>
                    handleClear(
                      l.id,
                      l.actionLabel === "Reply"
                        ? "Reply sent"
                        : l.actionLabel === "Confirm"
                          ? "Booked"
                          : l.actionLabel === "Confirm appt"
                            ? "Appt locked"
                            : "Nice work",
                    )
                  }
                />
              ))}
            </div>
          )}

          {workflowId === "overnight" && (
            <>
              <div className="space-y-3 max-w-3xl mx-auto">
                {OVERNIGHT_EVENTS.map((ev) => (
                  <OvernightEventRow key={ev.id} ev={ev} />
                ))}
              </div>
              <div className="max-w-3xl mx-auto px-6 mt-8 text-center">
                <div className="flex justify-center mb-3">
                  <Sparkles className="h-6 w-6 text-purple-500" />
                </div>
                <div className="text-[14px] text-foreground italic">
                  Your inbox is at zero. Ready when you are.
                </div>
                <button
                  onClick={() => {
                    // mark all events cleared then complete
                    OVERNIGHT_EVENTS.forEach((ev) => onClearItem(ev.id));
                    setTimeout(onComplete, 200);
                  }}
                  className="inline-flex items-center gap-1.5 mt-4 px-4 py-2 rounded-md bg-foreground text-background text-sm font-medium"
                >
                  Got it — what's next? →
                </button>
              </div>
            </>
          )}

          {workflowId === "attention" && (
            <div className="space-y-4">
              {CUSTOMERS_WAITING.map((c) => (
                <CustomerWaitingCardFull
                  key={c.id}
                  item={c}
                  cleared={state.itemsCleared.includes(c.id)}
                  onClear={(toastMsg) => handleClear(c.id, toastMsg)}
                />
              ))}
            </div>
          )}

          {workflowId === "confirm-appts" && (
            <div className="bg-card border border-border/60 border-dashed rounded-xl p-8 text-center">
              <div className="flex justify-center mb-3">
                <CalendarCheck className="h-8 w-8 text-purple-500" />
              </div>
              <div className="text-[15px] font-medium text-foreground mb-1">
                Sofia will confirm each appointment for you
              </div>
              <div className="text-[13px] text-muted-foreground max-w-md mx-auto">
                Batch-confirm flow ships in the next pass. For now, this skill is wired up so you
                can see how new skills appear in the lineup.
              </div>
              <button
                onClick={() => {
                  // mark all as cleared then complete
                  ["a1", "a2", "a3", "a4"].forEach((id) => onClearItem(id));
                  setTimeout(onComplete, 200);
                }}
                className="inline-flex items-center gap-1.5 mt-5 px-4 py-2 rounded-md bg-foreground text-background text-sm font-medium"
              >
                Mark all 4 confirmed →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Hidden helper to silence unused warning if future use needed */}
      <span className="hidden" aria-hidden onClick={onUncomplete} />
    </section>
  );
}

// =================== Top pill bar ===================

function NewBadge({ inline = false }: { inline?: boolean }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      animate={reduced ? undefined : { opacity: [0.85, 1, 0.85] }}
      transition={reduced ? undefined : { duration: 2, repeat: Infinity }}
      className={cn(
        "rounded-full bg-purple-600 text-white font-bold uppercase tracking-wide",
        inline ? "ml-1.5 px-1.5 py-0.5 text-[9px]" : "ml-1 px-1.5 py-0.5 text-[9px]",
      )}
    >
      NEW
    </motion.span>
  );
}

function TopPills({
  active,
  states,
  onPick,
  onOpenMoreSkills,
}: {
  active: WorkflowId | null;
  states: Record<WorkflowId, WorkflowState>;
  onPick: (w: WorkflowId) => void;
  onOpenMoreSkills: () => void;
}) {
  const reduced = useReducedMotion();
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: reduced ? 0 : 0.4 } },
  };
  const pillVariants = {
    hidden: { opacity: 0, y: -8 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: reduced ? 0 : 0.4,
        delay: reduced ? 0 : 0.2 + i * 0.12,
        ease: "easeOut" as const,
      },
    }),
  };
  const totalPills = SKILLS.length + 1; // + more skills
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="sticky top-0 z-30 bg-background/85 backdrop-blur-md border-b border-border/40"
    >
      <div className="max-w-5xl mx-auto px-6 py-3 flex items-center gap-2 overflow-x-auto">
        {SKILLS.map((skill, i) => {
          const w = WORKFLOWS[skill.id];
          const st = states[skill.id];
          const remaining = w.totalItems - st.itemsCleared.length;
          const done = !!st.completedAt;
          const isActive = active === skill.id;
          const Icon = skill.icon;
          return (
            <motion.button
              key={skill.id}
              custom={i}
              variants={pillVariants}
              initial="hidden"
              animate={
                isActive && !reduced
                  ? {
                      opacity: 1,
                      y: 0,
                      scale: [1, 1.04, 1],
                      transition: {
                        duration: 0.4,
                        delay: 0.2 + i * 0.12,
                        ease: "easeOut",
                        scale: {
                          delay: 0.2 + (totalPills - 1) * 0.12 + 0.4,
                          duration: 0.24,
                          times: [0, 0.5, 1],
                        },
                      },
                    }
                  : "visible"
              }
              onClick={() => onPick(skill.id)}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border whitespace-nowrap text-[13px] transition-colors",
                isActive
                  ? "bg-purple-100 dark:bg-purple-950/60 border-purple-300 dark:border-purple-700 text-purple-900 dark:text-purple-100 font-medium"
                  : "bg-card border-border/60 hover:border-border hover:bg-accent/40 text-foreground",
              )}
            >
              <Icon
                className={cn(
                  "h-3 w-3",
                  isActive ? "text-purple-600 dark:text-purple-400" : "text-purple-500",
                )}
              />
              <span>{skill.pillLabel}</span>
              {skill.id !== "overnight" &&
                (done ? (
                  <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <span className="text-muted-foreground">· {remaining}</span>
                ))}
              {skill.id === "overnight" && done && (
                <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
              )}
              {skill.badge === "NEW" && <NewBadge />}
            </motion.button>
          );
        })}
        <motion.button
          custom={SKILLS.length}
          variants={pillVariants}
          initial="hidden"
          animate="visible"
          onClick={onOpenMoreSkills}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-dashed border-border/60 text-muted-foreground hover:border-foreground/30 hover:text-foreground whitespace-nowrap text-[13px] transition-colors"
        >
          <Plus className="h-3 w-3" />
          <span>More skills</span>
        </motion.button>
      </div>
    </motion.div>
  );
}

function MoreSkillsPanel({
  open,
  onClose,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (w: WorkflowId) => void;
}) {
  const reduced = useReducedMotion();
  const grouped = useMemo(() => {
    const order: SkillCategory[] = ["core", "execution", "outreach", "analysis"];
    return order
      .map((cat) => ({ cat, items: SKILLS.filter((s) => s.category === cat) }))
      .filter((g) => g.items.length > 0);
  }, []);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="mss-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-[1px]"
          />
          <motion.aside
            key="mss-panel"
            initial={reduced ? { opacity: 1 } : { x: "100%" }}
            animate={reduced ? { opacity: 1 } : { x: 0 }}
            exit={reduced ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: reduced ? 0 : 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-y-0 right-0 z-50 w-[480px] max-w-[90vw] bg-background border-l border-border/60 shadow-xl flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-border/40">
              <div className="text-lg font-semibold text-foreground">Sofia's skills</div>
              <button
                onClick={onClose}
                aria-label="Close"
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <p className="text-[13px] text-muted-foreground leading-relaxed mb-6">
                Sofia's skills grow over time as we ship new capabilities. Click any skill to use it
                now, or browse what's available.
              </p>
              {grouped.map(({ cat, items }) => (
                <div key={cat} className="mb-6">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">
                    {CATEGORY_LABEL[cat]}
                  </div>
                  <div className="space-y-1">
                    {items.map((s) => {
                      const Icon = s.icon;
                      return (
                        <button
                          key={s.id}
                          onClick={() => {
                            onPick(s.id);
                            onClose();
                          }}
                          className="w-full text-left flex items-start gap-3 py-3 px-3 rounded-lg hover:bg-accent/40 transition-colors"
                        >
                          <Icon className="h-4 w-4 text-purple-500 mt-0.5 shrink-0" />
                          <div className="min-w-0">
                            <div className="text-[14px] font-medium text-foreground flex items-center">
                              {s.name}
                              {s.badge === "NEW" && <NewBadge inline />}
                            </div>
                            <div className="text-[12px] text-muted-foreground mt-0.5 leading-relaxed">
                              {s.description}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              <div className="mt-8 pt-5 border-t border-border/40">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">
                  Coming soon
                </div>
                <div className="space-y-1.5 opacity-70">
                  {COMING_SOON_SKILLS.map((label) => (
                    <div
                      key={label}
                      className="text-[12px] text-muted-foreground flex items-center gap-2"
                    >
                      <span className="text-purple-400">✦</span>
                      <span>{label}</span>
                      <span className="text-muted-foreground/60">(next release)</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

// =================== Page ===================

type HeroState = "expanded" | "collapsed";

// Skill-specific thinking text (3 variations each)
const THINKING_TEXTS: Record<WorkflowId | "freetext", string[][]> = {
  hot: [
    [
      "Pulling your top leads...",
      "Scoring by intent velocity...",
      "Filtering for hot status...",
      "Five leads stand out. Here they are.",
    ],
    [
      "Scanning recent activity...",
      "Identifying high-intent signals...",
      "Ranking by Drivee score...",
      "Found five worth your attention.",
    ],
    [
      "Looking at engagement patterns...",
      "Pulling leads showing real buying signals...",
      "Sorting by recency and score...",
      "Here are your hottest five.",
    ],
  ],
  overnight: [
    [
      "Replaying the overnight inbox...",
      "Counting handled messages and drafts...",
      "Tagging anything that needs your eyes...",
      "Here's the recap.",
    ],
    [
      "Reviewing what happened between 9pm and 8am...",
      "Tallying messages, drafts, and escalations...",
      "Marking what you should look at first...",
      "Got the summary ready.",
    ],
    [
      "Scanning overnight activity...",
      "Summarizing what I handled for you...",
      "Flagging anything you should know about...",
      "Recap is ready.",
    ],
  ],
  attention: [
    [
      "Checking promises I made today...",
      "Measuring time elapsed against SLA...",
      "Flagging customers waiting too long...",
      "Three customers need you now.",
    ],
    [
      "Scanning open handoffs...",
      "Checking which ones are slipping...",
      "Sorting by urgency...",
      "Three customers are waiting on you.",
    ],
    [
      "Reviewing pending commitments...",
      "Identifying at-risk situations...",
      "Prioritizing by how long they've waited...",
      "Here are the three that need attention.",
    ],
  ],
  "confirm-appts": [
    [
      "Pulling today's appointment list...",
      "Checking confirmation status...",
      "Identifying which still need outreach...",
      "Four appointments — one isn't confirmed yet.",
    ],
    [
      "Looking at today's schedule...",
      "Cross-referencing customer responses...",
      "Flagging unconfirmed slots...",
      "Here's the confirmation status.",
    ],
    [
      "Scanning today's bookings...",
      "Verifying who's confirmed...",
      "Spotting who hasn't replied yet...",
      "Got it. Here are your appointments.",
    ],
  ],
  "full-day": [
    [
      "Pulling together your full day...",
      "Loading impact metrics and queue...",
      "Organizing customers waiting...",
      "Here's everything at a glance.",
    ],
    [
      "Gathering today's data...",
      "Reviewing your impact so far...",
      "Lining up your queue and tasks...",
      "Got your full picture ready.",
    ],
    [
      "Compiling your overview...",
      "Pulling priority queue and customer waiting...",
      "Adding today's appointments and tasks...",
      "Your dashboard is ready.",
    ],
  ],
  freetext: [
    [
      "Reading your question...",
      "Checking what I can help with...",
      "Sorry — I'm still learning custom questions...",
      "Here's what I can do for you.",
    ],
  ],
};

function ThinkingStep({ text, reduced }: { text: string; reduced: boolean }) {
  const [shown, setShown] = useState(reduced ? text : "");
  useEffect(() => {
    if (reduced) return;
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setShown(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, 25);
    return () => clearInterval(id);
  }, [text, reduced]);
  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduced ? 0 : 0.2 }}
      className="relative flex items-start gap-3 py-3 pl-8"
    >
      {/* dot on the timeline */}
      <span className="absolute left-[12px] top-[18px] h-2 w-2 -translate-x-1/2 rounded-full bg-purple-500 dark:bg-purple-400" />
      <span className="text-[15px] text-foreground/85 leading-relaxed font-normal">{shown}</span>
    </motion.div>
  );
}

function ThinkingSurface({
  lines,
  reduced,
  onDone,
}: {
  lines: string[];
  reduced: boolean;
  onDone: () => void;
}) {
  const [visibleCount, setVisibleCount] = useState(reduced ? lines.length : 0);

  useEffect(() => {
    if (reduced) {
      const t = setTimeout(onDone, 1000);
      return () => clearTimeout(t);
    }
    const stepDelay = 800; // ms between steps
    const initialDelay = 200; // before first step
    const timeouts: ReturnType<typeof setTimeout>[] = [];
    for (let i = 0; i < lines.length; i++) {
      timeouts.push(setTimeout(() => setVisibleCount(i + 1), initialDelay + i * stepDelay));
    }
    const totalShownAt = initialDelay + (lines.length - 1) * stepDelay + 600;
    const doneAt = totalShownAt + 200; // brief pause then cross-fade
    timeouts.push(setTimeout(onDone, doneAt));
    return () => timeouts.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.2 }}
      className="max-w-3xl mx-auto px-6 py-12"
    >
      <div className="relative pl-0">
        {/* Sofia avatar */}
        <motion.div
          animate={reduced ? undefined : { opacity: [0.85, 1, 0.85] }}
          transition={reduced ? undefined : { duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          className="h-8 w-8 rounded-full bg-purple-100 dark:bg-purple-950/40 flex items-center justify-center text-sm shadow-sm mb-3"
          aria-hidden
        >
          {PIXEL_CAR}
        </motion.div>

        {/* Vertical timeline + steps */}
        <div className="relative">
          <motion.span
            aria-hidden
            className="absolute left-[12px] top-3 w-[1.5px] bg-purple-300/60 dark:bg-purple-700/40"
            initial={reduced ? { height: visibleCount > 0 ? "100%" : 0 } : { height: 0 }}
            animate={{
              height:
                visibleCount === 0 ? 0 : `calc(${(visibleCount / lines.length) * 100}% - 12px)`,
            }}
            transition={{ duration: reduced ? 0 : 0.2, ease: "easeOut" }}
          />
          {lines.slice(0, visibleCount).map((t, i) => (
            <ThinkingStep key={i} text={t} reduced={reduced} />
          ))}
        </div>
      </div>
      <span className="sr-only">Sofia is thinking</span>
    </motion.div>
  );
}

function Today3Page() {
  const [input, setInput] = useState("");
  const [convo, setConvo] = useState<ConvoMessage[]>([]);
  const [thinking, setThinking] = useState(false);
  const [heroState, setHeroState] = useState<HeroState>("expanded");
  const [resummoned, setResummoned] = useState(false);
  const [activeWorkflow, setActiveWorkflow] = useState<WorkflowId | null>(null);
  const [workflowStates, setWorkflowStates] = useState<Record<WorkflowId, WorkflowState>>({
    "full-day": blankWf(),
    hot: blankWf(),
    overnight: blankWf(),
    attention: blankWf(),
    "confirm-appts": blankWf(),
  });
  const [moodChipsVisible, setMoodChipsVisible] = useState(true);
  const [selectedMood, setSelectedMood] = useState<MoodId | null>(null);
  const [moreSkillsPanelOpen, setMoreSkillsPanelOpen] = useState(false);
  const [thinkingFor, setThinkingFor] = useState<{
    wid: WorkflowId | null;
    lines: string[];
  } | null>(null);

  const taRef = useRef<HTMLTextAreaElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  // Avoid SSR/CSR mismatch: greeting & background depend on the current hour.
  // Render a stable placeholder on the server, swap to the time-aware
  // values after mount on the client.
  const [greeting, setGreeting] = useState<string>("Good morning Sarah! Coffee and Leads?");
  const [phaseGradient, setPhaseGradient] = useState<string>(
    "from-amber-50 via-rose-50/70 to-background dark:from-amber-500/10 dark:via-rose-500/5 dark:to-transparent",
  );
  const [rightHalo, setRightHalo] = useState<string>(
    "radial-gradient(closest-side, rgba(253,224,170,0.85), rgba(253,224,170,0.25), transparent)",
  );
  const [leftHalo, setLeftHalo] = useState<string>(
    "radial-gradient(closest-side, rgba(196,181,253,0.55), rgba(196,181,253,0.15), transparent)",
  );
  useEffect(() => {
    setGreeting(getTimeBasedGreeting("Sarah"));
    setPhaseGradient(getTimePhaseGradient());
    const halos = getTimePhaseHalo();
    setRightHalo(halos.right);
    setLeftHalo(halos.left);
  }, []);

  const stamp = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  // No localStorage persistence: every page load starts at fresh hero (Change 6).

  const collapseHero = useCallback(() => {
    setHeroState("collapsed");
    setResummoned(false);
  }, []);

  const retireMoodChips = useCallback(() => {
    setMoodChipsVisible((v) => (v ? false : v));
  }, []);

  const expandHero = useCallback(() => {
    setHeroState("expanded");
    setResummoned(true);
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    });
  }, [reduced]);

  // Scroll-to-collapse trigger removed: hero collapses only via explicit user action.

  // ----- workflow handlers -----
  const openWorkflow = useCallback(
    (wid: WorkflowId, opts?: { withThinking?: boolean }) => {
      const withThinking = opts?.withThinking ?? heroState === "expanded";
      setActiveWorkflow(wid);
      setConvo([]); // workflow takes over the conversation surface
      retireMoodChips();
      setWorkflowStates((prev) => {
        const cur = prev[wid];
        // If revisiting a completed workflow, leave as-is. Otherwise stamp startedAt.
        if (cur.startedAt || cur.completedAt) return prev;
        return { ...prev, [wid]: { ...cur, startedAt: Date.now() } };
      });
      if (withThinking) {
        const variations = THINKING_TEXTS[wid];
        const lines = variations[Math.floor(Math.random() * variations.length)];
        setThinkingFor({ wid, lines });
      } else {
        setThinkingFor(null);
      }
      if (heroState === "expanded") collapseHero();
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      }, 80);
    },
    [heroState, collapseHero, reduced, retireMoodChips],
  );

  const clearItem = useCallback((wid: WorkflowId, itemId: string) => {
    setWorkflowStates((prev) => {
      const cur = prev[wid];
      if (cur.itemsCleared.includes(itemId)) return prev;
      return { ...prev, [wid]: { ...cur, itemsCleared: [...cur.itemsCleared, itemId] } };
    });
  }, []);

  const completeWorkflow = useCallback((wid: WorkflowId) => {
    setWorkflowStates((prev) => {
      const cur = prev[wid];
      if (cur.completedAt) return prev;
      return { ...prev, [wid]: { ...cur, completedAt: Date.now() } };
    });
  }, []);

  const rateWorkflow = useCallback((wid: WorkflowId, n: number) => {
    setWorkflowStates((prev) => ({ ...prev, [wid]: { ...prev[wid], rating: n } }));
  }, []);

  const resetWorkflow = useCallback((wid: WorkflowId) => {
    setWorkflowStates((prev) => ({ ...prev, [wid]: { ...blankWf(), startedAt: Date.now() } }));
  }, []);

  // ----- free-text submission -----
  const submitFreeText = useCallback(
    (label: string) => {
      // try matching to a known workflow
      const wid = PROMPT_TO_WF[label];
      if (wid) {
        openWorkflow(wid, { withThinking: true });
        return;
      }
      // free-text fallback: play generic thinking, then show convo fallback
      retireMoodChips();
      setActiveWorkflow(null);
      setThinkingFor({ wid: null, lines: THINKING_TEXTS.freetext[0] });
      setConvo([
        {
          id: `${Date.now()}-${Math.random()}`,
          userText: label,
          openingText:
            "I'm still learning. Try one of the workflow pills above — they're my strongest skills today.",
        },
      ]);
      if (heroState === "expanded") collapseHero();
    },
    [openWorkflow, heroState, collapseHero, retireMoodChips],
  );

  const handleSend = () => {
    const t = input.trim();
    if (!t) return;
    setInput("");
    submitFreeText(t);
  };

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // auto-resize textarea (respect 100px min)
  useEffect(() => {
    if (taRef.current) {
      taRef.current.style.height = "auto";
      taRef.current.style.height = Math.min(Math.max(taRef.current.scrollHeight, 100), 200) + "px";
    }
  }, [input]);

  const togglePill = () => {
    if (heroState === "collapsed") expandHero();
    else collapseHero();
  };

  const backToSofia = () => {
    setActiveWorkflow(null);
    expandHero();
  };

  const onMoodClick = (mood: (typeof MOODS)[number]) => {
    setSelectedMood(mood.id);
    if (!input) setInput(mood.placeholder);
    setTimeout(retireMoodChips, 220);
  };

  return (
    <div
      className={cn(
        "relative",
        heroState === "expanded" && !activeWorkflow
          ? "h-[calc(100dvh-3.5rem)] overflow-hidden"
          : "min-h-[calc(100dvh-3.5rem)]",
      )}
    >
      {/* HERO */}
      <AnimatePresence initial={false}>
        {heroState === "expanded" && (
          <motion.section
            ref={heroRef}
            key="hero"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: -20, height: 0 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, height: "auto" }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -20, height: 0 }}
            transition={{ duration: reduced ? 0 : 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="relative overflow-hidden"
          >
            {/* Phase background — time-aware wash + halos */}
            <div
              className={cn(
                "absolute inset-0 bg-gradient-to-b transition-colors duration-700",
                phaseGradient,
              )}
            />
            <motion.div
              aria-hidden
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute -top-40 right-[8%] h-[520px] w-[520px] rounded-full blur-3xl"
              style={{ background: rightHalo }}
            />
            <motion.div
              aria-hidden
              animate={{ opacity: [0.45, 0.7, 0.45] }}
              transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
              className="pointer-events-none absolute -left-32 top-20 h-[420px] w-[420px] rounded-full blur-3xl"
              style={{ background: leftHalo }}
            />
            {/* soft fade into page below */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-background"
            />
            <div className="relative z-20 h-[calc(100dvh-3.5rem)] overflow-hidden flex flex-col">
              <div className="flex-1 flex flex-col items-center justify-center px-6 pt-6 pb-12">
                <div
                  className="w-full mx-auto flex flex-col items-center text-center gap-6"
                  style={{ maxWidth: "960px" }}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <DriveeBot
                      size={56}
                      variant="bot-solid"
                      mood="happy"
                      driveIn
                      driveInFrom={120}
                    />
                    <h1
                      className="text-3xl md:text-5xl font-normal tracking-tight text-foreground text-left"
                      style={{ fontFamily: "'Newsreader','Source Serif Pro',Georgia,serif" }}
                    >
                      {greeting}
                    </h1>
                  </div>

                  <div className="w-full max-w-3xl mx-auto bg-card border border-border/60 hover:border-border focus-within:border-purple-300 focus-within:ring-2 focus-within:ring-purple-100/40 rounded-2xl shadow-sm pt-5 pb-3 px-5 transition-colors">
                    <div className="flex items-start gap-3">
                      <textarea
                        ref={taRef}
                        value={input}
                        onChange={(e) => {
                          setInput(e.target.value);
                          if (e.target.value.length > 0) retireMoodChips();
                        }}
                        onKeyDown={onKey}
                        rows={1}
                        placeholder="Ask Sofia what to work next..."
                        className="flex-1 text-base bg-transparent border-none outline-none resize-none w-full min-h-[100px] max-h-[200px] placeholder:text-muted-foreground/60 text-left leading-relaxed"
                      />
                      <button
                        onClick={handleSend}
                        disabled={!input.trim()}
                        aria-label="Send"
                        className="mt-1 h-9 w-9 rounded-full bg-foreground text-background flex items-center justify-center hover:bg-foreground/90 disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex items-center mt-3 pt-2 border-t border-border/30">
                      <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                        <span
                          className={cn(
                            "relative h-1.5 w-1.5 rounded-full",
                            thinking ? "bg-amber-500" : "bg-emerald-500",
                          )}
                        >
                          {!thinking && (
                            <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-75" />
                          )}
                        </span>
                        Sofia · {thinking ? "thinking" : "ready"}
                        <span className="ml-1.5 inline-flex items-center rounded-full bg-ai-soft px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-ai ring-1 ring-inset ring-ai/20">
                          Beta
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Overnight Work */}
                  <div className="w-full max-w-3xl mx-auto mt-2">
                    <div className="flex items-end justify-between mb-3 px-1">
                      <span className="text-[11px] tracking-wider uppercase text-slate-500 font-medium">
                        While you were away
                      </span>
                      <span className="text-[12px] text-slate-400">Since 6:42 PM yesterday</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {[
                        {
                          icon: MessageSquare,
                          tint: "text-slate-700",
                          headline: "8 leads",
                          desc: "responded to overnight",
                          to: "/conversations2",
                          search: { filter: "ai-handled" },
                        },
                        {
                          icon: Flame,
                          tint: "text-amber-600",
                          headline: "2 hot leads",
                          desc: "waiting for your call",
                          to: "/leads",
                          search: { filter: "hot" },
                        },
                        {
                          icon: Calendar,
                          tint: "text-emerald-600",
                          headline: "1 appointment",
                          desc: "confirmed for 2:00 PM",
                          to: "/appointments",
                          search: undefined,
                        },
                        {
                          icon: RefreshCw,
                          tint: "text-purple-600",
                          headline: "3 stale leads",
                          desc: "re-engaged automatically",
                          to: "/leads",
                          search: { filter: "re-engaged" },
                        },
                      ].map((c, i) => {
                        const Icon = c.icon;
                        return (
                          <Link
                            key={i}
                            to={c.to}
                            search={c.search as never}
                            className="group block bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg p-3 hover:border-slate-300 hover:-translate-y-0.5 hover:shadow-soft transition-all cursor-pointer text-left"
                          >
                            <Icon className={cn("h-4 w-4 mb-2", c.tint)} />
                            <div className="text-[18px] font-semibold text-slate-900 dark:text-foreground tabular-nums leading-tight">
                              {c.headline}
                            </div>
                            <div className="text-[12px] text-slate-500 mt-0.5">{c.desc}</div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="w-full flex flex-col items-center mt-1">
                    <div className="text-[11px] tracking-wider uppercase text-muted-foreground/70 text-center mb-3">
                      Pick a skill to get started
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2 max-w-3xl mx-auto">
                      {SKILLS.map((skill) => {
                        const Icon = skill.icon;
                        const st = workflowStates[skill.id];
                        const done = !!st.completedAt;
                        return (
                          <button
                            key={skill.id}
                            onClick={() => openWorkflow(skill.id)}
                            title={skill.description}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-card border border-border/60 hover:border-border hover:bg-accent/40 cursor-pointer transition-all duration-200 active:scale-[0.98] text-[13px] text-foreground"
                          >
                            <Icon className="h-3 w-3 text-purple-500" />
                            <span>{skill.name}</span>
                            {done && <Check className="h-3 w-3 text-emerald-500" />}
                            {skill.badge === "NEW" && <NewBadge />}
                          </button>
                        );
                      })}
                      <button
                        onClick={() => setMoreSkillsPanelOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-transparent border border-dashed border-border/60 text-muted-foreground hover:border-foreground/30 hover:text-foreground cursor-pointer transition-colors text-[13px]"
                      >
                        <Plus className="h-3 w-3" />
                        <span>More skills</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* TOP PILLS — visible only when hero is hidden (Change 4) */}
      {activeWorkflow && heroState === "collapsed" && (
        <TopPills
          active={activeWorkflow}
          states={workflowStates}
          onPick={openWorkflow}
          onOpenMoreSkills={() => setMoreSkillsPanelOpen(true)}
        />
      )}

      {/* THINKING SURFACE (plays before workflow content when invoked from hero) */}
      {thinkingFor && (
        <ThinkingSurface
          key={`${thinkingFor.wid ?? "free"}-${thinkingFor.lines[0]}`}
          lines={thinkingFor.lines}
          reduced={!!reduced}
          onDone={() => setThinkingFor(null)}
        />
      )}

      {/* WORKFLOW SURFACE or free-text fallback */}
      {!thinkingFor && activeWorkflow ? (
        <AnimatePresence mode="wait">
          <motion.div
            key={
              activeWorkflow + (workflowStates[activeWorkflow].completedAt ? "-done" : "-active")
            }
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduced ? 0 : 0.3 }}
          >
            <WorkflowSurface
              workflowId={activeWorkflow}
              state={workflowStates[activeWorkflow]}
              onClearItem={(itemId) => clearItem(activeWorkflow, itemId)}
              onUncomplete={() => {
                /* noop */
              }}
              onComplete={() => completeWorkflow(activeWorkflow)}
              onJump={openWorkflow}
              onRate={(n) => rateWorkflow(activeWorkflow, n)}
              onBackToSofia={backToSofia}
              onReset={() => resetWorkflow(activeWorkflow)}
            />
          </motion.div>
        </AnimatePresence>
      ) : !thinkingFor ? (
        <section className="max-w-3xl mx-auto w-full px-6 pt-8 pb-32">
          {convo.length === 0 ? (
            <div className="text-center text-[12px] text-muted-foreground py-12 flex flex-col items-center gap-3">
              <Moon className="h-4 w-4 text-muted-foreground/60" />
              Click a workflow above or ask Sofia anything to begin.
            </div>
          ) : (
            convo.map((m) => (
              <div key={m.id} className="mb-8">
                <div className="flex justify-end mb-4">
                  <div className="bg-accent/40 dark:bg-accent/20 rounded-2xl px-4 py-2 max-w-[80%] text-[14px]">
                    {m.userText}
                  </div>
                </div>
                <div className="flex justify-start gap-3">
                  <div className="h-7 w-7 rounded-full bg-purple-100 dark:bg-purple-950/40 flex items-center justify-center text-sm shrink-0">
                    {PIXEL_CAR}
                  </div>
                  <div className="text-[14px] text-foreground leading-relaxed flex-1">
                    <StreamingText text={m.openingText} onDone={() => setThinking(false)} />
                  </div>
                </div>
              </div>
            ))
          )}
        </section>
      ) : null}

      {/* BOTTOM HUD */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40">
        <div className="flex items-center gap-3 bg-background/85 backdrop-blur-md border border-border/60 rounded-full pl-2 pr-3 py-1.5 shadow-lg text-[12px]">
          {/* Ask Sofia pill — visible only when hero is hidden (Change 4). No exit animation. */}
          {heroState === "collapsed" && (
            <motion.button
              key="sofia-pill"
              initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.95, x: -8 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: reduced ? 0 : 0.24, ease: "easeOut" }}
              onClick={togglePill}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border cursor-pointer transition-colors bg-purple-50/80 dark:bg-purple-950/40 border-purple-200/60 dark:border-purple-800/40 hover:bg-purple-100/80 dark:hover:bg-purple-950/60"
              aria-label="Open Sofia"
            >
              <Sparkles className="h-3 w-3 text-purple-600 dark:text-purple-400" />
              <span className="text-[11px] font-medium text-purple-900 dark:text-purple-200">
                Ask Sofia
              </span>
            </motion.button>
          )}

          <div className="hidden md:flex items-center gap-2 pr-3 border-r border-border/40">
            <div className="h-7 w-7 rounded-full bg-gradient-to-br from-purple-400 to-emerald-400 flex items-center justify-center text-[10px] font-semibold text-white">
              SA
            </div>
            <div className="leading-tight">
              <div className="font-medium text-foreground">Sarah Allen</div>
              <div className="text-[10px] text-muted-foreground">7-day streak</div>
            </div>
          </div>
          <div className="flex items-center gap-3 text-muted-foreground">
            <span>
              <span className="text-foreground font-semibold">18</span> replies
            </span>
            <span className="hidden md:inline">
              <span className="text-foreground font-semibold">4</span> appts
            </span>
            <span className="hidden md:inline">
              <span className="text-foreground font-semibold">2</span> closed
            </span>
            <span className="hidden md:inline">
              <span className="text-foreground font-semibold">4m</span> resp
            </span>
          </div>
          <button
            onClick={() => openWorkflow("attention")}
            className="ml-1 inline-flex items-center gap-1.5 bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 px-2.5 py-1 rounded-full font-medium"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
            {3 - workflowStates.attention.itemsCleared.length} waiting
          </button>
        </div>
      </div>
      <MoreSkillsPanel
        open={moreSkillsPanelOpen}
        onClose={() => setMoreSkillsPanelOpen(false)}
        onPick={openWorkflow}
      />
    </div>
  );
}

// silence unused import warnings (kept for future use)
void ArrowLeft;
