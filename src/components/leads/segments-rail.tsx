import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown, TrendingUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { segments, type SegmentKey } from "@/lib/leads-data";
import { DriveeBot } from "@/components/drivee-bot";

type Tone = (typeof segments)[number]["tone"];

const toneBar: Record<Tone, string> = {
  ai: "bg-ai",
  warning: "bg-warning",
  success: "bg-success",
  muted: "bg-muted-foreground/40",
};
const toneCount: Record<Tone, string> = {
  ai: "text-ai",
  warning: "text-warning",
  success: "text-success",
  muted: "text-foreground",
};
const toneHover: Record<Tone, string> = {
  ai: "hover:border-ai/40",
  warning: "hover:border-warning/50",
  success: "hover:border-success/40",
  muted: "hover:border-foreground/20",
};
const toneActive: Record<Tone, string> = {
  ai: "border-ai/60 bg-ai-soft shadow-[0_8px_24px_-12px_color-mix(in_oklab,var(--ai)_45%,transparent)]",
  warning:
    "border-warning/60 bg-warning/10 shadow-[0_8px_24px_-12px_color-mix(in_oklab,var(--warning)_45%,transparent)]",
  success:
    "border-success/55 bg-success/10 shadow-[0_8px_24px_-12px_color-mix(in_oklab,var(--success)_45%,transparent)]",
  muted: "border-foreground/30 bg-card shadow-soft",
};

export function SegmentsRail({
  active,
  onSelect,
}: {
  active: SegmentKey | null;
  onSelect: (key: SegmentKey | null) => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <section className="ai-rail relative rounded-xl border border-panel-border bg-panel p-3 md:p-4 md:pl-20">
      {/* Mobile-only chevron toggle (mascot hidden) */}
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        aria-label={collapsed ? "Expand smart segments" : "Collapse smart segments"}
        aria-expanded={!collapsed}
        className="absolute right-2 top-2 z-10 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
      >
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${collapsed ? "-rotate-90" : ""}`}
        />
      </button>

      <div className="absolute -left-3 -top-7 hidden select-none flex-col items-center gap-1 md:flex">
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand smart segments" : "Collapse smart segments"}
          aria-expanded={!collapsed}
          className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-ai/60"
        >
          <DriveeBot
            size={64}
            variant="bot-solid"
            mood="thinking"
            interactive
            driveIn
            driveInFrom={105}
            title={collapsed ? "Show segments" : "Hide segments"}
          />
        </button>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand smart segments" : "Collapse smart segments"}
          className="group inline-flex items-center gap-1 rounded-full border border-border bg-background/80 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground shadow-soft backdrop-blur transition-colors hover:border-ai/40 hover:text-foreground"
        >
          <ChevronDown
            className={`h-3 w-3 transition-transform ${collapsed ? "-rotate-90" : ""}`}
          />
          {collapsed ? "Show" : "Hide"}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {collapsed ? (
          <motion.div
            key="collapsed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              {segments.map((s) => {
                const isActive = active === s.key;
                return (
                  <button
                    key={s.key}
                    onClick={() => onSelect(isActive ? null : s.key)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      isActive
                        ? toneActive[s.tone]
                        : `border-border ${toneHover[s.tone]} hover:bg-card`
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${toneBar[s.tone]}`} />
                    <span className="text-foreground">{s.label}</span>
                    <span className={`num text-[13px] font-semibold ${toneCount[s.tone]}`}>
                      {s.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="expanded"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              {segments.map((s, i) => {
                const isActive = active === s.key;
                return (
                  <motion.button
                    key={s.key}
                    onClick={() => onSelect(isActive ? null : s.key)}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.985 }}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      opacity: { duration: 0.32, ease: [0.16, 1, 0.3, 1], delay: 0.04 * i },
                      y: { duration: 0.18, ease: [0.16, 1, 0.3, 1] },
                      scale: { type: "tween", duration: 0.14, ease: "easeOut" },
                    }}
                    className={`group relative overflow-hidden rounded-lg border bg-card p-3 pl-3.5 text-left transition-all ${
                      isActive
                        ? toneActive[s.tone]
                        : `border-border ${toneHover[s.tone]} hover:shadow-sm`
                    }`}
                  >
                    {/* tone accent bar */}
                    <span
                      aria-hidden
                      className={`absolute left-0 top-0 h-full w-[3px] ${toneBar[s.tone]} ${
                        isActive ? "opacity-100" : "opacity-60 group-hover:opacity-100"
                      } transition-opacity`}
                    />

                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[12px] font-semibold text-foreground">{s.label}</span>
                      <div className="flex items-baseline gap-1">
                        <PulsingCount
                          value={s.count}
                          className={`num text-[22px] font-semibold leading-none ${toneCount[s.tone]}`}
                        />
                        {s.delta ? (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-success">
                            <TrendingUp className="h-2.5 w-2.5" />+{s.delta}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <p className="mt-1 line-clamp-1 text-[11px] text-muted-foreground">{s.hint}</p>

                    <div className="mt-2 flex items-center justify-between gap-2 border-t border-border/60 pt-1.5">
                      <span className="truncate text-[10px] font-medium text-foreground/70">
                        {s.impact ?? "Worth a look"}
                      </span>
                      <ArrowUpRight
                        className={`h-3 w-3 shrink-0 transition-all ${
                          isActive
                            ? "text-foreground"
                            : "text-muted-foreground/60 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                        }`}
                      />
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function PulsingCount({ value, className }: { value: number; className?: string }) {
  const prev = useRef(value);
  const [pulse, setPulse] = useState(false);
  useEffect(() => {
    if (prev.current !== value) {
      setPulse(true);
      prev.current = value;
      const id = setTimeout(() => setPulse(false), 720);
      return () => clearTimeout(id);
    }
  }, [value]);
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0.4, y: -2 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`${className ?? ""} inline-block rounded ${pulse ? "count-pulse" : ""}`}
    >
      {value}
    </motion.span>
  );
}
