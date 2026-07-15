import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  Sparkles,
  CalendarDays,
  AlertCircle,
  ThumbsUp,
  ThumbsDown,
  Clock,
  Phone,
  ArrowUp,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { Lead2Drawer } from "@/components/leads2/lead-drawer";
import { leads2, type Lead2 } from "@/lib/leads2-data";
import { Greeting } from "@/components/greeting";
import { sofiaStore, useSofia } from "@/lib/sofia-store";
import { MyTasksSection } from "@/components/tasks/my-tasks-section";

export const Route = createFileRoute("/today4")({
  component: Today4Page,
});

const MotionPanelCard = motion.create(PanelCard);

type DeltaTone = "emerald" | "purple";

type LeadInfo = {
  id: string;
  name: string;
  vehicle?: string;
  channel?: string;
  context?: string;
  messagePreview?: string;
};

type Metric = {
  id: string;
  value: number;
  unit: string | null;
  label: string;
  deltaTone: DeltaTone;
  // Either a static delta string, OR a "since" timestamp + sign that we render dynamically
  staticDelta?: string;
  lastBumpAt?: number; // ms epoch
  bumpAmount?: number; // e.g. +1
};

const INITIAL_METRICS: Metric[] = [
  {
    id: "deals-protected",
    value: 3,
    unit: null,
    label: "Deals protected from drop-off",
    deltaTone: "emerald",
    lastBumpAt: Date.now() - 60 * 60 * 1000, // 1pm-ish
    bumpAmount: 1,
  },
  {
    id: "promises-kept",
    value: 18,
    unit: null,
    label: "Customer promises kept",
    deltaTone: "purple",
    lastBumpAt: Date.now() - 30 * 1000,
    bumpAmount: 4,
  },
  {
    id: "response-time",
    value: 4,
    unit: "min",
    label: "Avg first response",
    deltaTone: "emerald",
    staticDelta: "↓ 2m vs yesterday",
  },
  {
    id: "appointments-booked",
    value: 12,
    unit: null,
    label: "Appointments booked",
    deltaTone: "emerald",
    lastBumpAt: Date.now() - 3 * 60 * 60 * 1000, // 11am-ish
    bumpAmount: 1,
  },
];

function formatTime(d: Date) {
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function formatDelta(m: Metric, now: number): string {
  if (m.staticDelta) return m.staticDelta;
  if (!m.lastBumpAt || !m.bumpAmount) return "";
  const ageMs = now - m.lastBumpAt;
  const sign = m.bumpAmount > 0 ? "+" : "";
  if (ageMs < 15 * 60 * 1000) return `${sign}${m.bumpAmount} just now`;
  return `${sign}${m.bumpAmount} since ${formatTime(new Date(m.lastBumpAt))}`;
}

function useAnimatedCounter(value: number, reduce: boolean) {
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    if (value === prev.current) return;
    if (reduce) {
      setDisplay(value);
      prev.current = value;
      return;
    }
    const start = prev.current;
    const target = value;
    const t0 = performance.now();
    const duration = 600;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min((now - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(start + (target - start) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
      else prev.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reduce]);
  return display;
}

function Today4Page() {
  const reduce = !!useReducedMotion();
  const [metrics, setMetrics] = useState<Metric[]>(INITIAL_METRICS);
  const [flashId, setFlashId] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const [updatedAt, setUpdatedAt] = useState(Date.now());
  const [openLead, setOpenLead] = useState<LeadInfo | null>(null);
  const handleOpenLead = (c: LeadInfo) => setOpenLead(c);

  // Re-render every minute for delta freshness
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30 * 1000);
    return () => clearInterval(t);
  }, []);

  // Live ticking: increment one of the bumpable metrics every 15-45s
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const wait = Math.random() * 30_000 + 15_000;
      timeout = setTimeout(() => {
        const candidates = ["promises-kept", "appointments-booked"];
        const id = candidates[Math.floor(Math.random() * candidates.length)];
        setMetrics((prev) =>
          prev.map((m) =>
            m.id === id ? { ...m, value: m.value + 1, lastBumpAt: Date.now(), bumpAmount: 1 } : m,
          ),
        );
        setFlashId(id);
        setUpdatedAt(Date.now());
        setNow(Date.now());
        setTimeout(() => setFlashId(null), 600);
        schedule();
      }, wait);
    };
    schedule();
    return () => clearTimeout(timeout);
  }, []);

  return (
    <main className="mx-auto max-w-[1400px] px-6 py-8 pb-28">
      <Greeting />
      <div className="mt-6 space-y-6">
        <ImpactStrip
          metrics={metrics}
          flashId={flashId}
          updatedAt={updatedAt}
          now={now}
          reduce={reduce}
        />
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            <PriorityQueue reduce={reduce} onOpenLead={handleOpenLead} />
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <CustomerWaiting reduce={reduce} onOpenLead={handleOpenLead} />
            <AppointmentsStrip />
          </div>
        </div>
      </div>
      <BottomHud reduce={reduce} />
      {/* FloatingDriveeTip removed — promoted to hero */}
      <LeadDrawer
        open={!!openLead}
        onOpenChange={(v: boolean) => !v && setOpenLead(null)}
        lead={openLead}
      />
    </main>
  );
}

