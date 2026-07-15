import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Clock, MessageSquare, UserPlus, ArrowRight } from "lucide-react";
import { AiHandoffIcon } from "@/components/icons/ai-handoff-icon";
import { toast } from "sonner";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TEAM } from "@/lib/team";
import { cn } from "@/lib/utils";
import {
  actionLabelFor,
  buildMockHandoffs,
  computeStatus,
  elapsedMinutes,
  formatDuration,
  formatElapsed,
  type Handoff,
  type HandoffStatus,
} from "@/lib/handoffs-data";

/* -------- Shared hook (single source of truth across page) -------- */

let _shared: Handoff[] | null = null;
const _subs = new Set<(h: Handoff[]) => void>();

function setShared(next: Handoff[]) {
  _shared = next;
  _subs.forEach((fn) => fn(next));
}

export function useHandoffs() {
  // SSR-safe: start empty so server and first client render match.
  // Populate real data after mount to avoid hydration mismatches that
  // break event handlers on sibling components.
  const [handoffs, setHandoffs] = useState<Handoff[]>([]);
  const [, force] = useState(0);

  useEffect(() => {
    if (!_shared) _shared = buildMockHandoffs();
    setHandoffs(_shared);
    const fn = (h: Handoff[]) => setHandoffs(h);
    _subs.add(fn);
    return () => {
      _subs.delete(fn);
    };
  }, []);

  // tick every 30s to recompute status / elapsed time
  useEffect(() => {
    const id = setInterval(() => force((n) => n + 1), 30_000);
    return () => clearInterval(id);
  }, []);

  const enriched = useMemo(() => {
    const now = Date.now();
    return handoffs
      .map((h) => ({
        h,
        status: computeStatus(h, now),
        elapsed: elapsedMinutes(h, now),
      }))
      .sort((a, b) => {
        const order: Record<HandoffStatus, number> = { critical: 0, warning: 1, calm: 2 };
        if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
        return b.elapsed - a.elapsed;
      });
  }, [handoffs]);

  const counts = useMemo(() => {
    const c = { critical: 0, warning: 0, calm: 0, total: enriched.length };
    enriched.forEach((e) => {
      c[e.status] += 1;
    });
    return c;
  }, [enriched]);

  const overall: HandoffStatus = counts.critical ? "critical" : counts.warning ? "warning" : "calm";

  const resolve = (_id: string) => {
    // Demo mode: keep mock entries in place so the queue stays populated.
  };

  const reassign = (id: string, name: string) => {
    setShared((_shared ?? []).map((h) => (h.id === id ? { ...h, assignedTo: name } : h)));
  };

  return { enriched, counts, overall, resolve, reassign };
}

/* -------- Pulse icon -------- */

function PulseIcon({ tone, Icon }: { tone: "warning" | "critical"; Icon: typeof Clock }) {
  const fast = tone === "critical";
  const range = fast ? [0.5, 1, 0.5] : [0.7, 1, 0.7];
  const dur = fast ? 1.6 : 2.4;
  const color =
    tone === "critical" ? "text-rose-600 dark:text-rose-400" : "text-amber-700 dark:text-amber-400";
  return (
    <motion.span
      animate={{ opacity: range }}
      transition={{ duration: dur, repeat: Infinity, ease: "easeInOut" }}
      className={cn("inline-flex", color)}
    >
      <Icon className="h-4 w-4" />
    </motion.span>
  );
}

/* -------- Status pill -------- */

function StatusBadge({ status, big = false }: { status: HandoffStatus; big?: boolean }) {
  if (status === "critical") {
    return (
      <span
        className={cn(
          "uppercase tracking-wider font-semibold rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300",
          big ? "text-[10px] px-2 py-0.5" : "text-[9px] px-1.5 py-0.5",
        )}
      >
        Overdue
      </span>
    );
  }
  if (status === "warning") {
    return (
      <span
        className={cn(
          "uppercase tracking-wider font-medium rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300",
          big ? "text-[10px] px-2 py-0.5" : "text-[9px] px-1.5 py-0.5",
        )}
      >
        Due soon
      </span>
    );
  }
  return (
    <span
      className={cn(
        "uppercase tracking-wider font-medium rounded-full bg-muted text-muted-foreground",
        big ? "text-[10px] px-2 py-0.5" : "text-[9px] px-1.5 py-0.5",
      )}
    >
      Waiting
    </span>
  );
}

