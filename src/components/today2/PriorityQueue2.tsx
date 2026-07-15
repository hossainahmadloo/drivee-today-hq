import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Pencil,
  Calendar,
  ArrowRight,
  Check,
  Sparkles,
  Flame,
  Clock,
  AlertTriangle,
  MessageSquare,
} from "lucide-react";
import { toast } from "sonner";
import { queueLeads, type QueueLead, type Urgency } from "@/lib/today2-data";

export type QueueFilter = "all" | "hot" | "slipping" | "overdue" | "mine";

const priorityStyles: Record<QueueLead["priority"], string> = {
  high: "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:ring-rose-900/40",
  medium:
    "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-900/40",
  low: "bg-muted text-muted-foreground ring-border",
};

const urgencyMeta: Record<Urgency, { label: string; cls: string; Icon: typeof Flame }> = {
  hot: {
    label: "HOT",
    cls: "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300",
    Icon: Flame,
  },
  slipping: {
    label: "SLIPPING",
    cls: "bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300",
    Icon: Clock,
  },
  overdue: {
    label: "OVERDUE",
    cls: "bg-orange-100 text-orange-800 dark:bg-orange-950/40 dark:text-orange-300",
    Icon: AlertTriangle,
  },
  "new-reply": {
    label: "NEW REPLY",
    cls: "bg-purple-100 text-purple-800 dark:bg-purple-950/40 dark:text-purple-300",
    Icon: MessageSquare,
  },
};

function LeadCard({
  lead,
  annotate,
  onSent,
}: {
  lead: QueueLead;
  annotate?: string;
  onSent: (id: string) => void;
}) {
  const [sent, setSent] = useState(false);
  const u = urgencyMeta[lead.urgency];
  const UIcon = u.Icon;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 24, transition: { duration: 0.3 } }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="group relative overflow-hidden rounded-xl border border-border bg-card p-5 shadow-soft transition-colors hover:border-border/80"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-muted to-accent text-xs font-semibold">
          {lead.initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-semibold">{lead.customer}</h3>
            <span
              className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset ${priorityStyles[lead.priority]}`}
            >
              {lead.priority}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${u.cls}`}
            >
              <UIcon className="h-3 w-3" />
              {u.label}
            </span>
            <span className="ml-auto font-mono text-[10px] text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
              Drivee Score: {lead.score}
            </span>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
            <span className="truncate">{lead.vehicle}</span>
            <span className="text-border">·</span>
            <span>{lead.channel}</span>
            <span className="text-border">·</span>
            <span>{lead.meta}</span>
          </div>
        </div>
      </div>

      {annotate && (
        <div className="mt-3 rounded-lg border border-purple-200/60 bg-purple-50/60 p-2.5 text-xs text-purple-900 dark:border-purple-900/40 dark:bg-purple-950/30 dark:text-purple-200">
          <span className="font-semibold">Drivee says: </span>
          {annotate}
        </div>
      )}

      <div className="mt-4">
        <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {lead.bodyLabel}
        </div>
        <div className="rounded-lg bg-muted/50 px-3.5 py-2.5">
          <p className="text-[13px] leading-relaxed text-foreground/80">{lead.bodyText}</p>
        </div>
      </div>

      <div className="mt-3">
        <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-purple-700 dark:text-purple-300">
          <Sparkles className="h-3 w-3" />
          {lead.draftLabel}
        </div>
        <div className="rounded-lg border border-purple-200/40 bg-purple-50/40 p-3 dark:border-purple-900/30 dark:bg-purple-950/20">
          <p className="text-[13.5px] leading-relaxed text-foreground">{lead.draft}</p>
          <div className="mt-2 border-t border-purple-200/40 pt-2 text-[11px] text-muted-foreground dark:border-purple-900/30">
            <span className="font-semibold uppercase tracking-wider text-purple-700/80 dark:text-purple-300/80">
              Why now ·{" "}
            </span>
            {lead.why}
          </div>
        </div>
      </div>

      <div className="mt-3.5 flex items-center gap-1.5">
        <button
          onClick={() => {
            setSent(true);
            setTimeout(() => onSent(lead.id), 600);
          }}
          disabled={sent}
          className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
            sent
              ? "bg-emerald-600 text-white"
              : "bg-foreground text-background hover:bg-foreground/90"
          }`}
        >
          {sent ? <Check className="h-3.5 w-3.5" /> : <Send className="h-3.5 w-3.5" />}
          {sent ? "Sent" : lead.actionLabel}
        </button>
        <button className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium hover:bg-muted">
          <Pencil className="h-3.5 w-3.5" /> Edit
        </button>
        <button className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium hover:bg-muted">
          <Calendar className="h-3.5 w-3.5" /> Book
        </button>
        <button className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground">
          View customer <ArrowRight className="h-3 w-3" />
        </button>
      </div>
    </motion.article>
  );
}

export function PriorityQueue2({
  filter,
  setFilter,
  annotateTopId,
}: {
  filter: QueueFilter;
  setFilter: (f: QueueFilter) => void;
  annotateTopId?: string | null;
}) {
  const [items, setItems] = useState(queueLeads);
  const [visible, setVisible] = useState(8);

  const filtered = useMemo(() => {
    let list = items;
    if (filter === "hot") list = list.filter((l) => l.hot || l.urgency === "hot");
    else if (filter === "slipping") list = list.filter((l) => l.urgency === "slipping");
    else if (filter === "overdue") list = list.filter((l) => l.urgency === "overdue");
    else if (filter === "mine") list = list.filter((l) => l.mine);
    return list.sort((a, b) => b.score - a.score);
  }, [items, filter]);

  const onSent = (id: string) => {
    setItems((prev) => prev.filter((l) => l.id !== id));
    toast.success("Reply sent");
  };

  const filters: { id: QueueFilter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "hot", label: "Hot" },
    { id: "slipping", label: "Slipping" },
    { id: "overdue", label: "Overdue" },
    { id: "mine", label: "Mine" },
  ];

  const shown = filtered.slice(0, visible);

  return (
    <section>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Priority queue</h2>
          <p className="text-sm text-muted-foreground">
            Ranked by Drivee AI · {filtered.length} {filtered.length === 1 ? "item" : "items"} need
            attention
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-0.5 text-xs font-medium">
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                filter === f.id
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <motion.div layout className="space-y-4">
        <AnimatePresence mode="popLayout">
          {shown.map((lead, i) => (
            <LeadCard
              key={lead.id}
              lead={lead}
              annotate={
                annotateTopId === lead.id || (i === 0 && annotateTopId === "TOP")
                  ? "Top of queue because they're a returning hot lead with finance pre-qual and an open evening slot tonight."
                  : undefined
              }
              onSent={onSent}
            />
          ))}
        </AnimatePresence>
      </motion.div>

      {filtered.length > visible && (
        <button
          onClick={() => setVisible((v) => v + 4)}
          className="mt-4 w-full rounded-lg border border-border bg-card py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          Load 4 more
        </button>
      )}

      {filtered.length === 0 && (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
          Queue clear for this filter.
        </div>
      )}
    </section>
  );
}