function ImpactStrip({
  metrics,
  flashId,
  updatedAt,
  now,
  reduce,
}: {
  metrics: Metric[];
  flashId: string | null;
  updatedAt: number;
  now: number;
  reduce: boolean;
}) {
  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="relative overflow-hidden rounded-xl border border-purple-200/60 dark:border-purple-800/40 bg-gradient-to-br from-purple-50 via-emerald-50/60 to-emerald-50 dark:from-purple-950/30 dark:via-emerald-950/15 dark:to-emerald-950/20 px-5 py-4"
      aria-label="Drivee Impact, today, live"
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <motion.span
            aria-hidden
            className="inline-block h-1.5 w-1.5 rounded-full bg-purple-600 dark:bg-purple-400"
            animate={reduce ? undefined : { opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-700 dark:text-purple-300">
            Drivee Impact · Today, Live
          </span>
        </div>
        <span className="text-[11px] text-muted-foreground">
          Updated {formatTime(new Date(updatedAt))} · ticking{" "}
          <span className="text-emerald-600 dark:text-emerald-400">↑</span>
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4">
        {metrics.map((m) => (
          <MetricCard key={m.id} metric={m} flashing={flashId === m.id} now={now} reduce={reduce} />
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-purple-200/30 dark:border-purple-700/30 pt-3">
        {/* TODO: dynamic motivational copy in future iteration */}
        <p className="text-[12px] text-foreground/90">
          <span className="mr-1.5 text-purple-600 dark:text-purple-400">✦</span>
          You're moving <span className="font-semibold">2× faster</span> than yesterday afternoon.
          Three promises still pending — keep going.
        </p>
        <button
          onClick={() => console.log("open weekly recap")}
          className="text-[11px] text-purple-700 hover:text-purple-900 dark:text-purple-300 dark:hover:text-purple-100"
        >
          View weekly recap →
        </button>
      </div>
    </motion.section>
  );
}

function MetricCard({
  metric,
  flashing,
  now,
  reduce,
}: {
  metric: Metric;
  flashing: boolean;
  now: number;
  reduce: boolean;
}) {
  const display = useAnimatedCounter(metric.value, reduce);
  const deltaText = formatDelta(metric, now);
  const deltaClass =
    metric.deltaTone === "purple"
      ? "text-purple-700 dark:text-purple-300"
      : "text-emerald-700 dark:text-emerald-400";

  return (
    <motion.div
      animate={
        flashing && !reduce
          ? { boxShadow: "0 0 0 2px rgba(127,119,221,0.25)" }
          : { boxShadow: "0 0 0 0px rgba(127,119,221,0)" }
      }
      transition={{ duration: 0.2 }}
      className="rounded-lg bg-white/60 dark:bg-card/40 backdrop-blur-sm p-3.5"
    >
      <div className="mb-1 flex items-baseline gap-1.5">
        <motion.span
          key={metric.value}
          initial={reduce ? false : { y: -4, scale: 1.06 }}
          animate={{ y: 0, scale: 1 }}
          transition={{ duration: 0.36, ease: "easeOut" }}
          className="text-3xl font-semibold text-foreground tabular-nums"
          style={{ fontFeatureSettings: "'tnum'" }}
        >
          {display}
        </motion.span>
        {metric.unit && (
          <span className="ml-0.5 text-base font-normal text-muted-foreground">{metric.unit}</span>
        )}
        <motion.span
          key={deltaText}
          initial={reduce ? false : { opacity: 0.4 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className={cn("ml-auto text-[11px] font-medium", deltaClass)}
        >
          {deltaText}
        </motion.span>
      </div>
      <div className="mt-0.5 text-[11px] leading-tight text-muted-foreground">{metric.label}</div>
    </motion.div>
  );
}

function formatElapsedHM(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return "recently";
  const mins = Math.floor(ms / 60_000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h <= 0) return `${m}m`;
  return `${h}h ${m}m`;
}

function formatTimeElapsed(timestamp: Date): string {
  if (!(timestamp instanceof Date) || isNaN(timestamp.getTime())) return "recently";
  const elapsed = Date.now() - timestamp.getTime();
  if (elapsed < 0) return "just now";
  const hours = Math.floor(elapsed / 3_600_000);
  const minutes = Math.floor((elapsed % 3_600_000) / 60_000);
  if (hours > 0) return `${hours}h ${minutes}m ago`;
  return `${minutes}m ago`;
}

type WaitingStatus = "AT RISK" | "DUE SOON" | "RESOLVED";

type WaitingCard = {
  id: string;
  customerName: string;
  vehicle: string;
  status: WaitingStatus;
  promiseType: string;
  promisedMinutesAgo: number;
  slaMinutes: number;
  customerQuote: string;
  sofiaPromise: string | null;
  resolvedBy?: string;
  resolvedAtMinutesAgo?: number;
};

const CUSTOMER_WAITING: WaitingCard[] = [
  {
    id: "cw_1",
    customerName: "Sarah Chen",
    vehicle: "2024 Toyota RAV4 Hybrid",
    status: "AT RISK",
    promiseType: "Carfax",
    promisedMinutesAgo: 4 * 60 + 3,
    slaMinutes: 15,
    customerQuote:
      "Hi! Is the silver RAV4 Hybrid still available? Need the Carfax before I can decide tonight.",
    sofiaPromise: "I'll send the Carfax over in the next 15 minutes",
  },
  {
    id: "cw_2",
    customerName: "Robert Kinsley",
    vehicle: "2025 Audi Q7",
    status: "AT RISK",
    promiseType: "Manager callback",
    promisedMinutesAgo: 2 * 60 + 47,
    slaMinutes: 60,
    customerQuote:
      "Very disappointed with the delivery process. Vehicle had scratches on the hood and nobody told me about them before the test drive...",
    sofiaPromise: "I'll have a manager call you within the hour",
  },
  {
    id: "cw_3",
    customerName: "Monica Ellis",
    vehicle: "2025 Honda CR-V",
    status: "DUE SOON",
    promiseType: "Trade-in worksheet",
    promisedMinutesAgo: 38,
    slaMinutes: 60,
    customerQuote:
      "Worst car buying experience ever. Was pressured into add-ons I didn't want. Finance department was unprofessional...",
    sofiaPromise: "Let me get the trade-in worksheet from finance — back to you within the hour",
  },
  {
    id: "cw_4",
    customerName: "William Grant",
    vehicle: "2025 Chevrolet Tahoe",
    status: "RESOLVED",
    promiseType: "Service appointment",
    promisedMinutesAgo: 5 * 60 + 12,
    slaMinutes: 120,
    customerQuote:
      "Had issues with the infotainment system not working on delivery day. Took 2 visits to get it sorted...",
    sofiaPromise: null,
    resolvedBy: "Sarah Allen",
    resolvedAtMinutesAgo: 18,
  },
];

const WAITING_TONE: Record<WaitingStatus, StatusTone> = {
  "AT RISK": "critical",
  "DUE SOON": "warning",
  RESOLVED: "neutral",
};

function CustomerWaiting({
  reduce,
  onOpenLead,
}: {
  reduce: boolean;
  onOpenLead: (l: LeadInfo) => void;
}) {
  const cards = CUSTOMER_WAITING;
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const scrollBy = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * (el.clientWidth * 0.9), behavior: "smooth" });
  };
  if (cards.length === 0) return null;

  const critical = cards.filter((c) => c.status === "AT RISK");
  const longest = cards.reduce(
    (m, c) => (c.status !== "RESOLVED" && c.promisedMinutesAgo > m ? c.promisedMinutesAgo : m),
    0,
  );

  const resolvedCount = cards.filter((c) => c.status === "RESOLVED").length;

  return (
    <Panel
      id="customer-waiting-section"
      aria-label="Customers waiting"
      title="Customers waiting"
      count={cards.length}
      icon={
        <motion.span
          aria-hidden
          animate={reduce ? undefined : { opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          className="inline-flex"
        >
          <AlertTriangle className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
        </motion.span>
      }
      action={
        <>
          {critical.length > 0 && (
            <StatusBadge tone="critical" className="mr-1">
              {critical.length} need attention
            </StatusBadge>
          )}
          <button
            type="button"
            aria-label="Scroll left"
            onClick={() => scrollBy(-1)}
            className="rounded-full border border-border bg-card p-1 shadow-sm hover:bg-muted"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Scroll right"
            onClick={() => scrollBy(1)}
            className="rounded-full border border-border bg-card p-1 shadow-sm hover:bg-muted"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </>
      }
    >
      <div className="px-1 text-[12px] text-muted-foreground">
        {resolvedCount} of {cards.length} cleared · {critical.length} critical · longest{" "}
        {formatElapsedHM(longest * 60_000)} waiting
      </div>
      <div
        ref={scrollerRef}
        className="flex snap-x snap-mandatory items-stretch gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {cards.map((c, i) => (
          <WaitingCardView key={c.id} card={c} index={i} reduce={reduce} onOpenLead={onOpenLead} />
        ))}
      </div>
    </Panel>
  );
}

function WaitingCardView({
  card,
  index,
  reduce,
  onOpenLead,
}: {
  card: WaitingCard;
  index: number;
  reduce: boolean;
  onOpenLead: (l: LeadInfo) => void;
}) {
  const promisedAt = useMemo(
    () => new Date(Date.now() - card.promisedMinutesAgo * 60_000),
    [card.promisedMinutesAgo],
  );
  const resolvedAt = useMemo(
    () =>
      card.resolvedAtMinutesAgo != null
        ? new Date(Date.now() - card.resolvedAtMinutesAgo * 60_000)
        : null,
    [card.resolvedAtMinutesAgo],
  );
  const ratio = card.promisedMinutesAgo / card.slaMinutes;
  const overdue = ratio > 1;
  const fillPct = Math.min(ratio, 1) * 100;
  const fillColor = overdue
    ? "bg-rose-500 dark:bg-rose-400"
    : ratio >= 0.5
      ? "bg-amber-500"
      : "bg-amber-400";
  const isResolved = card.status === "RESOLVED";
  const barColor = isResolved ? "bg-emerald-500/70" : fillColor;

  const elapsedText = formatTimeElapsed(promisedAt);

  const openDrawer = () =>
    onOpenLead({
      id: card.id,
      name: card.customerName,
      vehicle: card.vehicle,
      context: `${card.promiseType} · waiting ${formatElapsedHM(card.promisedMinutesAgo * 60_000)}`,
      messagePreview: card.customerQuote,
    });

  return (
    <MotionPanelCard
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: reduce ? 0 : index * 0.08, ease: "easeOut" }}
      onClick={openDrawer}
      role="button"
      tabIndex={0}
      interactive
      padding="sm"
      className={cn("snap-start flex w-[200px] flex-shrink-0 flex-col", isResolved && "opacity-70")}
    >
      <div className="mb-0.5 flex items-center justify-between gap-1.5">
        <div className="truncate text-[12px] font-semibold text-foreground">
          {card.customerName}
        </div>
        <StatusBadge tone={WAITING_TONE[card.status]} className="shrink-0">
          {card.status}
        </StatusBadge>
      </div>

      <div className="mb-2 truncate text-[11px] text-muted-foreground">{card.vehicle}</div>

      <div className="mb-2 flex items-center justify-between gap-1.5">
        <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-muted">
          <motion.div
            initial={reduce ? false : { width: 0 }}
            animate={{ width: `${isResolved ? 100 : fillPct}%` }}
            transition={{ duration: 0.6, ease: "easeOut", delay: index * 0.08 + 0.1 }}
            className={cn("h-full rounded-full", barColor)}
          />
        </div>
        <span
          className={cn(
            "font-mono text-[10px]",
            overdue ? "font-semibold text-rose-600 dark:text-rose-400" : "text-muted-foreground",
          )}
        >
          {elapsedText}
        </span>
      </div>

      <p
        className="line-clamp-2 text-[11px] italic leading-snug text-foreground/80"
        title={card.customerQuote}
      >
        "{card.customerQuote}"
      </p>
      {isResolved && resolvedAt && (
        <div className="mt-1.5 truncate text-[10px] italic text-muted-foreground">
          Resolved by {card.resolvedBy}
        </div>
      )}
    </MotionPanelCard>
  );
}