/* -------- Strip (empty-state, above greeting) -------- */

export function CustomerWaitingStrip() {
  const { enriched, counts, overall, resolve, reassign } = useHandoffs();

  // Live 1s ticker for precise countdown display
  const [, tick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);

  // Don't render unless at least one warning or critical exists
  if (counts.critical === 0 && counts.warning === 0) return null;

  const headline = enriched.find((e) => e.status === overall) ?? enriched[0];
  if (!headline) return null;

  const isCritical = overall === "critical";
  const longestText = formatElapsed(headline.elapsed);
  const overdueBy = isCritical
    ? formatDuration(Math.max(0, headline.elapsed - headline.h.slaMinutes))
    : null;

  // SLA countdown — precise remaining time (seconds) vs original SLA window
  const slaMin = Math.max(1, headline.h.slaMinutes);
  const slaMs = slaMin * 60_000;
  const elapsedMs = Math.max(0, Date.now() - headline.h.promisedAt.getTime());
  const remainingMs = slaMs - elapsedMs;
  const remainingPct = Math.max(0, Math.min(100, (remainingMs / slaMs) * 100));
  const overdueMs = Math.max(0, -remainingMs);

  const fmtClock = (ms: number) => {
    const total = Math.floor(ms / 1000);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const pad = (n: number) => String(n).padStart(2, "0");
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  };

  // Bar color shifts as time runs out
  const barGradient = isCritical
    ? "from-rose-500 via-rose-600 to-rose-500"
    : remainingPct < 25
      ? "from-rose-400 via-rose-500 to-amber-500"
      : remainingPct < 50
        ? "from-amber-400 via-amber-500 to-amber-600"
        : "from-emerald-400 via-amber-400 to-amber-500";

  return (
    <AnimatePresence>
      <motion.section
        key="customer-waiting-strip"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.32, ease: "easeOut" }}
        layout
        className={cn(
          "relative overflow-hidden mb-6 rounded-xl px-4 py-3 pt-4 transition-colors duration-[600ms]",
          "border border-border bg-card",
        )}
      >
        {/* SLA countdown line — thin top accent */}
        <div
          className={cn(
            "absolute inset-x-0 top-0 h-[2px]",
            isCritical
              ? "bg-rose-100/70 dark:bg-rose-950/40"
              : "bg-amber-100/70 dark:bg-amber-950/30",
          )}
        >
          {isCritical ? (
            <motion.div
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
              className="h-full w-full bg-rose-500"
            />
          ) : (
            <motion.div
              animate={{ width: `${remainingPct}%` }}
              transition={{ duration: 0.6, ease: "linear" }}
              className={cn("h-full bg-gradient-to-r", barGradient)}
            />
          )}
        </div>

        {/* Header row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <PulseIcon
              tone={isCritical ? "critical" : "warning"}
              Icon={isCritical ? AlertTriangle : Clock}
            />
            <span
              className={cn(
                "text-[12px] font-semibold",
                isCritical
                  ? "text-rose-900 dark:text-rose-200"
                  : "text-amber-900 dark:text-amber-200",
              )}
            >
              {isCritical
                ? `OVERDUE · ${counts.critical} critical · longest ${formatDuration(headline.elapsed)} waiting`
                : `${counts.warning + counts.critical} customer${counts.warning + counts.critical === 1 ? "" : "s"} waiting · longest ${formatDuration(headline.elapsed)}`}
            </span>
          </div>
          <CustomerWaitingViewAll
            label={`View all ${counts.total} →`}
            tone={isCritical ? "critical" : "warning"}
          />
        </div>

        {/* Precise SLA countdown panel */}
        <div className={cn("mt-2.5 rounded-lg px-3 py-2 border border-border bg-muted/30")}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={cn(
                  "text-[10px] uppercase tracking-wider font-semibold",
                  isCritical
                    ? "text-rose-700 dark:text-rose-300"
                    : "text-amber-800 dark:text-amber-300",
                )}
              >
                {isCritical ? "Overdue by" : "Time left to respond"}
              </span>
              <motion.span
                key={isCritical ? "over" : "left"}
                animate={isCritical ? { opacity: [0.85, 1, 0.85] } : { opacity: 1 }}
                transition={
                  isCritical
                    ? { duration: 1.4, repeat: Infinity, ease: "easeInOut" }
                    : { duration: 0.2 }
                }
                className={cn(
                  "font-mono font-bold tabular-nums text-base leading-none",
                  isCritical
                    ? "text-rose-700 dark:text-rose-300"
                    : remainingPct < 25
                      ? "text-rose-700 dark:text-rose-300"
                      : "text-amber-800 dark:text-amber-200",
                )}
              >
                {fmtClock(isCritical ? overdueMs : remainingMs)}
              </motion.span>
            </div>
            <span className="text-[10px] text-muted-foreground tabular-nums">
              SLA {formatDuration(slaMin)} · {Math.round(remainingPct)}% left
            </span>
          </div>

          {/* Segmented progress bar with quartile markers */}
          <div className="relative mt-1.5 h-2 rounded-full bg-muted/70 overflow-hidden">
            <motion.div
              animate={{ width: `${isCritical ? 100 : remainingPct}%` }}
              transition={{ duration: 0.6, ease: "linear" }}
              className={cn("h-full rounded-full bg-gradient-to-r", barGradient)}
            />
            {/* Quartile tick marks */}
            {[25, 50, 75].map((p) => (
              <span
                key={p}
                className="absolute top-0 bottom-0 w-px bg-background/60"
                style={{ left: `${p}%` }}
              />
            ))}
          </div>
        </div>

        {/* Inline most-urgent handoff */}
        <div className={cn("mt-2 rounded-lg px-3 py-2.5 bg-muted/30")}>
          <div className="flex items-center justify-between gap-3">
            <div className="text-[12px] min-w-0">
              <span className="font-semibold text-foreground">{headline.h.customerName}</span>
              <span className="text-muted-foreground"> · </span>
              <span className="text-foreground/80">
                {headline.h.promiseLabel}
                {isCritical ? ` for ${headline.h.vehicle}` : ""}
              </span>
              <span className="text-muted-foreground"> · </span>
              <span
                className={cn(
                  "font-medium",
                  isCritical
                    ? "text-rose-700 dark:text-rose-300 font-semibold"
                    : "text-amber-700 dark:text-amber-400",
                )}
              >
                {longestText}
                {overdueBy ? ` · ${overdueBy} overdue` : ""}
              </span>
            </div>
            <StatusBadge status={overall} big />
          </div>
          <div className="text-[11px] italic text-muted-foreground mt-1">
            Sofia: “{headline.h.promiseText}”
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            <button
              onClick={() => {
                resolve(headline.h.id);
                toast.success(`Taken care of`);
              }}
              className="text-xs px-3 py-1.5 rounded-md font-medium bg-foreground text-background hover:bg-foreground/90"
            >
              {actionLabelFor(headline.h.promiseType)}
            </button>
            <button
              onClick={() => toast(`Opening chat`)}
              className="text-xs px-3 py-1.5 rounded-md bg-transparent border border-border/60 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              Open conversation
            </button>
            <ReassignMenu
              onPick={(name) => {
                reassign(headline.h.id, name);
                toast(`Handed to ${name}`);
              }}
              triggerClass="text-xs px-3 py-1.5 rounded-md bg-transparent border border-border/60 text-muted-foreground hover:bg-accent hover:text-foreground"
            />
            <button
              onClick={() => {
                resolve(headline.h.id);
                toast(`One down`);
              }}
              className="text-xs px-3 py-1.5 rounded-md bg-transparent border border-border/60 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              Mark resolved
            </button>
          </div>
        </div>
      </motion.section>
    </AnimatePresence>
  );
}

