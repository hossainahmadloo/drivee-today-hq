import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Send,
  Pencil,
  Calendar,
  MoreHorizontal,
  Sparkles,
  Check,
  ArrowRight,
  MessageSquare,
} from "lucide-react";
import { priorityQueue, type PriorityItem } from "@/lib/mock-data";
import { DriveeBot } from "./drivee-bot";

const priorityStyles = {
  high: "bg-destructive/10 text-destructive ring-destructive/20",
  medium: "bg-warning/15 text-warning ring-warning/30",
  low: "bg-muted text-muted-foreground ring-border",
} as const;

const confidenceStyles = {
  "Ready to send": "bg-success/12 text-success ring-success/25",
  "Needs review": "bg-warning/15 text-warning ring-warning/30",
  "High-value lead": "bg-ai-soft text-ai ring-ai/25",
} as const;

const confidenceDot = {
  "Ready to send": "bg-success",
  "Needs review": "bg-warning",
  "High-value lead": "bg-ai",
} as const;

function QueueCard({ item, onSent }: { item: PriorityItem; onSent: (id: string) => void }) {
  const [sent, setSent] = useState(false);
  const [booked, setBooked] = useState(false);

  const handleSend = () => {
    setSent(true);
    setTimeout(() => onSent(item.id), 620);
  };

  const handleBook = () => {
    setBooked(true);
    setTimeout(() => setBooked(false), 1400);
  };

  const isReady = item.confidence === "Ready to send";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{
        opacity: 0,
        x: 24,
        scale: 0.98,
        filter: "blur(2px)",
        transition: { duration: 0.36, ease: [0.16, 1, 0.3, 1] },
      }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className={`hover-lift relative overflow-hidden rounded-xl border bg-card shadow-soft transition-colors ${
        sent ? "border-success/40 success-sweep" : "border-border"
      }`}
    >
      <div className="p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-muted to-accent text-[12px] font-semibold text-foreground">
            {item.initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="truncate text-[14px] font-semibold text-foreground">
                {item.customer}
              </h3>
              <span
                className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset ${priorityStyles[item.priority]}`}
              >
                {item.priority}
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-muted-foreground">
              <span className="truncate">{item.vehicle}</span>
              <span className="text-border">•</span>
              <span>{item.channel}</span>
              <span className="text-border">•</span>
              <span>waiting {item.waitTime}</span>
            </div>
          </div>
          <button className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>

        {/* Customer message */}
        <div className="mt-4">
          <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            <MessageSquare className="h-3 w-3" />
            Customer message
            <span className="text-border">·</span>
            <span className="font-medium normal-case tracking-normal">
              {item.customer.split(" ")[0]} via {item.channel}
            </span>
          </div>
          <div className="rounded-lg bg-muted/50 px-3.5 py-2.5">
            <p className="text-[13px] leading-relaxed text-foreground/80">{item.inbound}</p>
          </div>
        </div>

        {/* Drivee suggested reply — the magic */}
        <div className="mt-3">
          <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-ai">
            <DriveeBot size={12} interactive />
            Drivee suggested reply
          </div>
          <motion.div
            layout
            className="ai-surface ai-rail relative overflow-hidden rounded-lg p-3.5"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Draft
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ring-inset ${confidenceStyles[item.confidence]}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${confidenceDot[item.confidence]}`} />
                {item.confidence}
              </span>
            </div>
            <p className="mt-2 text-[13.5px] leading-relaxed text-foreground">{item.draft}</p>
            <div className="mt-2.5 border-t border-ai/10 pt-2">
              <div className="mb-0.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-ai/80">
                <Sparkles className="h-3 w-3" />
                Why now
              </div>
              <p className="text-[11.5px] leading-relaxed text-muted-foreground">{item.reason}</p>
            </div>
          </motion.div>
        </div>

        <div className="mt-3.5 flex items-center gap-1.5">
          <motion.button
            onClick={handleSend}
            disabled={sent}
            whileTap={{ scale: 0.96 }}
            whileHover={!sent ? { y: -1 } : undefined}
            transition={{ type: "spring", stiffness: 400, damping: 22 }}
            className={`group/send relative inline-flex items-center gap-1.5 overflow-hidden rounded-md px-3 py-1.5 text-[12px] font-semibold transition-colors ${
              sent
                ? "bg-success text-success-foreground pulse-success"
                : "bg-foreground text-background hover:bg-foreground/90"
            }`}
          >
            {sent ? (
              <>
                <Check className="h-3.5 w-3.5 text-success-foreground" /> Sent
              </>
            ) : (
              <>
                {isReady && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-ai/30 to-transparent transition-transform duration-700 group-hover/send:translate-x-full"
                  />
                )}
                <Send className="h-3.5 w-3.5" />
                <span className="relative">Send reply</span>
              </>
            )}
          </motion.button>
          <button className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-muted">
            <Pencil className="h-3.5 w-3.5" /> Edit
          </button>
          <motion.button
            onClick={handleBook}
            whileTap={{ scale: 0.96 }}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
              booked
                ? "border-success/40 bg-success/10 text-success"
                : "border-border bg-card text-foreground hover:bg-muted"
            }`}
          >
            {booked ? <Check className="h-3.5 w-3.5" /> : <Calendar className="h-3.5 w-3.5" />}
            {booked ? "Booked" : "Book"}
          </motion.button>
          <button className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            View customer <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

function ClearedState({ onReset }: { onReset: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="ai-surface ai-rail flex flex-col items-center justify-center rounded-2xl p-10 text-center"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ai shadow-elevated">
        <DriveeBot size={36} variant="ai-solid" mood="happy" />
      </div>
      <h3 className="mt-4 text-[18px] font-semibold text-foreground">Queue cleared</h3>
      <p className="mt-1 max-w-sm text-[13px] text-muted-foreground">
        Beautiful work. You replied to every priority lead. Drivee suggests reviving cold leads
        next.
      </p>
      <div className="mt-5 flex gap-2">
        <button className="rounded-md bg-ai px-3.5 py-2 text-[12px] font-semibold text-ai-foreground hover:opacity-90">
          Revive cold leads
        </button>
        <button
          onClick={onReset}
          className="rounded-md border border-border bg-card px-3.5 py-2 text-[12px] font-medium text-foreground hover:bg-muted"
        >
          Reset queue
        </button>
      </div>
    </motion.div>
  );
}

export function PriorityQueue({ maxVisible }: { maxVisible?: number } = {}) {
  const [items, setItems] = useState(priorityQueue);

  const handleSent = (id: string) => {
    setItems((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (next.length === 0) {
        confetti({
          particleCount: 90,
          spread: 70,
          startVelocity: 38,
          origin: { y: 0.6 },
          colors: ["#a78bfa", "#8b5cf6", "#22c55e", "#f59e0b"],
        });
      }
      return next;
    });
  };

  return (
    <section>
      <div className="mb-3.5 flex items-end justify-between">
        <div>
          <h2 className="text-[16px] font-semibold tracking-tight text-foreground">
            Priority queue
          </h2>
          <p className="text-[12px] text-muted-foreground">
            Ranked by Drivee AI · {items.length} {items.length === 1 ? "lead" : "leads"} need a
            reply
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-md border border-border bg-card p-0.5 text-[11px] font-medium">
          <button className="rounded px-2 py-1 text-foreground bg-muted">All</button>
          <button className="rounded px-2 py-1 text-muted-foreground hover:text-foreground">
            Hot
          </button>
          <button className="rounded px-2 py-1 text-muted-foreground hover:text-foreground">
            Mine
          </button>
        </div>
      </div>

      <div
        className="space-y-2.5 pr-1"
        style={
          maxVisible ? { maxHeight: `calc(${maxVisible} * 280px)`, overflowY: "auto" } : undefined
        }
      >
        <AnimatePresence mode="popLayout">
          {items.map((item) => (
            <QueueCard key={item.id} item={item} onSent={handleSent} />
          ))}
        </AnimatePresence>
        {items.length === 0 && <ClearedState onReset={() => setItems(priorityQueue)} />}
      </div>
    </section>
  );
}