const LEAD_HEALTH = {
  hotUnclaimed: 7,
  slipping: 12,
  unconfirmed: 5,
  preQualified: 6,
};

function LeadHealthLine({ reduce }: { reduce: boolean }) {
  const total =
    LEAD_HEALTH.hotUnclaimed +
    LEAD_HEALTH.slipping +
    LEAD_HEALTH.unconfirmed +
    LEAD_HEALTH.preQualified;

  if (total === 0) {
    return (
      <motion.div
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: reduce ? 0 : 0.5 }}
        className="px-1 py-2 text-[12px] text-emerald-700 dark:text-emerald-400"
      >
        ✦ Lead health: All segments clear ✓
      </motion.div>
    );
  }

  const segments: Array<{ count: number; label: string; slug: string }> = [
    { count: LEAD_HEALTH.hotUnclaimed, label: "hot unclaimed", slug: "hot-unclaimed" },
    { count: LEAD_HEALTH.slipping, label: "slipping", slug: "slipping" },
    { count: LEAD_HEALTH.unconfirmed, label: "unconfirmed", slug: "unconfirmed" },
    { count: LEAD_HEALTH.preQualified, label: "pre-qualified", slug: "pre-qualified" },
  ].filter((s) => s.count > 0);

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, delay: reduce ? 0 : 0.5 }}
      className="flex flex-wrap items-center gap-x-2 gap-y-1 px-1 py-2 text-[12px]"
    >
      <span className="text-purple-600 dark:text-purple-400">✦</span>
      <span className="font-medium text-muted-foreground">Lead health today:</span>
      {segments.map((s, i) => (
        <span key={s.slug} className="flex items-center gap-2">
          <a
            href={`/leads#${s.slug}`}
            className="cursor-pointer transition-colors hover:text-purple-700 dark:hover:text-purple-300"
          >
            <span className="font-semibold text-foreground">{s.count}</span>{" "}
            <span className="text-muted-foreground">{s.label}</span>
          </a>
          {i < segments.length - 1 && <span className="text-muted-foreground">·</span>}
        </span>
      ))}
      <a
        href="/leads"
        className="ml-auto cursor-pointer text-[11px] text-purple-700 hover:text-purple-900 dark:text-purple-300 dark:hover:text-purple-100"
      >
        View all in Leads →
      </a>
    </motion.div>
  );
}

