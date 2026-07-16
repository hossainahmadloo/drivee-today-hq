import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Plus,
  Sparkles,
  ArrowRight,
  Clock,
  AlertTriangle,
  ShieldCheck,
  MessageSquare,
  Users as UsersIcon,
  Database,
  CalendarCheck,
  ClipboardList,
  Bot,
  User as UserIcon,
  Workflow as WorkflowIcon,
  X,
  Pencil,
  PauseCircle,
  Archive as ArchiveIcon,
  ArchiveRestore,
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ArrowDownAZ,
} from "lucide-react";
import { toast } from "sonner";
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useRole } from "@/components/role-context";
import { useTasks } from "@/components/tasks/tasks-context";
import { QuickAddModal } from "@/components/tasks/quick-add-modal";
import { SyncSofiaDialog } from "@/components/tasks/sync-sofia-dialog";
import {
  formatDueFriendly,
  roleUserId,
  sortByDue,
  dueBucket,
  effectiveHandoffStatus,
  type DueBucket,
  type Task,
  type TaskSource,
  type HandbackData,
} from "@/lib/tasks-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/tasks")({
  head: () => ({
    meta: [
      { title: "Action Board · Drivee" },
      { name: "description", content: "Drivee-assisted action board for your dealership work." },
    ],
  }),
  component: TasksPage,
});

/* ---------------- Task type inference ---------------- */

type TaskType = "approval" | "follow-up" | "coverage" | "crm" | "appointment" | "internal";

const TYPE_META: Record<TaskType, { label: string; icon: typeof ShieldCheck; tone: StatusTone }> = {
  approval: { label: "Approval", icon: ShieldCheck, tone: "warning" },
  "follow-up": { label: "Follow-up", icon: MessageSquare, tone: "ai" },
  coverage: { label: "Coverage", icon: UsersIcon, tone: "ai" },
  crm: { label: "CRM", icon: Database, tone: "neutral" },
  appointment: { label: "Appointment", icon: CalendarCheck, tone: "positive" },
  internal: { label: "Internal", icon: ClipboardList, tone: "neutral" },
};

function inferType(t: Task): TaskType {
  const s = t.title.toLowerCase();
  if (/approv|sign[- ]?off|review .* (rate|spend|proposal)/.test(s)) return "approval";
  if (/cover|backfill|while .* (out|doctor|sick)/.test(s)) return "coverage";
  if (
    /confirm.*appointment|appointment|test drive|delivery/.test(s) ||
    t.entityType === "appointment"
  )
    return "appointment";
  if (/crm|update notes|update .* notes/.test(s)) return "crm";
  if (
    /follow[- ]?up|day-?\d|nurture|reach out|send .* (comparison|match|quote)/.test(s) ||
    t.entityType === "lead"
  )
    return "follow-up";
  return "internal";
}

const SOURCE_LABEL: Record<TaskSource, { label: string; icon: typeof Bot }> = {
  sofia: { label: "Drivee", icon: Bot },
  self: { label: "Manual", icon: UserIcon },
  manager: { label: "Manager", icon: UsersIcon },
  workflow: { label: "Workflow", icon: WorkflowIcon },
};

/* ---------------- AI context per task ---------------- */

type AiContext = { why: string; nextStep: string };

const AI_CONTEXT: Record<string, AiContext> = {
  t1: {
    why: "Marcus mentioned trade-in value during last visit. Comps tighten the offer and protect margin.",
    nextStep: "Pull 3 comps from this week, then send Marcus the trade range.",
  },
  t3: {
    why: "Marcus is waiting on rate approval before deciding. Getting this approved today may keep the deal moving.",
    nextStep: "Get manager approval, then send Marcus the updated payment options.",
  },
  t4: {
    why: "Sarah viewed both vehicles. A side-by-side helps her commit to the RAV4 Hybrid she favored.",
    nextStep: "Send the comparison and offer a same-week test drive.",
  },
  t5: {
    why: "David has 3 hot leads waiting between 1–3pm. Coverage avoids cold drop-offs.",
    nextStep: "Open David's queue, prioritize the warmest first.",
  },
  t8: {
    why: "Henderson opened the financing email twice but didn't reply. They may be price-sensitive.",
    nextStep: "Call once, then send a payment-focused message if no answer.",
  },
};

const FALLBACK_AI: Record<TaskType, AiContext> = {
  approval: {
    why: "This task gates a decision. Clearing it unblocks the next step.",
    nextStep: "Get the approval, then notify the customer.",
  },
  "follow-up": {
    why: "Continuity matters — silence here usually loses the deal.",
    nextStep: "Send a short personalized message and log the touch.",
  },
  coverage: {
    why: "A teammate is unavailable. Their leads risk going cold without you.",
    nextStep: "Open their queue and handle the warmest first.",
  },
  crm: {
    why: "Clean CRM data drives accurate follow-ups and reporting.",
    nextStep: "Update the records, then close out.",
  },
  appointment: {
    why: "Confirmed appointments show up far more often.",
    nextStep: "Confirm and send the calendar invite.",
  },
  internal: {
    why: "Internal task that supports the dealership operation.",
    nextStep: "Complete and close out.",
  },
};

/* ---------------- Page ---------------- */

const BUCKET_ORDER: DueBucket[] = ["overdue", "today", "tomorrow", "thisWeek", "later", "none"];
const BUCKET_LABEL: Record<DueBucket, string> = {
  overdue: "Overdue",
  today: "Today",
  tomorrow: "Tomorrow",
  thisWeek: "This week",
  later: "Later",
  none: "No due date",
};

type StatusKey = "open" | "handoffs" | "completed";
const STATUS_OPTIONS: { value: StatusKey; label: string }[] = [
  { value: "open", label: "Open" },
  { value: "handoffs", label: "Handoffs" },
  { value: "completed", label: "Completed" },
];

const SOURCE_OPTIONS: { value: TaskSource; label: string }[] = [
  { value: "sofia", label: "Drivee" },
  { value: "self", label: "Manual" },
  { value: "manager", label: "Manager" },
  { value: "workflow", label: "Workflow" },
];