/* -------- Reassign dropdown -------- */

function ReassignMenu({
  onPick,
  triggerClass,
}: {
  onPick: (name: string) => void;
  triggerClass?: string;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={
          triggerClass ??
          "text-[11px] px-2 py-1 rounded-md text-muted-foreground hover:text-foreground"
        }
      >
        Reassign
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        {TEAM.map((m) => (
          <DropdownMenuItem key={m.id} onClick={() => onPick(m.name)} className="text-xs">
            <UserPlus className="h-3 w-3 mr-2" /> {m.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* -------- Pill (category-state header) + Popover -------- */

export function CustomerWaitingPill() {
  const { counts, overall } = useHandoffs();

  // Pill renders only if warning or critical exists
  if (counts.critical === 0 && counts.warning === 0) return null;

  const isCritical = overall === "critical";

  let label: React.ReactNode;
  if (counts.critical > 0 && counts.warning > 0) {
    label = (
      <>
        {counts.critical} overdue · {counts.warning} waiting
      </>
    );
  } else if (counts.critical > 0) {
    label = <>{counts.critical} OVERDUE</>;
  } else {
    const dueSoon = counts.warning;
    label = (
      <>
        {counts.warning + counts.critical} waiting
        {dueSoon > 0 ? <span className="opacity-80"> · due soon</span> : null}
      </>
    );
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <motion.button
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.22 }}
          className={cn(
            "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border cursor-pointer transition-colors duration-[600ms]",
            isCritical
              ? "bg-rose-100 dark:bg-rose-950/50 border-rose-400/60 dark:border-rose-700/50 hover:bg-rose-200/80 dark:hover:bg-rose-900/50"
              : "bg-amber-100 dark:bg-amber-950/40 border-amber-300/60 dark:border-amber-700/40 hover:bg-amber-200 dark:hover:bg-amber-900/50",
          )}
          aria-label="Customers waiting on handoffs"
        >
          <PulseIcon
            tone={isCritical ? "critical" : "warning"}
            Icon={isCritical ? AlertTriangle : Clock}
          />
          <span
            className={cn(
              "text-[11px]",
              isCritical
                ? "font-bold text-rose-900 dark:text-rose-200"
                : "font-semibold text-amber-900 dark:text-amber-200",
            )}
          >
            {label}
          </span>
        </motion.button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={10}
        className="w-96 p-3 bg-popover border border-border/60 rounded-xl shadow-md"
      >
        <CustomerWaitingPopoverContent />
      </PopoverContent>
    </Popover>
  );
}

function CustomerWaitingViewAll({ label, tone }: { label: string; tone: "warning" | "critical" }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className={cn(
            "text-[11px] font-medium shrink-0 hover:underline",
            tone === "critical"
              ? "text-rose-700 dark:text-rose-300 hover:text-rose-900"
              : "text-amber-700 dark:text-amber-400 hover:text-amber-900",
          )}
        >
          {label}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={10}
        className="w-96 p-3 bg-popover border border-border/60 rounded-xl shadow-md"
      >
        <CustomerWaitingPopoverContent />
      </PopoverContent>
    </Popover>
  );
}

function CustomerWaitingPopoverContent({ hideHeader = false }: { hideHeader?: boolean } = {}) {
  const { enriched, counts, resolve } = useHandoffs();

  return (
    <div>
      {!hideHeader && (
        <div className="flex items-center justify-between mb-2 pb-2 border-b border-border/40">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold text-foreground">Customer waiting</span>
            <span className="text-[11px] text-muted-foreground">{counts.total} in queue</span>
          </div>
          <a
            href="/conversations?filter=waiting"
            className="text-[11px] font-medium text-purple-700 dark:text-purple-300 hover:text-purple-800 inline-flex items-center gap-0.5"
            onClick={(e) => {
              e.preventDefault();
              toast("Loading conversations");
            }}
          >
            View all <ArrowRight className="h-3 w-3" />
          </a>
        </div>
      )}

      {enriched.length === 0 ? (
        <div className="py-6 text-center text-[12px] text-emerald-600 dark:text-emerald-400">
          ✓ All caught up
        </div>
      ) : (
        <ul className="divide-y divide-border/30">
          <AnimatePresence initial={false}>
            {enriched.map(({ h, status, elapsed }) => {
              const remaining = h.slaMinutes - elapsed;
              const subText =
                status === "critical"
                  ? `${formatDuration(elapsed)} ago · ${formatDuration(Math.abs(remaining))} overdue`
                  : `${formatDuration(elapsed)} ago · ${formatDuration(Math.max(0, remaining))} remaining`;
              return (
                <motion.li
                  key={h.id}
                  layout
                  initial={false}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.24 }}
                  className="py-2.5 flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[12px] min-w-0 truncate">
                      <span className="font-semibold text-foreground">{h.customerName}</span>
                      <span className="text-muted-foreground"> · </span>
                      <span className="text-foreground/80">{h.promiseLabel}</span>
                    </div>
                    <StatusBadge status={status} />
                  </div>
                  <div className="text-[11px] text-muted-foreground">{subText}</div>
                  {(() => {
                    const pct = Math.min(100, Math.max(0, (elapsed / h.slaMinutes) * 100));
                    const barColor =
                      status === "critical"
                        ? "bg-rose-600"
                        : status === "warning"
                          ? "bg-amber-500"
                          : "bg-emerald-500";
                    return (
                      <div
                        className="h-1 w-full overflow-hidden rounded-full bg-muted"
                        role="progressbar"
                        aria-valuenow={Math.round(pct)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <motion.div
                          className={cn("h-full rounded-full", barColor)}
                          initial={false}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.4, ease: "easeOut" }}
                        />
                      </div>
                    );
                  })()}
                  <div className="text-[10px] italic text-muted-foreground/80 truncate">
                    “{h.promiseText}”
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <button
                      onClick={() => {
                        resolve(h.id);
                        toast.success(`Resolved`);
                      }}
                      className={cn(
                        "text-[11px] px-2 py-1 rounded-md font-medium text-white",
                        status === "critical"
                          ? "bg-rose-600 hover:bg-rose-700"
                          : status === "warning"
                            ? "bg-amber-600 hover:bg-amber-700"
                            : "bg-foreground hover:bg-foreground/90",
                      )}
                    >
                      {actionLabelFor(h.promiseType)}
                    </button>
                    <IconBtn title="Open conversation" onClick={() => toast(`Opening chat`)}>
                      <MessageSquare className="h-3 w-3" />
                    </IconBtn>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}

function IconBtn({
  title,
  onClick,
  children,
}: {
  title: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="h-6 w-6 inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-accent"
    >
      {children}
    </button>
  );
}

/* -------- Top-bar persistent icon button -------- */

export function HandoffsTopBarButton() {
  const { counts, overall } = useHandoffs();
  const attention = counts.critical + counts.warning;
  const isCritical = counts.critical > 0;
  const hasAttention = attention > 0;

  const tooltip = !hasAttention
    ? "No customers waiting"
    : isCritical
      ? `${counts.critical} handoff${counts.critical === 1 ? "" : "s"} past promised time`
      : `${attention} customer handoff${attention === 1 ? "" : "s"} waiting`;

  const subtext =
    counts.critical > 0 && counts.warning > 0
      ? `${counts.critical} overdue · ${counts.warning} due soon · ${counts.calm} being watched`
      : counts.critical > 0
        ? `${counts.critical} overdue · ${counts.calm} being watched`
        : counts.warning > 0
          ? `${counts.warning} due soon · ${counts.calm} being watched`
          : `${counts.calm} being watched`;

  void overall;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          title={tooltip}
          aria-label={tooltip}
          className={cn(
            "relative flex h-8 w-8 items-center justify-center rounded-md transition-colors",
            hasAttention
              ? isCritical
                ? "text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                : "text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <AiHandoffIcon className="h-5 w-5" />
          {hasAttention && (
            <motion.span
              animate={
                isCritical
                  ? { scale: [1, 1.15, 1], opacity: [1, 0.85, 1] }
                  : { scale: 1, opacity: 1 }
              }
              transition={
                isCritical
                  ? { duration: 1.4, repeat: Infinity, ease: "easeInOut" }
                  : { duration: 0.2 }
              }
              className={cn(
                "absolute -right-0.5 -top-0.5 min-w-[16px] h-4 px-1 rounded-full text-[9.5px] font-bold text-white inline-flex items-center justify-center ring-2 ring-background transition-colors duration-[600ms]",
                isCritical ? "bg-rose-600" : "bg-amber-500",
              )}
            >
              {attention}
            </motion.span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={10}
        className="w-96 max-h-[70vh] overflow-y-auto p-3 bg-popover border border-border/60 rounded-xl shadow-md"
      >
        <div className="mb-2 pb-2 border-b border-border/40">
          <div className="text-sm font-semibold text-foreground">Customer Waiting</div>
          <div className="text-[11px] text-muted-foreground mt-0.5">
            Sofia handed these customers to your team.
          </div>
          <div className="text-[11px] text-muted-foreground/80 mt-0.5">{subtext}</div>
        </div>
        <CustomerWaitingPopoverContent hideHeader />
      </PopoverContent>
    </Popover>
  );
}