type UrgencyTag = "HOT" | "SLIPPING" | "UNCONFIRMED" | "NEW REPLY" | "OVERDUE";
type ActionType = "inbound-message" | "unconfirmed-appt" | "slipping" | "overdue";

type QueueCard = {
  id: string;
  customerName: string;
  timeContext: string;
  urgencyTag: UrgencyTag;
  whyLine: string;
  actionLabel: string;
  actionType: ActionType;
  vehicle?: string;
  channel?: string;
  messagePreview?: string;
};

const QUEUE_CARDS: QueueCard[] = [
  {
    id: "card_1",
    customerName: "Marcus Johnson",
    timeContext: "23 min waiting",
    urgencyTag: "HOT",
    whyLine: "2024 RAV4 Hybrid · Returning visitor 4× · Finance pre-qualified",
    actionLabel: "Reply",
    actionType: "inbound-message",
    vehicle: "2024 RAV4 Hybrid",
    channel: "SMS",
    messagePreview:
      "Hey, just wanted to follow up on the F-150 Lariat. My wife and I are coming by tomorrow morning around 10. What's the absolute best out-the-door price you can do?",
  },
  {
    id: "card_2",
    customerName: "Alex Romano",
    timeContext: "2pm test drive",
    urgencyTag: "UNCONFIRMED",
    whyLine: "Tesla Model Y · last contact 1 day ago",
    actionLabel: "Confirm",
    actionType: "unconfirmed-appt",
    vehicle: "Tesla Model Y",
    channel: "SMS",
    messagePreview:
      "Looking forward to coming in at 2pm tomorrow! Should I bring my license and insurance?",
  },
  {
    id: "card_3",
    customerName: "Brian Liu",
    timeContext: "6 days quiet",
    urgencyTag: "SLIPPING",
    whyLine: "4Runner · new inventory match found",
    actionLabel: "Re-engage",
    actionType: "slipping",
  },
  {
    id: "card_4",
    customerName: "Priya Patel",
    timeContext: "1 hr waiting",
    urgencyTag: "NEW REPLY",
    whyLine: "Asked about extended test drives · CR-V Touring",
    actionLabel: "Reply",
    actionType: "inbound-message",
  },
  {
    id: "card_5",
    customerName: "Carlos Mendez",
    timeContext: "Quote sent 3d ago",
    urgencyTag: "OVERDUE",
    whyLine: "Tacoma TRD · pre-approved financing on file",
    actionLabel: "Send follow-up",
    actionType: "overdue",
  },
  {
    id: "card_6",
    customerName: "Hana Park",
    timeContext: "47 min waiting",
    urgencyTag: "NEW REPLY",
    whyLine: "Highlander Hybrid · trade-in mentioned",
    actionLabel: "Reply",
    actionType: "inbound-message",
  },
  {
    id: "card_7",
    customerName: "Olivia Bennett",
    timeContext: "5 days quiet",
    urgencyTag: "SLIPPING",
    whyLine: "Highlander Platinum · test drove last week, no follow-up",
    actionLabel: "Re-engage",
    actionType: "slipping",
  },
  {
    id: "card_8",
    customerName: "Diego Ramos",
    timeContext: "1 hr waiting",
    urgencyTag: "NEW REPLY",
    whyLine: "Financing inquiry · Tacoma",
    actionLabel: "Reply",
    actionType: "inbound-message",
  },
  {
    id: "card_9",
    customerName: "Megan Clark",
    timeContext: "9 days quiet",
    urgencyTag: "SLIPPING",
    whyLine: "Camry XSE · quote never opened",
    actionLabel: "Re-engage",
    actionType: "slipping",
  },
];

const URGENCY_STYLES: Record<UrgencyTag, { tone: StatusTone; icon: string }> = {
  HOT: { tone: "critical", icon: "🔥" },
  SLIPPING: { tone: "warning", icon: "⏰" },
  UNCONFIRMED: { tone: "warning", icon: "📅" },
  "NEW REPLY": { tone: "neutral", icon: "💬" },
  OVERDUE: { tone: "critical", icon: "⏳" },
};

type FilterKey = "all" | "HOT" | "SLIPPING" | "NEW REPLY" | "UNCONFIRMED";
const FILTERS: Array<{ key: FilterKey; label: string; icon?: string }> = [
  { key: "all", label: "All" },
  { key: "HOT", label: "Hot", icon: "🔥" },
  { key: "SLIPPING", label: "Slipping", icon: "⏰" },
  { key: "NEW REPLY", label: "New Reply", icon: "💬" },
  { key: "UNCONFIRMED", label: "Unconfirmed", icon: "📅" },
];

function PriorityQueue({
  reduce,
  onOpenLead,
}: {
  reduce: boolean;
  onOpenLead: (l: LeadInfo) => void;
}) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [showAll, setShowAll] = useState(false);

  const cards = useMemo(
    () => (filter === "all" ? QUEUE_CARDS : QUEUE_CARDS.filter((c) => c.urgencyTag === filter)),
    [filter],
  );
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: QUEUE_CARDS.length };
    QUEUE_CARDS.forEach((card) => {
      c[card.urgencyTag] = (c[card.urgencyTag] || 0) + 1;
    });
    return c;
  }, []);

  const visible = cards.slice(0, 7);
  const hidden = cards.slice(7);

  return (
    <Panel
      title="Your priority queue"
      count={cards.length}
      className="mt-6"
      action={
        <div className="flex flex-wrap justify-end gap-1.5">
          {FILTERS.map((f) => {
            const active = filter === f.key;
            const count = counts[f.key] ?? 0;
            if (f.key !== "all" && count === 0) return null;
            return (
              <button
                key={f.key}
                onClick={() => {
                  setFilter(f.key);
                  setShowAll(false);
                }}
                className={cn(
                  "flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                  active
                    ? "border-foreground bg-foreground text-background"
                    : "border-border/60 bg-transparent text-muted-foreground hover:bg-accent/40 hover:text-foreground",
                )}
              >
                {f.icon && <span aria-hidden>{f.icon}</span>}
                {f.label}
                <span className="font-mono text-[10px] text-muted-foreground/70">{count}</span>
              </button>
            );
          })}
        </div>
      }
    >
      {cards.length === 0 ? (
        <PanelCard className="flex flex-col items-center justify-center py-12 text-center">
          <Sparkles className="h-8 w-8 text-emerald-500" />
          <div className="mt-3 text-base font-medium">All caught up.</div>
          <div className="mt-1 text-[12px] text-muted-foreground">
            Drivee will surface new work as it comes in.
          </div>
        </PanelCard>
      ) : (
        <motion.div
          key={filter}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          {visible.map((card) => (
            <QueueCardRow key={card.id} card={card} reduce={reduce} onOpenLead={onOpenLead} />
          ))}
          <AnimatePresence initial={false}>
            {showAll &&
              hidden.map((card, i) => (
                <motion.div
                  key={card.id}
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, delay: reduce ? 0 : i * 0.06 }}
                >
                  <QueueCardRow card={card} reduce={reduce} onOpenLead={onOpenLead} />
                </motion.div>
              ))}
          </AnimatePresence>
          {hidden.length > 0 && (
            <button
              onClick={() => setShowAll((v) => !v)}
              className="mt-2 w-full px-1 py-1 text-center text-[12px] text-muted-foreground hover:text-foreground"
            >
              {showAll ? "Show less ▴" : `Show ${hidden.length} more in queue ▾`}
            </button>
          )}
        </motion.div>
      )}
    </Panel>
  );
}

