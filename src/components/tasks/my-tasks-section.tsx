import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  LayoutGrid,
  List,
  Sparkles,
  Undo2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Panel, PanelCard } from "@/components/ui/panel";
import { useRole } from "@/components/role-context";
import { useTasks } from "./tasks-context";
import { TaskRowRich } from "./task-row-rich";
import { TaskCard } from "./task-card";
import { InlineAddTask } from "./inline-add-task";
import {
  bucketLabel,
  dueBucket,
  roleUserId,
  sortByDue,
  type DueBucket,
  type Task,
} from "@/lib/tasks-data";

type ViewMode = "list" | "cards";

const BUCKETS: { key: DueBucket; dot: string; label?: string }[] = [
  { key: "overdue", dot: "bg-destructive" },
  { key: "today", dot: "bg-warning" },
  { key: "tomorrow", dot: "bg-ai" },
  { key: "thisWeek", dot: "bg-sky-500", label: "This week" },
  { key: "later", dot: "bg-muted-foreground/50" },
];

function isCompletedToday(t: Task) {
  if (t.status !== "completed" || !t.completedAt) return false;
  const c = new Date(t.completedAt);
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return c >= start;
}

export function MyTasksSection({ compact = false }: { compact?: boolean } = {}) {
  const { role, name } = useRole();
  const { tasks, toggleComplete, update } = useTasks();
  const userId = roleUserId(role);

  const [view, setView] = useState<ViewMode>(() => {
    if (compact) return "list";
    if (typeof window === "undefined") return "list";
    return (localStorage.getItem("mytasks.view") as ViewMode) || "list";
  });
  useEffect(() => {
    if (compact) return;
    try {
      localStorage.setItem("mytasks.view", view);
    } catch {}
  }, [view, compact]);

  const mine = useMemo(() => tasks.filter((t) => t.assignedTo === userId), [tasks, userId]);
  const open = useMemo(() => mine.filter((t) => t.status === "open").sort(sortByDue), [mine]);
  const doneToday = useMemo(
    () =>
      mine
        .filter(isCompletedToday)
        .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime()),
    [mine],
  );

  const groupedFull = useMemo(() => {
    const map: Record<DueBucket, Task[]> = {
      overdue: [],
      today: [],
      tomorrow: [],
      thisWeek: [],
      later: [],
      none: [],
    };
    for (const t of open) map[dueBucket(t)].push(t);
    // Tasks with no due date show in "Later" bucket per spec
    map.later = [...map.later, ...map.none];
    map.none = [];
    return map;
  }, [open]);
  const grouped = useMemo(() => {
    if (!compact) return groupedFull;
    return {
      overdue: groupedFull.overdue,
      today: groupedFull.today,
      tomorrow: [],
      thisWeek: [],
      later: [],
      none: [],
    } as Record<DueBucket, Task[]>;
  }, [groupedFull, compact]);
  const hasOpenForView = compact
    ? grouped.overdue.length + grouped.today.length > 0
    : open.length > 0;

  const dueToday = grouped.today.length + grouped.overdue.length;
  const totalScheduledToday = dueToday + doneToday.length;
  const progress =
    totalScheduledToday > 0 ? Math.round((doneToday.length / totalScheduledToday) * 100) : 0;

  // Milestone celebration
  const lastMilestone = useRef(0);
  useEffect(() => {
    if (
      doneToday.length > lastMilestone.current &&
      doneToday.length > 0 &&
      doneToday.length % 5 === 0
    ) {
      lastMilestone.current = doneToday.length;
    }
  }, [doneToday.length]);

  return (
    <Panel
      title="Today's Action Board"
      icon={<CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground" />}
      action={
        <>
          {!compact && <ViewToggle view={view} onChange={setView} />}
          <Link
            to="/tasks"
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
              compact ? "text-[11px]" : "text-[12px]",
            )}
          >
            {compact ? "All" : "View all"}
            <ArrowRight className="h-3 w-3" />
          </Link>
        </>
      }
    >
      {/* Summary + progress */}
      <div className="px-1">
        {!compact && (
          <p className="text-[12px] text-muted-foreground">
            Tasks that need a human decision, approval, or follow-up.
          </p>
        )}
        <p
          className={cn(
            "text-muted-foreground",
            compact ? "mt-0.5 text-[11px]" : "mt-1 text-[11.5px]",
          )}
        >
          {!compact && (
            <>
              <span className="font-medium text-foreground">{open.length}</span> open
              <span className="mx-1.5 opacity-50">·</span>
            </>
          )}
          <span className={cn(dueToday > 0 && "text-warning font-medium")}>
            {dueToday} due today
          </span>
          <span className="mx-1.5 opacity-50">·</span>
          <span
            className={cn(
              doneToday.length > 0 && "text-emerald-600 dark:text-emerald-400 font-medium",
            )}
          >
            {doneToday.length} done
          </span>
        </p>

        {/* Progress bar */}
        <div className="mt-2.5 h-[2px] w-full overflow-hidden rounded-full bg-muted/40">
          <motion.div
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className={cn("h-full rounded-full", "bg-foreground/30")}
          />
        </div>
        {!compact && totalScheduledToday > 0 && (
          <div className="mt-1 text-[10.5px] text-muted-foreground">
            <span className="font-medium text-foreground">{doneToday.length}</span> of{" "}
            {totalScheduledToday} done today
          </div>
        )}
      </div>

      {/* Body */}
      <AnimatePresence mode="wait">
        {view === "list" ? (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <ListView
              grouped={grouped}
              doneToday={doneToday}
              hasOpen={hasOpenForView}
              name={name}
              onUndo={(id) => toggleComplete(id)}
            />
          </motion.div>
        ) : (
          <motion.div
            key="cards"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <CardsView
              grouped={grouped}
              doneToday={doneToday}
              onMoveToBucket={(taskId, bucket) => {
                const t = tasks.find((x) => x.id === taskId);
                if (!t) return;
                // If task was completed, re-open it
                if (t.status === "completed") {
                  update(taskId, {
                    status: "open",
                    completedAt: undefined,
                    dueAt: dueAtForBucket(bucket),
                  });
                } else {
                  update(taskId, { dueAt: dueAtForBucket(bucket) });
                }
              }}
              onMoveToDone={(taskId) => {
                const t = tasks.find((x) => x.id === taskId);
                if (!t || t.status === "completed") return;
                toggleComplete(taskId);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </Panel>
  );
}

function ViewToggle({ view, onChange }: { view: ViewMode; onChange: (v: ViewMode) => void }) {
  return (
    <div className="inline-flex items-center rounded-md border border-border bg-card p-0.5 shadow-soft">
      <button
        onClick={() => onChange("list")}
        className={cn(
          "inline-flex items-center gap-1 rounded px-2 py-1 text-[11.5px] font-medium transition",
          view === "list"
            ? "bg-muted text-foreground"
            : "text-muted-foreground hover:text-foreground",
        )}
        aria-pressed={view === "list"}
      >
        <List className="h-3 w-3" /> List
      </button>
      <button
        onClick={() => onChange("cards")}
        className={cn(
          "inline-flex items-center gap-1 rounded px-2 py-1 text-[11.5px] font-medium transition",
          view === "cards"
            ? "bg-muted text-foreground"
            : "text-muted-foreground hover:text-foreground",
        )}
        aria-pressed={view === "cards"}
      >
        <LayoutGrid className="h-3 w-3" /> Cards
      </button>
    </div>
  );
}

function ListView({
  grouped,
  doneToday,
  hasOpen,
  name,
  onUndo,
}: {
  grouped: Record<DueBucket, Task[]>;
  doneToday: Task[];
  hasOpen: boolean;
  name: string;
  onUndo: (id: string) => void;
}) {
  return (
    <PanelCard className="overflow-hidden p-0">
      {!hasOpen ? (
        <EmptyState name={name} />
      ) : (
        <div className="px-1.5 py-1.5">
          {BUCKETS.map((b) => {
            const items = grouped[b.key];
            if (items.length === 0) return null;
            return (
              <BucketGroup key={b.key} label={b.label ?? bucketLabel(b.key)} count={items.length}>
                <div className="flex flex-col">
                  {items.map((t) => (
                    <TaskRowRich key={t.id} task={t} />
                  ))}
                </div>
              </BucketGroup>
            );
          })}
        </div>
      )}

      {/* Done today (collapsible) */}
      {doneToday.length > 0 && <DoneTodaySection items={doneToday} onUndo={onUndo} />}

      <div className="border-t border-border/60 p-2.5">
        <InlineAddTask placeholder="+ Add task..." />
      </div>
    </PanelCard>
  );
}

function BucketGroup({
  label,
  count,
  children,
}: {
  label: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-1.5 last:mb-0">
      <div className="flex items-center gap-2 px-2 pb-0.5 pt-1">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <span className="text-[10px] font-medium text-muted-foreground/70">· {count}</span>
        <div className="ml-2 h-px flex-1 bg-border/60" />
      </div>
      {children}
    </div>
  );
}

function DoneTodaySection({ items, onUndo }: { items: Task[]; onUndo: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t border-border/60">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 px-3 py-1.5 text-left transition hover:bg-muted/40"
      >
        <CheckCircle2 className="h-3 w-3 text-emerald-500/70" />
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Done today
        </span>
        <span className="text-[10px] font-medium text-muted-foreground/70">· {items.length}</span>
        <ChevronDown
          className={cn(
            "ml-auto h-3.5 w-3.5 text-muted-foreground transition-transform",
            open && "rotate-180",
          )}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="px-1.5 pb-1.5">
              {items.map((t) => (
                <DoneRow key={t.id} task={t} onUndo={() => onUndo(t.id)} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const DONE_BAR: Record<Task["source"], string> = {
  sofia: "bg-ai/60",
  self: "bg-muted-foreground/30",
  manager: "bg-warning/60",
  workflow: "bg-violet-500/60",
};

function DoneRow({ task, onUndo }: { task: Task; onUndo: () => void }) {
  const ago = task.completedAt ? timeAgo(task.completedAt) : "";
  return (
    <div className="group flex items-stretch overflow-hidden rounded-md hover:bg-muted/40">
      <div
        className={cn("w-[3px] shrink-0 my-1.5 ml-1 rounded-full", DONE_BAR[task.source])}
        aria-hidden
      />
      <div className="flex flex-1 items-center gap-2 px-2.5 py-1.5">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500/80" />
        <span className="flex-1 truncate text-[12px] text-muted-foreground line-through decoration-muted-foreground/40">
          {task.title}
        </span>
        <span className="text-[10.5px] text-muted-foreground/70">{ago}</span>
        <button
          onClick={onUndo}
          className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground opacity-0 transition hover:bg-muted hover:text-foreground group-hover:opacity-100"
        >
          <Undo2 className="h-3 w-3" /> Undo
        </button>
      </div>
    </div>
  );
}

function timeAgo(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.round(ms / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return `${d}d ago`;
}

function EmptyState({ name }: { name: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-success/15 text-success">
        <CheckCircle2 className="h-5 w-5" />
      </div>
      <h3 className="text-[14px] font-semibold">All clear, {name}</h3>
      <p className="mt-1 max-w-xs text-[12px] text-muted-foreground">
        No open tasks. Sofia <Sparkles className="mx-0.5 inline h-3 w-3 text-ai" /> will surface
        anything you need to handle.
      </p>
    </div>
  );
}

/* ---------- Cards View ---------- */

function dueAtForBucket(bucket: DueBucket): string | undefined {
  const d = new Date();
  if (bucket === "overdue") {
    d.setHours(d.getHours() - 2);
    return d.toISOString();
  }
  if (bucket === "today") {
    // Set to later today, or 1h from now if it's already evening
    const target = new Date();
    target.setHours(Math.min(23, Math.max(target.getHours() + 1, 15)), 0, 0, 0);
    return target.toISOString();
  }
  if (bucket === "tomorrow") {
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    return d.toISOString();
  }
  if (bucket === "thisWeek") {
    d.setDate(d.getDate() + 3);
    d.setHours(10, 0, 0, 0);
    return d.toISOString();
  }
  if (bucket === "later") {
    d.setDate(d.getDate() + 8);
    d.setHours(10, 0, 0, 0);
    return d.toISOString();
  }
  return undefined;
}

function CardsView({
  grouped,
  doneToday,
  onMoveToBucket,
  onMoveToDone,
}: {
  grouped: Record<DueBucket, Task[]>;
  doneToday: Task[];
  onMoveToBucket: (taskId: string, bucket: DueBucket) => void;
  onMoveToDone: (taskId: string) => void;
}) {
  const cols = BUCKETS.filter(
    (b) =>
      grouped[b.key].length > 0 || b.key === "today" || b.key === "overdue" || b.key === "tomorrow",
  );
  return (
    <div
      className="grid gap-3"
      style={{ gridTemplateColumns: `repeat(${cols.length + 1}, minmax(0, 1fr))` }}
    >
      {cols.map((b) => (
        <CardColumn
          key={b.key}
          label={b.label ?? bucketLabel(b.key)}
          dot={b.dot}
          items={grouped[b.key]}
          onDropTask={(taskId) => onMoveToBucket(taskId, b.key)}
          bucketKey={b.key}
        />
      ))}
      <CardColumn
        label="Done today"
        dot="bg-emerald-500"
        items={doneToday}
        done
        onDropTask={(taskId) => onMoveToDone(taskId)}
      />
    </div>
  );
}

function CardColumn({
  label,
  dot,
  items,
  done,
  onDropTask,
  bucketKey,
}: {
  label: string;
  dot: string;
  items: Task[];
  done?: boolean;
  onDropTask: (taskId: string) => void;
  bucketKey?: DueBucket;
}) {
  const [over, setOver] = useState(false);
  return (
    <div
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes("application/x-task-id")) {
          e.preventDefault();
          e.dataTransfer.dropEffect = "move";
          if (!over) setOver(true);
        }
      }}
      onDragLeave={(e) => {
        // only clear if leaving the column itself
        if (e.currentTarget.contains(e.relatedTarget as Node)) return;
        setOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        const id = e.dataTransfer.getData("application/x-task-id");
        setOver(false);
        if (id) onDropTask(id);
      }}
      className={cn(
        "flex min-w-0 flex-col gap-2 rounded-xl border p-2.5 transition-colors",
        over ? "border-ai bg-ai/5 ring-2 ring-ai/30" : "border-transparent",
      )}
    >
      <div className="flex items-center gap-2 px-1">
        <span className={cn("h-1.5 w-1.5 rounded-full", dot)} aria-hidden />
        <span className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <span className="text-[10.5px] font-medium text-muted-foreground/70">· {items.length}</span>
      </div>
      <div className="flex flex-col gap-2">
        {items.length === 0 && (
          <div
            className={cn(
              "rounded-lg border border-dashed px-3 py-6 text-center text-[11.5px] transition-colors",
              over ? "border-ai/60 text-ai" : "border-border/60 text-muted-foreground/70",
            )}
          >
            {over ? "Drop here" : "Nothing here yet ✨"}
          </div>
        )}
        {items.map((t) => (
          <DraggableTaskCard key={t.id} task={t} done={done} />
        ))}
      </div>
      {!done && (
        <div className="pt-1">
          <InlineAddTask placeholder="+ Add task" compact />
        </div>
      )}
    </div>
  );
}

function DraggableTaskCard({ task, done }: { task: Task; done?: boolean }) {
  const [dragging, setDragging] = useState(false);
  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("application/x-task-id", task.id);
        setDragging(true);
      }}
      onDragEnd={() => setDragging(false)}
      className={cn(
        "cursor-grab active:cursor-grabbing transition-opacity",
        dragging && "opacity-40",
        done && "opacity-80",
      )}
    >
      <TaskCard task={task} />
    </div>
  );
}