const TYPE_OPTIONS: { value: TaskType; label: string }[] = [
  { value: "approval", label: "Approval" },
  { value: "follow-up", label: "Follow-up" },
  { value: "coverage", label: "Coverage" },
  { value: "crm", label: "CRM" },
  { value: "appointment", label: "Appointment" },
  { value: "internal", label: "Internal" },
];

const DUE_OPTIONS: { value: DueBucket; label: string }[] = [
  { value: "overdue", label: "Overdue" },
  { value: "today", label: "Today" },
  { value: "tomorrow", label: "Tomorrow" },
  { value: "thisWeek", label: "This week" },
  { value: "later", label: "Later" },
  { value: "none", label: "No due date" },
];

const PAGE_SIZES = [25, 50, 100] as const;
type PageSize = (typeof PAGE_SIZES)[number];

function TasksPage() {
  const { role } = useRole();
  const userId = roleUserId(role);
  const {
    tasks,
    toggleComplete,
    snooze,
    returnHandoff,
    archive,
    unarchive,
    archiveMany,
    unarchiveMany,
  } = useTasks();
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Filters (multi-select; empty Set = all)
  const [showArchived, setShowArchived] = useState(false);
  const [statusFilter, setStatusFilter] = useState<Set<StatusKey>>(new Set());
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState<Set<TaskSource>>(new Set());
  const [typeFilter, setTypeFilter] = useState<Set<TaskType>>(new Set());
  const [dueFilter, setDueFilter] = useState<Set<DueBucket>>(new Set());

  // Selection & pagination
  const [bulk, setBulk] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSize>(25);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [confirmRestore, setConfirmRestore] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [handbackId, setHandbackId] = useState<string | null>(null);

  const mine = useMemo(() => tasks.filter((t) => t.assignedTo === userId), [tasks, userId]);

  const archivedMine = useMemo(() => mine.filter((t) => !!t.archivedAt), [mine]);
  const activeMine = useMemo(() => mine.filter((t) => !t.archivedAt), [mine]);

  const openAll = activeMine.filter((t) => t.status === "open" && t.kind !== "handoff");
  const completedAll = activeMine.filter((t) => t.status === "completed");
  const handoffAll = activeMine.filter(
    (t) => t.kind === "handoff" && t.handoffStatus !== "returned",
  );

  const statusOf = (t: Task): StatusKey => {
    if (t.kind === "handoff" && t.handoffStatus !== "returned") return "handoffs";
    if (t.status === "completed") return "completed";
    return "open";
  };

  const filterFacets = (pool: Task[]) =>
    pool.filter((t) => {
      if (statusFilter.size > 0 && !statusFilter.has(statusOf(t))) return false;
      if (sourceFilter.size > 0 && !sourceFilter.has(t.source)) return false;
      if (typeFilter.size > 0 && t.kind !== "handoff" && !typeFilter.has(inferType(t)))
        return false;
      if (dueFilter.size > 0 && !dueFilter.has(dueBucket(t))) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay =
          `${t.title} ${t.entitySnapshot?.name ?? ""} ${t.entitySnapshot?.subtext ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

  const tabPool: Task[] = useMemo(() => {
    if (showArchived) {
      return filterFacets(archivedMine).sort((a, b) => {
        const at = a.archivedAt ? new Date(a.archivedAt).getTime() : 0;
        const bt = b.archivedAt ? new Date(b.archivedAt).getTime() : 0;
        return bt - at;
      });
    }
    // Combined active pool: open + handoffs + completed
    const combined = [...openAll, ...handoffAll, ...completedAll];
    return filterFacets(combined).sort((a, b) => {
      // handoffs first (overdue handoffs first), then by due
      const aH = a.kind === "handoff" && a.handoffStatus !== "returned";
      const bH = b.kind === "handoff" && b.handoffStatus !== "returned";
      if (aH !== bH) return aH ? -1 : 1;
      if (aH && bH) {
        const sa = effectiveHandoffStatus(a) === "overdue" ? 0 : 1;
        const sb = effectiveHandoffStatus(b) === "overdue" ? 0 : 1;
        if (sa !== sb) return sa - sb;
      }
      // completed go last
      const aC = a.status === "completed";
      const bC = b.status === "completed";
      if (aC !== bC) return aC ? 1 : -1;
      return sortByDue(a, b);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    showArchived,
    openAll,
    handoffAll,
    completedAll,
    archivedMine,
    statusFilter,
    sourceFilter,
    typeFilter,
    dueFilter,
    search,
  ]);

  useEffect(() => {
    setPage(1);
    setBulk(new Set());
  }, [showArchived, statusFilter, sourceFilter, typeFilter, dueFilter, search]);

  const total = tabPool.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const pageItems = tabPool.slice(start, start + pageSize);
  const rangeStart = total === 0 ? 0 : start + 1;
  const rangeEnd = Math.min(start + pageSize, total);

  // Counts
  const overdueHandoffs = handoffAll.filter((t) => effectiveHandoffStatus(t) === "overdue").length;
  const todayCount = openAll.filter((t) => dueBucket(t) === "today").length;
  const overdueCount = openAll.filter((t) => dueBucket(t) === "overdue").length;
  const approvalCount = openAll.filter((t) => inferType(t) === "approval").length;
  const followUpCount = openAll.filter((t) => inferType(t) === "follow-up").length;
  const coverageCount = openAll.filter((t) => inferType(t) === "coverage").length;
  const leadRelated = openAll.filter((t) => t.entityType === "lead").length;
  const needsActionToday = todayCount + overdueCount;

  // Recommended
  const recommended = useMemo(() => {
    if (showArchived) return null;
    const overdueH = handoffAll.find((t) => effectiveHandoffStatus(t) === "overdue");
    if (overdueH) return overdueH;
    const pool = openAll.slice().sort(sortByDue);
    return (
      pool.find((t) => dueBucket(t) === "overdue" && inferType(t) === "approval") ??
      pool.find((t) => inferType(t) === "approval" && dueBucket(t) === "today") ??
      pool.find((t) => dueBucket(t) === "overdue") ??
      pool.find((t) => dueBucket(t) === "today") ??
      handoffAll[0] ??
      pool[0]
    );
  }, [showArchived, openAll, handoffAll]);

  const selected = selectedId ? (mine.find((t) => t.id === selectedId) ?? null) : null;
  const handbackTask = handbackId ? (mine.find((t) => t.id === handbackId) ?? null) : null;

  const activeFacetCount = statusFilter.size + sourceFilter.size + typeFilter.size + dueFilter.size;

  const clearAllFacets = () => {
    setStatusFilter(new Set());
    setSourceFilter(new Set());
    setTypeFilter(new Set());
    setDueFilter(new Set());

    setSearch("");
  };

  const handleComplete = (t: Task) => {
    toggleComplete(t.id);
    toast.success("Task completed", {
      description: t.title,
      action: { label: "Undo", onClick: () => toggleComplete(t.id) },
    });
    if (selectedId === t.id) setSelectedId(null);
  };

  const handleReturnToAi = () => {
    if (!handbackTask) return;
    returnHandoff(handbackTask.id, null, userId);
    toast.success("Synced with Sofia — handoff complete", {
      description: handbackTask.entitySnapshot?.name ?? handbackTask.title,
    });
    if (selectedId === handbackTask.id) setSelectedId(null);
    setHandbackId(null);
  };

  const handleArchive = (t: Task) => {
    archive(t.id);
    toast.success("Archived", {
      description: t.title,
      action: { label: "Undo", onClick: () => unarchive(t.id) },
    });
    if (selectedId === t.id) setSelectedId(null);
    setBulk((prev) => {
      const next = new Set(prev);
      next.delete(t.id);
      return next;
    });
  };

  const handleRestore = (t: Task) => {
    unarchive(t.id);
    toast.success("Restored", {
      description: t.title,
      action: { label: "Undo", onClick: () => archive(t.id) },
    });
    setBulk((prev) => {
      const next = new Set(prev);
      next.delete(t.id);
      return next;
    });
  };

  const pageIds = pageItems.map((t) => t.id);
  const allPageSelected = pageIds.length > 0 && pageIds.every((id) => bulk.has(id));
  const somePageSelected = pageIds.some((id) => bulk.has(id));

  const togglePageSelection = () => {
    setBulk((prev) => {
      const next = new Set(prev);
      if (allPageSelected) pageIds.forEach((id) => next.delete(id));
      else pageIds.forEach((id) => next.add(id));
      return next;
    });
  };

  const toggleOne = (id: string) => {
    setBulk((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const bulkIds = Array.from(bulk);
  const doBulkArchive = () => {
    archiveMany(bulkIds);
    toast.success(`Archived ${bulkIds.length} task${bulkIds.length === 1 ? "" : "s"}`, {
      action: { label: "Undo", onClick: () => unarchiveMany(bulkIds) },
    });
    setBulk(new Set());
    setConfirmArchive(false);
  };
  const doBulkRestore = () => {
    unarchiveMany(bulkIds);
    toast.success(`Restored ${bulkIds.length} task${bulkIds.length === 1 ? "" : "s"}`, {
      action: { label: "Undo", onClick: () => archiveMany(bulkIds) },
    });
    setBulk(new Set());
    setConfirmRestore(false);
  };

  const isArchivedTab = showArchived;

  return (
    <main className="mx-auto max-w-[1680px] px-6 py-7 xl:px-10">
      {/* Header */}
      <header className="mb-5 flex items-end justify-between gap-4 flex-wrap">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.14em] uppercase font-semibold text-ai mb-1.5">
            <Sparkles className="h-3 w-3" /> Drivee Action Board
          </div>
          <h1 className="text-[22px] font-semibold tracking-tight text-foreground">
            {openAll.length} {openAll.length === 1 ? "task" : "tasks"} open
            <span className="text-muted-foreground font-normal">
              {" "}
              · {needsActionToday} need action today.
            </span>
          </h1>
          <p className="mt-1 text-[12.5px] text-muted-foreground">
            Drivee found {approvalCount} {approvalCount === 1 ? "approval" : "approvals"},{" "}
            {followUpCount} follow-ups, and {coverageCount} coverage{" "}
            {coverageCount === 1 ? "request" : "requests"}.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {overdueHandoffs > 0 && (
              <SummaryChip
                tone="danger"
                label={`${overdueHandoffs} overdue handoff${overdueHandoffs === 1 ? "" : "s"}`}
              />
            )}
            {handoffAll.length > 0 && (
              <SummaryChip
                tone="ai"
                label={`${handoffAll.length} handoff${handoffAll.length === 1 ? "" : "s"} paused`}
              />
            )}
            <SummaryChip tone="warning" label={`${todayCount} due today`} />
            {overdueCount > 0 && <SummaryChip tone="danger" label={`${overdueCount} overdue`} />}
            {approvalCount > 0 && (
              <SummaryChip
                tone="warning"
                label={`${approvalCount} ${approvalCount === 1 ? "approval" : "approvals"}`}
              />
            )}
            {leadRelated > 0 && <SummaryChip tone="ai" label={`${leadRelated} lead-related`} />}
          </div>
        </div>
        <button
          onClick={() => setAdding(true)}
          data-walkthrough="new-task"
          className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-[12px] font-semibold text-background hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" /> New task
        </button>
      </header>

      {/* Recommended */}
      {recommended && !showArchived && (
        <RecommendedTaskCard
          task={recommended}
          onHandle={() => setSelectedId(recommended.id)}
          onSnooze={() => {
            snooze(recommended.id);
            toast("Snoozed until tomorrow 9:00 AM");
          }}
        />
      )}

      {/* Filter bar: search + Filters popover + Archived toggle */}
      <div className="mt-5 mb-3 flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-[280px]">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks…"
            className="h-8 pl-7 text-[12px]"
          />
        </div>

        <Popover>
          <PopoverTrigger asChild>
            <button
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-[12px] hover:bg-muted",
                activeFacetCount > 0 && "border-ai/40 text-ai",
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
              {activeFacetCount > 0 && (
                <span className="rounded-full bg-ai/15 px-1.5 py-px text-[10px] font-semibold text-ai">
                  {activeFacetCount}
                </span>
              )}
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-[340px] p-3 space-y-3">
            <FacetChipGroup
              label="Status"
              value={statusFilter}
              options={STATUS_OPTIONS}
              onChange={setStatusFilter}
            />
            <FacetChipGroup
              label="Source"
              value={sourceFilter}
              options={SOURCE_OPTIONS}
              onChange={setSourceFilter}
            />
            <FacetChipGroup
              label="Type"
              value={typeFilter}
              options={TYPE_OPTIONS}
              onChange={setTypeFilter}
            />
            <FacetChipGroup
              label="Due"
              value={dueFilter}
              options={DUE_OPTIONS}
              onChange={setDueFilter}
            />
            {activeFacetCount > 0 && (
              <button
                onClick={clearAllFacets}
                className="text-[11.5px] text-muted-foreground hover:text-foreground"
              >
                Clear all
              </button>
            )}
          </PopoverContent>
        </Popover>

        <button
          onClick={() => setShowArchived((v) => !v)}
          className={cn(
            "ml-auto inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[12px] font-medium transition-colors",
            showArchived
              ? "border-foreground bg-foreground text-background"
              : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <ArchiveIcon className="h-3.5 w-3.5" />
          {showArchived ? "Viewing archived" : "Archived"}
          <span
            className={cn(
              "rounded-full px-1.5 py-px text-[10px] font-semibold",
              showArchived ? "bg-background/20 text-background" : "bg-muted text-muted-foreground",
            )}
          >
            {archivedMine.length}
          </span>
        </button>
      </div>

      {/* Active facet chips */}
      {(activeFacetCount > 0 || search) && (
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          {search && <FacetChip label={`“${search}”`} onClear={() => setSearch("")} />}
          {Array.from(statusFilter).map((v) => (
            <FacetChip
              key={`s-${v}`}
              label={`Status: ${STATUS_OPTIONS.find((o) => o.value === v)!.label}`}
              onClear={() =>
                setStatusFilter((prev) => {
                  const n = new Set(prev);
                  n.delete(v);
                  return n;
                })
              }
            />
          ))}
          {Array.from(sourceFilter).map((v) => (
            <FacetChip
              key={`src-${v}`}
              label={`Source: ${SOURCE_OPTIONS.find((o) => o.value === v)!.label}`}
              onClear={() =>
                setSourceFilter((prev) => {
                  const n = new Set(prev);
                  n.delete(v);
                  return n;
                })
              }
            />
          ))}
          {Array.from(typeFilter).map((v) => (
            <FacetChip
              key={`t-${v}`}
              label={`Type: ${TYPE_OPTIONS.find((o) => o.value === v)!.label}`}
              onClear={() =>
                setTypeFilter((prev) => {
                  const n = new Set(prev);
                  n.delete(v);
                  return n;
                })
              }
            />
          ))}
          {Array.from(dueFilter).map((v) => (
            <FacetChip
              key={`d-${v}`}
              label={`Due: ${DUE_OPTIONS.find((o) => o.value === v)!.label}`}
              onClear={() =>
                setDueFilter((prev) => {
                  const n = new Set(prev);
                  n.delete(v);
                  return n;
                })
              }
            />
          ))}
          <button
            onClick={clearAllFacets}
            className="ml-1 text-[11.5px] text-muted-foreground hover:text-foreground underline"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Bulk selection bar */}
      <AnimatePresence>
        {bulk.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="mb-3 flex items-center justify-between gap-3 rounded-lg border border-ai/40 bg-ai-soft/50 px-3 py-2"
          >
            <div className="text-[12.5px] font-medium text-foreground">{bulk.size} selected</div>
            <div className="flex items-center gap-2">
              {isArchivedTab ? (
                <button
                  onClick={() => (bulk.size > 1 ? setConfirmRestore(true) : doBulkRestore())}
                  className="inline-flex items-center gap-1 rounded-md bg-foreground px-2.5 py-1 text-[12px] font-semibold text-background hover:opacity-90"
                >
                  <ArchiveRestore className="h-3.5 w-3.5" /> Restore selected
                </button>
              ) : (
                <button
                  onClick={() => (bulk.size > 1 ? setConfirmArchive(true) : doBulkArchive())}
                  className="inline-flex items-center gap-1 rounded-md bg-foreground px-2.5 py-1 text-[12px] font-semibold text-background hover:opacity-90"
                >
                  <ArchiveIcon className="h-3.5 w-3.5" /> Archive selected
                </button>
              )}
              <button
                onClick={() => setBulk(new Set())}
                className="text-[12px] text-muted-foreground hover:text-foreground px-2 py-1"
              >
                Clear
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <QuickAddModal open={adding} onClose={() => setAdding(false)} />
      <QuickAddModal
        open={!!editingId}
        onClose={() => setEditingId(null)}
        task={editingId ? (mine.find((t) => t.id === editingId) ?? null) : null}
      />

      {/* Status columns */}
      {showArchived ? (
        <StatusColumn
          title="Archived"
          tone="neutral"
          tasks={tabPool}
          emptyLabel="Nothing archived."
          renderRow={(t) => (
            <TaskRowItem
              key={t.id}
              task={t}
              selected={selectedId === t.id}
              bulkSelected={bulk.has(t.id)}
              onToggleBulk={() => toggleOne(t.id)}
              onSelect={() => setSelectedId(t.id)}
              onComplete={() => handleComplete(t)}
              archivedView
              onRestore={() => handleRestore(t)}
            />
          )}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <StatusColumn
            title="Open"
            tone="warning"
            tasks={filterFacets(openAll).sort(sortByDue)}
            emptyLabel="No open tasks."
            renderRow={(t) => (
              <TaskRowItem
                key={t.id}
                task={t}
                selected={selectedId === t.id}
                bulkSelected={bulk.has(t.id)}
                onToggleBulk={() => toggleOne(t.id)}
                onSelect={() => setSelectedId(t.id)}
                onComplete={() => handleComplete(t)}
                onArchive={() => handleArchive(t)}
              />
            )}
          />
          <StatusColumn
            title="Handoffs"
            tone="ai"
            tasks={filterFacets(handoffAll)}
            emptyLabel="No paused handoffs."
            renderRow={(t) => (
              <HandoffRowItem
                key={t.id}
                task={t}
                selected={selectedId === t.id}
                bulkSelected={bulk.has(t.id)}
                onToggleBulk={() => toggleOne(t.id)}
                onSelect={() => setSelectedId(t.id)}
                onReturn={() => setHandbackId(t.id)}
                onArchive={() => handleArchive(t)}
              />
            )}
          />
          <StatusColumn
            title="Completed"
            tone="positive"
            tasks={filterFacets(completedAll).sort(
              (a, b) =>
                new Date(b.completedAt ?? 0).getTime() - new Date(a.completedAt ?? 0).getTime(),
            )}
            emptyLabel="Nothing completed yet."
            renderRow={(t) => (
              <TaskRowItem
                key={t.id}
                task={t}
                selected={selectedId === t.id}
                bulkSelected={bulk.has(t.id)}
                onToggleBulk={() => toggleOne(t.id)}
                onSelect={() => setSelectedId(t.id)}
                onComplete={() => handleComplete(t)}
                onArchive={() => handleArchive(t)}
              />
            )}
          />
        </div>
      )}

      {/* Cockpit dialog */}
      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >
        <DialogContent className="max-w-lg p-0 overflow-hidden border-0 bg-transparent shadow-none">
          <DetailPanel
            task={selected}
            onClose={() => setSelectedId(null)}
            onComplete={(t) => handleComplete(t)}
            onEdit={(t) => setEditingId(t.id)}
            onSnooze={(t) => {
              snooze(t.id);
              toast("Snoozed until tomorrow 9:00 AM");
            }}
            onReturnToAi={(t) => setHandbackId(t.id)}
            onArchive={(t) => handleArchive(t)}
            onRestore={(t) => handleRestore(t)}
          />
        </DialogContent>
      </Dialog>

      <SyncSofiaDialog
        task={handbackTask}
        open={!!handbackTask}
        onClose={() => setHandbackId(null)}
        onDone={handleReturnToAi}
      />

      <AlertDialog open={confirmArchive} onOpenChange={setConfirmArchive}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive {bulk.size} tasks?</AlertDialogTitle>
            <AlertDialogDescription>
              Archived tasks move to the Archived tab and disappear from your active views. You can
              restore them anytime.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={doBulkArchive}>Archive</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={confirmRestore} onOpenChange={setConfirmRestore}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restore {bulk.size} tasks?</AlertDialogTitle>
            <AlertDialogDescription>
              They will return to their original tab (Open, Completed, or Handoffs).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={doBulkRestore}>Restore</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}

/* ---------------- Facet helpers ---------------- */

function FacetChipGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: Set<T>;
  options: { value: T; label: string }[];
  onChange: (next: Set<T>) => void;
}) {
  const toggle = (v: T) => {
    const next = new Set(value);
    if (next.has(v)) next.delete(v);
    else next.add(v);
    onChange(next);
  };
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground mb-1.5">
        {label}
      </div>
      <div className="flex flex-wrap gap-1">
        {options.map((o) => {
          const active = value.has(o.value);
          return (
            <button
              key={o.value}
              onClick={() => toggle(o.value)}
              className={cn(
                "inline-flex items-center rounded-full border px-2 py-0.5 text-[11.5px] transition-colors",
                active
                  ? "border-ai bg-ai-soft text-ai font-medium"
                  : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function FacetChip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 text-[11.5px] text-foreground/80">
      {label}
      <button
        onClick={onClear}
        className="ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full hover:bg-muted"
        aria-label={`Clear ${label}`}
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}

/* ---------------- Sub-components ---------------- */

const SUMMARY_TONE: Record<"warning" | "danger" | "ai" | "success", StatusTone> = {
  warning: "warning",
  danger: "critical",
  ai: "ai",
  success: "positive",
};

const COLUMN_TONE: Record<"warning" | "ai" | "positive" | "neutral", string> = {
  warning: "bg-warning",
  ai: "bg-ai",
  positive: "bg-success",
  neutral: "bg-muted-foreground/50",
};

type ColumnSort =
  | "due-asc"
  | "due-desc"
  | "title-asc"
  | "title-desc"
  | "type"
  | "source";

const SORT_OPTIONS: { value: ColumnSort; label: string }[] = [
  { value: "due-asc", label: "Due date (soonest)" },
  { value: "due-desc", label: "Due date (latest)" },
  { value: "title-asc", label: "Title (A–Z)" },
  { value: "title-desc", label: "Title (Z–A)" },
  { value: "type", label: "Type" },
  { value: "source", label: "Source" },
];

function sortTasks(list: Task[], sort: ColumnSort): Task[] {
  const arr = list.slice();
  switch (sort) {
    case "due-asc":
      return arr.sort(sortByDue);
    case "due-desc":
      return arr.sort((a, b) => -sortByDue(a, b));
    case "title-asc":
      return arr.sort((a, b) => a.title.localeCompare(b.title));
    case "title-desc":
      return arr.sort((a, b) => b.title.localeCompare(a.title));
    case "type":
      return arr.sort((a, b) => inferType(a).localeCompare(inferType(b)));
    case "source":
      return arr.sort((a, b) => a.source.localeCompare(b.source));
  }
}

function StatusColumn({
  title,
  tone,
  tasks,
  emptyLabel,
  renderRow,
}: {
  title: string;
  tone: "warning" | "ai" | "positive" | "neutral";
  tasks: Task[];
  emptyLabel: string;
  renderRow: (t: Task) => React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [typeFilter, setTypeFilter] = useState<Set<TaskType>>(new Set());
  const [sort, setSort] = useState<ColumnSort>("due-asc");

  const filtered = useMemo(
    () => (typeFilter.size === 0 ? tasks : tasks.filter((t) => typeFilter.has(inferType(t)))),
    [tasks, typeFilter],
  );
  const visible = useMemo(() => sortTasks(filtered, sort), [filtered, sort]);
  const activeFilters = typeFilter.size;

  return (
    <section className="flex min-w-0 flex-col rounded-2xl border border-border bg-card/40">
      <header className="flex items-center gap-2 border-b border-border/60 px-3 py-2">
        <button
          onClick={() => setCollapsed((v) => !v)}
          className="inline-flex items-center gap-1.5 text-left"
          aria-expanded={!collapsed}
          aria-label={collapsed ? `Expand ${title}` : `Collapse ${title}`}
        >
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 text-muted-foreground transition-transform",
              collapsed && "-rotate-90",
            )}
          />
          <span className={cn("h-1.5 w-1.5 rounded-full", COLUMN_TONE[tone])} aria-hidden />
          <h2 className="text-[11.5px] font-semibold uppercase tracking-wider text-muted-foreground">
            {title}
          </h2>
          <span className="text-[11px] font-medium text-muted-foreground/70">
            · {visible.length}
            {activeFilters > 0 && tasks.length !== visible.length && (
              <span className="opacity-60"> / {tasks.length}</span>
            )}
          </span>
        </button>

        <div className="ml-auto flex items-center gap-1">
          <Popover>
            <PopoverTrigger asChild>
              <button
                title="Filter by type"
                className={cn(
                  "inline-flex items-center gap-1 rounded-md border border-transparent px-1.5 py-1 text-[11px] text-muted-foreground hover:bg-muted hover:text-foreground",
                  activeFilters > 0 && "border-ai/40 bg-ai-soft/40 text-ai hover:bg-ai-soft/60",
                )}
              >
                <SlidersHorizontal className="h-3 w-3" />
                {activeFilters > 0 && (
                  <span className="text-[10px] font-semibold">{activeFilters}</span>
                )}
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[240px] p-3 space-y-2">
              <FacetChipGroup
                label="Task type"
                value={typeFilter}
                options={TYPE_OPTIONS}
                onChange={setTypeFilter}
              />
              {activeFilters > 0 && (
                <button
                  onClick={() => setTypeFilter(new Set())}
                  className="text-[11px] text-muted-foreground hover:text-foreground"
                >
                  Clear
                </button>
              )}
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <button
                title="Sort"
                className="inline-flex items-center gap-1 rounded-md border border-transparent px-1.5 py-1 text-[11px] text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <ArrowDownAZ className="h-3 w-3" />
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[200px] p-1">
              {SORT_OPTIONS.map((o) => (
                <button
                  key={o.value}
                  onClick={() => setSort(o.value)}
                  className={cn(
                    "flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-[12px] hover:bg-muted",
                    sort === o.value && "bg-muted font-medium text-foreground",
                  )}
                >
                  {o.label}
                  {sort === o.value && <span className="text-ai">•</span>}
                </button>
              ))}
            </PopoverContent>
          </Popover>
        </div>
      </header>
      {!collapsed &&
        (visible.length === 0 ? (
          <div className="px-4 py-8 text-center text-[12px] text-muted-foreground">
            {tasks.length === 0 ? emptyLabel : "No tasks match this filter."}
          </div>
        ) : (
          <ul className="divide-y divide-border/60">
            <AnimatePresence initial={false}>{visible.map((t) => renderRow(t))}</AnimatePresence>
          </ul>
        ))}
    </section>
  );
}

function SummaryChip({
  label,
  tone,
}: {
  label: string;
  tone: "warning" | "danger" | "ai" | "success";
}) {
  return <StatusBadge tone={SUMMARY_TONE[tone]}>{label}</StatusBadge>;
}

function RecommendedTaskCard({
  task,
  onHandle,
  onSnooze,
}: {
  task: Task;
  onHandle: () => void;
  onSnooze: () => void;
}) {
  const type = inferType(task);
  const due = formatDueFriendly(task);
  const overdue = dueBucket(task) === "overdue";
  const ctx = AI_CONTEXT[task.id] ?? FALLBACK_AI[type];
  return (
    <motion.section
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="relative rounded-2xl border border-ai/30 bg-ai-soft/40 p-5"
    >
      <div className="flex items-center gap-2 mb-2">
        <StatusBadge tone="ai">
          <Sparkles className="h-3 w-3" /> Start here
        </StatusBadge>
      </div>
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div className="min-w-0 max-w-2xl">
          <h2 className="text-[18px] font-semibold text-foreground leading-snug">{task.title}</h2>
          <p className="text-[13px] text-muted-foreground mt-1.5 leading-relaxed">{ctx.why}</p>
          <div className="flex flex-wrap gap-1.5 mt-3">
            <TypeBadge type={type} />
            {task.entitySnapshot && (
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-card text-foreground/80 border border-border">
                {task.entitySnapshot.name}
              </span>
            )}
            {due && (
              <StatusBadge tone={overdue ? "critical" : "warning"}>
                {overdue ? "Overdue · " : "Due "}
                {due}
              </StatusBadge>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onHandle}
            className="inline-flex items-center gap-1 rounded-md bg-ai hover:bg-ai/90 text-ai-foreground text-[12px] font-semibold px-3 py-1.5"
          >
            Handle {type === "approval" ? "approval" : "task"} <ArrowRight className="h-3 w-3" />
          </button>
          <button
            onClick={onSnooze}
            className="text-[12px] text-muted-foreground hover:text-foreground px-2 py-1.5"
          >
            Snooze
          </button>
        </div>
      </div>
    </motion.section>
  );
}

function TypeBadge({ type }: { type: TaskType }) {
  const meta = TYPE_META[type];
  const Icon = meta.icon;
  return (
    <StatusBadge tone={meta.tone}>
      <Icon className="h-3 w-3" />
      {meta.label}
    </StatusBadge>
  );
}

function TaskRowItem({
  task,
  selected,
  onSelect,
  onComplete,
  bulkSelected = false,
  onToggleBulk,
  onArchive,
  archivedView = false,
  onRestore,
}: {
  task: Task;
  selected: boolean;
  onSelect: () => void;
  onComplete: () => void;
  bulkSelected?: boolean;
  onToggleBulk?: () => void;
  onArchive?: () => void;
  archivedView?: boolean;
  onRestore?: () => void;
}) {
  const type = inferType(task);
  const due = formatDueFriendly(task);
  const overdue = dueBucket(task) === "overdue";
  const today = dueBucket(task) === "today";
  const SourceIcon = SOURCE_LABEL[task.source].icon;
  const isCompleted = task.status === "completed";

  return (
    <motion.li
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.18 }}
      className={cn(
        "group flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors",
        selected ? "bg-ai-soft/40" : "hover:bg-accent/30",
        isCompleted && "opacity-60",
      )}
      onClick={onSelect}
    >
      {/* selection checkbox lives on the right to avoid colliding with completion */}

      <button
        onClick={(e) => {
          e.stopPropagation();
          onComplete();
        }}
        aria-label={isCompleted ? "Mark incomplete" : "Mark complete"}
        className={cn(
          "h-4 w-4 rounded-full border shrink-0 flex items-center justify-center transition-colors",
          isCompleted
            ? "border-success bg-success"
            : "border-muted-foreground/40 hover:border-success hover:bg-success/10",
        )}
      >
        <CheckCircle2
          className={cn(
            "h-3 w-3 transition-colors",
            isCompleted ? "text-white" : "text-transparent group-hover:text-success/60",
          )}
        />
      </button>

      <div className="min-w-0 flex-1">
        <div
          className={cn(
            "text-[13px] truncate",
            isCompleted ? "text-muted-foreground line-through" : "text-foreground",
          )}
        >
          {task.title}
        </div>
        <div className="text-[11.5px] text-muted-foreground truncate flex items-center gap-1.5 mt-0.5">
          {task.entitySnapshot ? (
            <span className="truncate">{task.entitySnapshot.name}</span>
          ) : (
            <span className="text-muted-foreground/70">Internal</span>
          )}
          <span className="opacity-40">·</span>
          <TypeBadge type={type} />
        </div>
      </div>

      {due && !isCompleted && (
        <span
          className={cn(
            "text-[11px] font-medium shrink-0 inline-flex items-center gap-1",
            overdue
              ? "text-destructive"
              : today
                ? "text-warning-foreground dark:text-warning"
                : "text-muted-foreground",
          )}
        >
          {overdue ? <AlertTriangle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
          {due}
        </span>
      )}

      {isCompleted && task.completedAt && (
        <span className="text-[11px] text-muted-foreground/60 shrink-0">Done</span>
      )}

      <span className="shrink-0 text-muted-foreground/70" title={SOURCE_LABEL[task.source].label}>
        <SourceIcon className="h-3.5 w-3.5" />
      </span>

      {archivedView && onRestore ? (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRestore();
          }}
          aria-label="Restore"
          className="shrink-0 inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <ArchiveRestore className="h-3.5 w-3.5" />
        </button>
      ) : onArchive ? (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onArchive();
          }}
          aria-label="Archive"
          className="shrink-0 inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <ArchiveIcon className="h-3.5 w-3.5" />
        </button>
      ) : null}

      {onToggleBulk && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            onToggleBulk();
          }}
          aria-label="Select"
          className="shrink-0 ml-1 pl-2 border-l border-border/60 flex items-center"
        >
          <Checkbox checked={bulkSelected} onCheckedChange={() => onToggleBulk()} />
        </div>
      )}
    </motion.li>
  );
}

function HandoffRowItem({
  task,
  selected,
  onSelect,
  onReturn,
  bulkSelected = false,
  onToggleBulk,
  onArchive,
}: {
  task: Task;
  selected: boolean;
  onSelect: () => void;
  onReturn: () => void;
  bulkSelected?: boolean;
  onToggleBulk?: () => void;
  onArchive?: () => void;
}) {
  const eff = effectiveHandoffStatus(task);
  const overdue = eff === "overdue";
  const ageMs = Date.now() - new Date(task.createdAt).getTime();
  const ageLabel =
    ageMs < 60 * 60 * 1000
      ? `${Math.max(1, Math.round(ageMs / 60000))} min ago`
      : ageMs < 24 * 60 * 60 * 1000
        ? `${Math.round(ageMs / (60 * 60 * 1000))} hr ago`
        : `${Math.round(ageMs / (24 * 60 * 60 * 1000))}d ago`;
  const triggerLabel = task.handoffTrigger === "ai_initiated" ? "AI handed off" : "You took over";

  return (
    <motion.li
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.18 }}
      className={cn(
        "group flex items-center gap-3 px-3 py-3 cursor-pointer transition-colors",
        selected ? "bg-ai-soft/40" : "hover:bg-accent/30",
        overdue && "border-l-2 border-destructive",
      )}
      onClick={onSelect}
    >
      {/* selection lives at end of row */}

      <span
        className={cn(
          "shrink-0 inline-flex h-7 w-7 items-center justify-center rounded-full",
          overdue ? "bg-destructive/12 text-destructive" : "bg-ai-soft text-ai",
        )}
      >
        <PauseCircle className="h-4 w-4" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <div className="text-[13px] font-medium text-foreground truncate">
            {task.entitySnapshot?.name ?? task.title}
          </div>
          {overdue ? (
            <StatusBadge tone="critical">
              <AlertTriangle className="h-3 w-3" /> Overdue
            </StatusBadge>
          ) : (
            <StatusBadge tone="ai">AI paused</StatusBadge>
          )}
        </div>
        <div className="text-[11.5px] text-muted-foreground truncate mt-0.5">
          {task.entitySnapshot?.subtext ?? task.title} · {triggerLabel} · {ageLabel}
        </div>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onReturn();
        }}
        className="shrink-0 inline-flex items-center gap-1 rounded-md bg-ai px-2.5 py-1.5 text-[11.5px] font-semibold text-ai-foreground hover:bg-ai/90"
      >
        <Sparkles className="h-3 w-3" /> Sync with Sofia
      </button>
      {onArchive && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onArchive();
          }}
          aria-label="Archive"
          className="shrink-0 inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <ArchiveIcon className="h-3.5 w-3.5" />
        </button>
      )}
      {onToggleBulk && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            onToggleBulk();
          }}
          aria-label="Select"
          className="shrink-0 ml-1 pl-2 border-l border-border/60 flex items-center"
        >
          <Checkbox checked={bulkSelected} onCheckedChange={() => onToggleBulk()} />
        </div>
      )}
    </motion.li>
  );
}

function DetailPanel({
  task,
  onClose,
  onComplete,
  onEdit,
  onSnooze,
  onReturnToAi,
  onArchive,
  onRestore,
}: {
  task: Task | null;
  onClose: () => void;
  onComplete: (t: Task) => void;
  onEdit: (t: Task) => void;
  onSnooze: (t: Task) => void;
  onReturnToAi: (t: Task) => void;
  onArchive: (t: Task) => void;
  onRestore: (t: Task) => void;
}) {
  if (!task) {
    return (
      <PanelCard className="border-dashed p-6 text-center">
        <Sparkles className="mx-auto h-5 w-5 text-ai" />
        <p className="mt-2 text-[13px] font-medium text-foreground">Select a task</p>
        <p className="mt-1 text-[12px] text-muted-foreground leading-relaxed">
          Drivee will explain why it matters and recommend the next step.
        </p>
      </PanelCard>
    );
  }

  const type = inferType(task);
  const due = formatDueFriendly(task);
  const overdue = dueBucket(task) === "overdue";
  const ctx = AI_CONTEXT[task.id] ?? FALLBACK_AI[type];
  const sourceMeta = SOURCE_LABEL[task.source];
  const SourceIcon = sourceMeta.icon;

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-card">
      {/* Cockpit header */}
      <div className="flex items-center justify-between gap-2 border-b border-border bg-muted/30 px-4 py-2.5">
        <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.14em] uppercase font-semibold text-ai">
          <Sparkles className="h-3 w-3" /> Cockpit
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onEdit(task)}
            className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-[11px] text-muted-foreground hover:bg-accent hover:text-foreground"
            aria-label="Edit task"
          >
            <Pencil className="h-3 w-3" /> Edit
          </button>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-muted-foreground hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4">
        <div>
          <h3 className="text-[15px] font-semibold text-foreground leading-snug">{task.title}</h3>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <TypeBadge type={type} />
            {due && (
              <StatusBadge tone={overdue ? "critical" : "neutral"}>
                {overdue ? <AlertTriangle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                {overdue ? "Overdue · " : ""}
                {due}
              </StatusBadge>
            )}
          </div>
        </div>

        {task.entitySnapshot && (
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ai-soft text-ai">
              <UserIcon className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-medium text-foreground truncate">
                {task.entitySnapshot.name}
              </div>
              {task.entitySnapshot.subtext && (
                <div className="text-[11.5px] text-muted-foreground truncate mt-0.5">
                  {task.entitySnapshot.subtext}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
          <SourceIcon className="h-3.5 w-3.5" />
          Source: {sourceMeta.label}
        </div>

        {/* AI context */}
        <div className="rounded-md border border-ai/25 bg-ai-soft/50 p-3">
          <div className="inline-flex items-center gap-1 text-[10px] tracking-[0.14em] uppercase font-semibold text-ai mb-1">
            <Sparkles className="h-3 w-3" /> Why this matters
          </div>
          <p className="text-[12.5px] text-foreground/85 leading-relaxed">{ctx.why}</p>
        </div>

        <div className="rounded-md border border-border p-3">
          <div className="text-[11px] tracking-wider uppercase font-semibold text-muted-foreground mb-1">
            Suggested next step
          </div>
          <p className="text-[12.5px] text-foreground/85 leading-relaxed">{ctx.nextStep}</p>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {task.kind === "handoff" && task.handoffStatus !== "returned" ? (
            <button
              onClick={() => onReturnToAi(task)}
              className="text-[12px] px-3 py-1.5 rounded-md font-semibold inline-flex items-center gap-1 bg-ai text-ai-foreground hover:bg-ai/90"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Sync with Sofia
            </button>
          ) : (
            <button
              onClick={() => onComplete(task)}
              className={cn(
                "text-[12px] px-3 py-1.5 rounded-md font-medium inline-flex items-center gap-1",
                task.status === "completed"
                  ? "border border-border text-muted-foreground hover:bg-accent hover:text-foreground"
                  : "bg-foreground text-background hover:opacity-90",
              )}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {task.status === "completed" ? "Reopen" : "Mark complete"}
            </button>
          )}
          {task.entityType === "lead" && (
            <button className="text-[12px] px-3 py-1.5 rounded-md border border-border text-muted-foreground hover:bg-accent hover:text-foreground">
              Open customer
            </button>
          )}
          {task.status !== "completed" && task.kind !== "handoff" && (
            <button
              onClick={() => onSnooze(task)}
              className="text-[12px] px-3 py-1.5 rounded-md border border-border text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              Snooze
            </button>
          )}
          {task.kind !== "handoff" && (
            <button className="text-[12px] px-3 py-1.5 rounded-md border border-border text-muted-foreground hover:bg-accent hover:text-foreground">
              Reassign
            </button>
          )}
          {task.archivedAt ? (
            <button
              onClick={() => onRestore(task)}
              className="text-[12px] px-3 py-1.5 rounded-md border border-border text-muted-foreground hover:bg-accent hover:text-foreground inline-flex items-center gap-1"
            >
              <ArchiveRestore className="h-3.5 w-3.5" /> Restore
            </button>
          ) : (
            <button
              onClick={() => onArchive(task)}
              className="text-[12px] px-3 py-1.5 rounded-md border border-border text-muted-foreground hover:bg-accent hover:text-foreground inline-flex items-center gap-1"
            >
              <ArchiveIcon className="h-3.5 w-3.5" /> Archive
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