function QueueCardExpanded({
  card,
  reduce,
  onOpenLead,
}: {
  card: QueueCard;
  reduce: boolean;
  onOpenLead: (l: LeadInfo) => void;
}) {
  const urgency = URGENCY_STYLES[card.urgencyTag];
  const open = () =>
    onOpenLead({
      id: card.id,
      name: card.customerName,
      vehicle: card.vehicle,
      channel: card.channel,
      context: card.whyLine,
      messagePreview: card.messagePreview,
    });
  return (
    <MotionPanelCard
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: "easeOut" }}
      onClick={open}
      interactive
      className="mb-2"
    >
      <div className="mb-2 flex min-w-0 items-center gap-2">
        <span className="truncate text-sm font-semibold text-foreground">{card.customerName}</span>
        <span className="text-muted-foreground">·</span>
        <span className="whitespace-nowrap text-[12px] text-muted-foreground">
          {card.timeContext}
        </span>
        <StatusBadge tone={urgency.tone}>
          <span aria-hidden>{urgency.icon}</span>
          {card.urgencyTag}
        </StatusBadge>
      </div>
      <div className="text-[12px] text-muted-foreground">{card.whyLine}</div>
      {card.messagePreview && (
        <motion.div
          initial={reduce ? false : { height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
          className="overflow-hidden"
        >
          <div className="mt-3 rounded-md bg-muted/40 px-3 py-2 dark:bg-muted/20">
            <div className="mb-1 text-[10px] uppercase tracking-wider text-muted-foreground">
              Latest from {card.customerName}
              {card.channel && ` · ${card.channel}`}
            </div>
            <p className="line-clamp-2 text-[13px] italic text-foreground/90">
              {card.messagePreview}
            </p>
          </div>
        </motion.div>
      )}
    </MotionPanelCard>
  );
}

// ============================================================================
// Bottom HUD Strip (Today4 only)
// ============================================================================

const HUD_USER = { name: "Sarah Allen", initials: "SA" };
const HUD_INITIAL_STATS = {
  replies: 18,
  appts: 4,
  closed: 2,
  responseMin: 4,
  responseImproved: true,
};

function BottomHud({ reduce }: { reduce: boolean }) {
  const [stats, setStats] = useState(HUD_INITIAL_STATS);
  const [flash, setFlash] = useState<string | null>(null);
  const [waitingVisible, setWaitingVisible] = useState(true);
  const [pillPulseKey, setPillPulseKey] = useState(0);
  const wasVisibleRef = useRef(true);
  const { collapsed: sofiaCollapsed } = useSofia();

  // waiting data derived from CUSTOMER_WAITING
  const activeWaiting = CUSTOMER_WAITING.filter((c) => c.status !== "RESOLVED");
  const waitingCount = activeWaiting.length;
  const longestMin = activeWaiting.reduce(
    (m, c) => (c.promisedMinutesAgo > m ? c.promisedMinutesAgo : m),
    0,
  );

  // tick a stat every 30-60s
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const wait = Math.random() * 30_000 + 30_000;
      t = setTimeout(() => {
        const keys = ["replies", "appts"] as const;
        const k = keys[Math.floor(Math.random() * keys.length)];
        setStats((s) => ({ ...s, [k]: s[k] + 1 }));
        setFlash(k);
        setTimeout(() => setFlash(null), 500);
        schedule();
      }, wait);
    };
    schedule();
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const section = document.getElementById("customer-waiting-section");
    if (!section) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        if (wasVisibleRef.current && !visible) {
          setPillPulseKey((k) => k + 1);
        }
        wasVisibleRef.current = visible;
        setWaitingVisible(visible);
      },
      { threshold: 0.1 },
    );
    obs.observe(section);
    return () => obs.disconnect();
  }, []);

  const scrollToWaiting = () => {
    document
      .getElementById("customer-waiting-section")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <motion.div
      role="region"
      aria-label="Personal HUD"
      initial={reduce ? false : { y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.32, ease: "easeOut", delay: 0.4 }}
      className={cn(
        "fixed bottom-4 left-1/2 z-40 -translate-x-1/2",
        "w-[calc(100%-1rem)] max-w-4xl md:w-[calc(100%-2rem)]",
        "flex items-center justify-between gap-4",
        "rounded-2xl border border-border bg-background/95 px-3 py-3 shadow-lg backdrop-blur-md md:px-5",
        "dark:bg-card/95 dark:shadow-xl",
        "transition-opacity duration-200",
        waitingVisible ? "opacity-70" : "opacity-100",
      )}
    >
      {/* Identity */}
      <div className="hidden min-w-0 items-center gap-3 md:flex">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-600 text-[11px] font-semibold text-white">
          {HUD_USER.initials}
        </div>
        <div className="min-w-0 leading-tight">
          <div className="text-[12px] font-medium text-foreground">{HUD_USER.name}</div>
          <div className="mt-0.5 truncate text-[10px] text-muted-foreground">
            🔥 7-day streak · Top responder
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-5 px-1 md:gap-7 md:px-2">
        <HudStat
          label="Replies"
          value={stats.replies}
          flash={flash === "replies"}
          reduce={reduce}
        />
        <HudStat
          label="Appts"
          value={stats.appts}
          flash={flash === "appts"}
          reduce={reduce}
          tone={stats.appts > 0 ? "emerald" : undefined}
        />
        <HudStat
          label="Closed"
          value={stats.closed}
          flash={flash === "closed"}
          reduce={reduce}
          tone={stats.closed > 0 ? "emerald" : undefined}
          className="hidden md:flex"
        />
        <HudStat
          label="Response"
          value={`${stats.responseMin}m`}
          flash={flash === "response"}
          reduce={reduce}
          trailing={
            stats.responseImproved ? (
              <span className="ml-0.5 text-emerald-600 dark:text-emerald-400">↓</span>
            ) : null
          }
          className="hidden md:flex"
        />
      </div>

      {/* Customer waiting pill */}
      <div className="flex items-center border-l border-border/60 pl-3 md:pl-4">
        {waitingCount > 0 ? (
          <motion.button
            key={pillPulseKey}
            onClick={scrollToWaiting}
            initial={false}
            animate={reduce || pillPulseKey === 0 ? undefined : { scale: [1, 1.05, 1] }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-300/60 bg-rose-50/80 px-3 py-1.5 transition-colors hover:bg-rose-100/80 dark:border-rose-800/40 dark:bg-rose-950/30 dark:hover:bg-rose-950/50"
          >
            <span className="relative flex h-1.5 w-1.5">
              {!reduce && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-500 opacity-75" />
              )}
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-rose-600 dark:bg-rose-400" />
            </span>
            <span className="text-[11px] font-medium text-rose-900 dark:text-rose-200">
              {waitingCount} waiting
            </span>
            <span className="hidden text-rose-400/70 md:inline">·</span>
            <span className="hidden text-[10px] text-rose-800/70 dark:text-rose-300/70 md:inline">
              {formatElapsedHM(longestMin * 60_000)} longest
            </span>
            <ArrowUp className="h-3 w-3 text-rose-700 dark:text-rose-300" />
          </motion.button>
        ) : (
          <span className="inline-flex cursor-default items-center gap-1.5 rounded-full border border-emerald-300/60 bg-emerald-50/80 px-3 py-1.5 opacity-90 dark:border-emerald-800/40 dark:bg-emerald-950/30">
            <Check className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300" />
            <span className="text-[11px] font-medium text-emerald-900 dark:text-emerald-200">
              All clear
            </span>
          </span>
        )}
      </div>

      {/* Sofia pill — appears when the morning huddle is minimized */}
      {sofiaCollapsed && (
        <button
          type="button"
          onClick={() =>
            sofiaStore.set({
              heroHidden: false,
              collapsed: false,
              drawerOpen: false,
              restoreNonce: sofiaStore.get().restoreNonce + 1,
            })
          }
          className="ml-1 hidden items-center gap-1.5 rounded-full border border-violet-300/60 bg-gradient-to-r from-violet-50 to-amber-50 py-0.5 pl-0.5 pr-2 text-[10px] font-medium text-foreground shadow-sm transition-colors hover:from-violet-100 hover:to-amber-100 dark:border-violet-700/40 dark:from-violet-950/40 dark:to-amber-950/30 lg:inline-flex"
          aria-label="Open Sofia Huddle"
        >
          <span
            aria-hidden
            className="relative flex h-4 w-4 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-violet-500 via-fuchsia-500 to-amber-400 text-[8px] font-semibold text-white"
          >
            S
            {!reduce && (
              <span className="absolute inset-0 rounded-full bg-violet-400/40 animate-ping" />
            )}
          </span>
          <span className="font-semibold">Sofia</span>
        </button>
      )}
    </motion.div>
  );
}

function HudStat({
  label,
  value,
  flash,
  reduce,
  tone,
  trailing,
  className,
}: {
  label: string;
  value: number | string;
  flash: boolean;
  reduce: boolean;
  tone?: "emerald";
  trailing?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-0", className)}>
      <motion.div
        animate={!reduce && flash ? { scale: [1, 1.08, 1] } : { scale: 1 }}
        transition={{ duration: 0.36, ease: "easeOut" }}
        style={
          flash && !reduce
            ? { boxShadow: "0 0 0 4px rgba(127,119,221,0.2)", borderRadius: 8 }
            : undefined
        }
        className={cn(
          "num text-lg font-semibold leading-none tabular-nums",
          tone === "emerald" ? "text-emerald-700 dark:text-emerald-400" : "text-foreground",
        )}
      >
        {value}
        {trailing}
      </motion.div>
      <div className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}

// ============================================================================
// Floating Drivee Tip
// ============================================================================

const FLOATING_TIP =
  "You close 2× faster when you reply within 5 min. Right now you're at 4m. Keep it up.";

function FloatingDriveeTip({ reduce }: { reduce: boolean }) {
  const [show, setShow] = useState(false);
  const [thanks, setThanks] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShow(true), 2000);
    return () => clearTimeout(t);
  }, []);

  const dismiss = () => setShow(false);
  const feedback = () => {
    setThanks(true);
    setTimeout(() => setShow(false), 1500);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.95 }}
          transition={{ duration: 0.32, ease: "easeOut" }}
          className="fixed right-3 bottom-24 z-40 w-[calc(100%-1.5rem)] max-w-[320px] rounded-xl border border-purple-200/60 bg-purple-50/95 p-3 shadow-lg backdrop-blur-sm md:right-6 md:w-[320px] dark:border-purple-800/40 dark:bg-purple-950/40"
        >
          {thanks ? (
            <div className="py-2 text-center text-[12px] text-purple-900 dark:text-purple-200">
              Thanks — we'll learn from this.
            </div>
          ) : (
            <>
              <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-purple-700 dark:text-purple-300">
                ✦ Drivee Tip
              </div>
              <div className="text-[12px] leading-relaxed text-foreground">{FLOATING_TIP}</div>
              <div className="mt-2 flex items-center justify-between border-t border-purple-200/40 pt-2 dark:border-purple-800/30">
                <span className="text-[10px] text-muted-foreground">Was this helpful?</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={feedback}
                    aria-label="Helpful"
                    className="text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-200"
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={feedback}
                    aria-label="Not helpful"
                    className="text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-200"
                  >
                    <ThumbsDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={dismiss}
                    aria-label="Dismiss"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function QueueCardRow({
  card,
  reduce,
  onOpenLead,
}: {
  card: QueueCard;
  reduce: boolean;
  onOpenLead: (l: LeadInfo) => void;
}) {
  const urgency = URGENCY_STYLES[card.urgencyTag];

  const handleCardClick = () =>
    onOpenLead({
      id: card.id,
      name: card.customerName,
      vehicle: card.vehicle,
      channel: card.channel,
      context: card.whyLine,
      messagePreview: card.messagePreview,
    });

  const fallbackPreview = `Last activity: ${card.timeContext} — no response.`;
  const preview = card.messagePreview ?? fallbackPreview;

  return (
    <MotionPanelCard
      initial={reduce ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      onClick={handleCardClick}
      interactive
      className="mb-2 px-4 py-3"
    >
      <div className="mb-1 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-[14px] font-semibold text-foreground">
            {card.customerName}
          </span>
          <span className="text-muted-foreground/60">·</span>
          <span className="whitespace-nowrap text-[12px] text-muted-foreground">
            {card.timeContext}
          </span>
          <StatusBadge tone={urgency.tone}>{card.urgencyTag}</StatusBadge>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleCardClick();
          }}
          className="shrink-0 rounded-md bg-transparent px-2 py-1 text-[12px] font-medium text-foreground transition-colors hover:bg-accent/40"
        >
          {card.actionLabel} →
        </button>
      </div>
      <div className="mb-2 truncate text-[11px] text-muted-foreground">{card.whyLine}</div>
      <p className="line-clamp-1 text-[11px] italic text-foreground/75">{preview}</p>
    </MotionPanelCard>
  );
}

type Appointment = {
  id: string;
  time: string;
  customer: string;
  vehicle: string;
  status: "confirmed" | "unconfirmed";
};

const APPOINTMENTS: Appointment[] = [
  {
    id: "a1",
    time: "10:00 AM",
    customer: "Jordan Blake",
    vehicle: "RAV4 Hybrid",
    status: "confirmed",
  },
  {
    id: "a2",
    time: "11:30 AM",
    customer: "Lena Park",
    vehicle: "F-150 Lariat",
    status: "confirmed",
  },
  { id: "a3", time: "2:00 PM", customer: "Alex Romano", vehicle: "Model Y", status: "unconfirmed" },
  {
    id: "a4",
    time: "4:30 PM",
    customer: "Hana Suzuki",
    vehicle: "CR-V Touring",
    status: "confirmed",
  },
];

function AppointmentsStrip() {
  const appts = APPOINTMENTS;
  const unconfirmedCount = appts.filter((a) => a.status === "unconfirmed").length;

  return (
    <Panel
      title="Today's appointments"
      count={appts.length}
      icon={<CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />}
      className="mt-6"
      action={
        appts.length > 0 ? (
          unconfirmedCount > 0 ? (
            <StatusBadge tone="warning">{unconfirmedCount} needs confirmation</StatusBadge>
          ) : (
            <span className="text-[11px] text-muted-foreground">All confirmed</span>
          )
        ) : undefined
      }
    >
      {appts.length === 0 ? (
        <PanelCard className="py-3 text-center text-[12px] text-muted-foreground">
          No appointments scheduled today.{" "}
          <a href="/leads" className="text-foreground underline-offset-2 hover:underline">
            Time to book some →
          </a>
        </PanelCard>
      ) : (
        <PanelCard padding="sm" className="divide-y divide-border/60 px-4 py-1">
          {appts.map((a) => (
            <div
              key={a.id}
              onClick={() => console.log("appt:", a.id)}
              className="flex cursor-pointer items-center gap-2 py-1.5 text-[12px] hover:bg-muted/30"
            >
              <span className="font-mono font-semibold text-foreground">{a.time}</span>
              <span className="text-muted-foreground">·</span>
              <span className="text-foreground">{a.customer}</span>
              <span className="text-muted-foreground">·</span>
              <span className="text-muted-foreground">{a.vehicle}</span>
              {a.status === "unconfirmed" && (
                <>
                  <AlertCircle className="ml-1 h-3.5 w-3.5 text-amber-600" />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toast.success(`Confirmation sent to ${a.customer}`);
                    }}
                    className="ml-2 cursor-pointer text-[11px] text-amber-700 hover:text-amber-900 dark:text-amber-400 dark:hover:text-amber-200"
                  >
                    Confirm
                  </button>
                </>
              )}
            </div>
          ))}
        </PanelCard>
      )}
    </Panel>
  );
}

type Role = "salesperson" | "admin";

const SP_USER = { name: "Sarah Allen", initials: "SA", streakDays: 7, isTopResponder: true };
const SP_STATS = {
  repliesSent: 18,
  appointmentsBooked: 4,
  dealsClosed: 2,
  responseTimeMinutes: 4,
  responseTimeImproved: true,
};
const ADMIN_USER = { name: "Admin View", initials: "AD", streakDays: 0, isTopResponder: false };
const ADMIN_STATS = {
  repliesSent: 127,
  appointmentsBooked: 12,
  dealsClosed: 4,
  responseTimeMinutes: 6,
  responseTimeImproved: false,
};

function PersonalSidebar({ reduce, role }: { reduce: boolean; role: Role }) {
  const isAdmin = role === "admin";
  const user = isAdmin ? ADMIN_USER : SP_USER;
  const stats = isAdmin ? ADMIN_STATS : SP_STATS;
  const sectionLabel = isAdmin ? "Team Today" : "Your Day";
  const subLine = isAdmin
    ? "Team performing 12% above last week"
    : `${user.streakDays >= 3 ? "🔥 " : ""}${user.streakDays}-day streak${user.isTopResponder ? " · Top responder" : ""}`;
  const tipText = isAdmin
    ? "Sarah Allen is your top responder this week — 4min avg vs team's 6min. Worth recognizing."
    : "You close 2× faster when you reply within 5 min. Right now you're at 4m. Keep it up.";

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, x: 8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.32, ease: "easeOut", delay: reduce ? 0 : 0.15 }}
      className="lg:sticky lg:top-6 lg:self-start lg:max-h-[calc(100vh-3rem)] overflow-y-auto rounded-xl border border-border/60 bg-card p-4"
    >
      <div className="mb-4 flex items-center gap-3">
        <motion.div
          initial={reduce ? false : { scale: 1 }}
          animate={reduce ? undefined : { scale: [1, 1.05, 1] }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.3 }}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-600 text-sm font-semibold text-white"
        >
          {user.initials}
        </motion.div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-foreground">{user.name}</div>
          <div className="text-[10px] text-muted-foreground">{subLine}</div>
        </div>
      </div>

      <div className="border-t border-border/60 pt-3">
        <div className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {sectionLabel}
        </div>
        <motion.div
          initial={reduce ? false : "hidden"}
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.04, delayChildren: 0.2 } },
          }}
        >
          <StatRow label="Replies sent" value={stats.repliesSent} reduce={reduce} />
          <StatRow
            label="Appointments booked"
            value={stats.appointmentsBooked}
            positive={stats.appointmentsBooked > 0}
            reduce={reduce}
          />
          <StatRow
            label="Deals closed"
            value={stats.dealsClosed}
            positive={stats.dealsClosed > 0}
            reduce={reduce}
          />
          <StatRow
            label={isAdmin ? "Team avg response" : "Response time"}
            value={`${stats.responseTimeMinutes}m`}
            improved={!isAdmin && stats.responseTimeImproved}
            reduce={reduce}
          />
        </motion.div>
      </div>

      <DriveeTipCard text={tipText} reduce={reduce} />
    </motion.div>
  );
}

function StatRow({
  label,
  value,
  positive,
  improved,
  reduce,
}: {
  label: string;
  value: number | string;
  positive?: boolean;
  improved?: boolean;
  reduce?: boolean;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 4 },
        show: { opacity: 1, y: 0, transition: { duration: 0.2, ease: "easeOut" } },
      }}
      className="mb-2.5 flex items-center justify-between"
    >
      <span className="text-[12px] text-muted-foreground">{label}</span>
      <span
        className={cn(
          "text-base font-semibold tabular-nums",
          positive ? "text-emerald-700 dark:text-emerald-400" : "text-foreground",
        )}
        style={{ fontFeatureSettings: "'tnum'" }}
      >
        {value}
        {improved && (
          <span className="ml-1 text-[10px] text-emerald-600 dark:text-emerald-400">↓</span>
        )}
      </span>
      {void reduce}
    </motion.div>
  );
}

function DriveeTipCard({ text, reduce }: { text: string; reduce: boolean }) {
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const handleFeedback = (v: "up" | "down") => {
    setFeedback(v);
    console.log("tip feedback:", v);
  };

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: "easeOut", delay: reduce ? 0 : 0.45 }}
      className="mt-4 rounded-lg border border-purple-200/60 bg-purple-50 p-3 transition-colors hover:border-purple-300/80 dark:border-purple-800/40 dark:bg-purple-950/30"
    >
      <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-purple-700 dark:text-purple-300">
        ✦ Drivee Tip
      </div>
      <p className="text-[12px] leading-relaxed text-foreground">
        {feedback ? "Got it — we'll learn from this." : text}
      </p>
      {!feedback && (
        <div className="mt-2 flex items-center justify-between border-t border-purple-200/40 pt-2 dark:border-purple-800/30">
          <span className="text-[10px] text-muted-foreground">Was this helpful?</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleFeedback("up")}
              className="text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-200"
              aria-label="Helpful"
            >
              <ThumbsUp className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => handleFeedback("down")}
              className="text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-200"
              aria-label="Not helpful"
            >
              <ThumbsDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}

// ============================================================================
// Shared Lead Drawer
// ============================================================================

function LeadDrawer({
  open,
  onOpenChange,
  lead,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  lead: LeadInfo | null;
}) {
  const synthetic: Lead2 | null = useMemo(() => {
    if (!lead) return null;
    const match = leads2.find((l) => l.customerName.toLowerCase() === lead.name.toLowerCase());
    if (match) {
      return lead.messagePreview
        ? { ...match, aiInsights: [...match.aiInsights, `"${lead.messagePreview}"`] }
        : match;
    }
    const insights = [lead.context, lead.messagePreview ? `"${lead.messagePreview}"` : null].filter(
      Boolean,
    ) as string[];
    return {
      id: lead.id,
      customerName: lead.name,
      score: 72,
      aiInsights: insights.length ? insights : ["Active lead"],
      vehicleName: lead.vehicle ?? "Vehicle of interest",
      vehicleTrim: "—",
      vehiclePrice: 0,
      status: "Working",
      assignedSalespersonId: null,
      assignedSalespersonName: "Sarah Allen",
      lastActivityAt: new Date(),
      lastActivityChannel: (lead.channel?.toLowerCase() as Lead2["lastActivityChannel"]) ?? "sms",
      segments: [],
    };
  }, [lead]);

  return (
    <Lead2Drawer
      lead={open ? synthetic : null}
      preStage={null}
      onClose={() => onOpenChange(false)}
    />
  );
}

// ============================================================================
// Exported surface for use on the home `/` page.
// Renders the same Drivee Impact + Customer Waiting + Priority Queue +
// Appointments + Bottom HUD experience, but with Customer Waiting placed
// full-width directly under Drivee Impact.
// ============================================================================

export function DriveeImpactSurface({ embedded = false }: { embedded?: boolean } = {}) {
  const reduce = !!useReducedMotion();
  const [metrics, setMetrics] = useState<Metric[]>(INITIAL_METRICS);
  const [flashId, setFlashId] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const [updatedAt, setUpdatedAt] = useState(Date.now());
  const [openLead, setOpenLead] = useState<LeadInfo | null>(null);
  const handleOpenLead = (c: LeadInfo) => setOpenLead(c);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30 * 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const wait = Math.random() * 30_000 + 15_000;
      timeout = setTimeout(() => {
        const candidates = ["promises-kept", "appointments-booked"];
        const id = candidates[Math.floor(Math.random() * candidates.length)];
        setMetrics((prev) =>
          prev.map((m) =>
            m.id === id ? { ...m, value: m.value + 1, lastBumpAt: Date.now(), bumpAmount: 1 } : m,
          ),
        );
        setFlashId(id);
        setUpdatedAt(Date.now());
        setNow(Date.now());
        setTimeout(() => setFlashId(null), 600);
        schedule();
      }, wait);
    };
    schedule();
    return () => clearTimeout(timeout);
  }, []);

  return (
    <>
      <div className="space-y-6">
        <ImpactStrip
          metrics={metrics}
          flashId={flashId}
          updatedAt={updatedAt}
          now={now}
          reduce={reduce}
        />
        <CustomerWaiting reduce={reduce} onOpenLead={handleOpenLead} />
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            <PriorityQueue reduce={reduce} onOpenLead={handleOpenLead} />
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <AppointmentsStrip />
            <MyTasksSection compact />
          </div>
        </div>
      </div>
      {!embedded && <BottomHud reduce={reduce} />}
      {/* FloatingDriveeTip removed — promoted to hero */}
      <LeadDrawer
        open={!!openLead}
        onOpenChange={(v: boolean) => !v && setOpenLead(null)}
        lead={openLead}
      />
    </>
  );
}
