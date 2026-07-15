import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, FileText, MessageCircle, X } from "lucide-react";
import { AiHandoffIcon } from "@/components/icons/ai-handoff-icon";
import type { Lead2Conv } from "./lead-queue";
import { TeamThreadView } from "./team-thread";
import { SyncView, TasksCard, NotesCard, type CockpitNote } from "./action-cockpit";
import type { HandoffTask } from "./sync-types";
import { useTasks } from "@/components/tasks/tasks-context";
import { QuickAddModal } from "@/components/tasks/quick-add-modal";
import { toast } from "sonner";
import type { Task } from "@/lib/tasks-data";

export type UnifiedTab = "team-thread" | "sync" | "tasks" | "notes";

interface UnifiedDrawerProps {
  open: boolean;
  activeTab: UnifiedTab | null;
  onTabChange: (tab: UnifiedTab) => void;
  onClose: () => void;
  lead: Lead2Conv;
  teamUnread: number;
  handoffs: HandoffTask[];
  onSyncHandoff: (id: string) => void;
  onDeleteHandoff?: (id: string) => void;
  onAddHandoff?: (h: HandoffTask) => void;
  notes: CockpitNote[];
  setNotes: React.Dispatch<React.SetStateAction<CockpitNote[]>>;
  tasksCount: number;
}

export function UnifiedDrawer({
  open,
  activeTab,
  onTabChange,
  onClose,
  lead,
  teamUnread,
  handoffs,
  onSyncHandoff,
  onDeleteHandoff,
  onAddHandoff,
  notes,
  setNotes,
  tasksCount,
}: UnifiedDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && activeTab && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-foreground/25 backdrop-blur-[3px]"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{
              x: { duration: 0.36, ease: [0.16, 1, 0.3, 1] },
            }}
            className="fixed right-0 top-0 z-50 flex h-dvh w-full flex-col overflow-hidden border-l border-border bg-card shadow-elevated sm:w-[var(--drawer-w)] xl:w-[var(--drawer-w-xl)] 2xl:w-[var(--drawer-w-2xl)]"
          >
            <UnifiedDrawerTabBar
              activeTab={activeTab}
              onTabChange={onTabChange}
              onClose={onClose}
              teamUnread={teamUnread}
              syncCount={handoffs.filter((h) => h.status === "open").length}
              tasksCount={tasksCount}
              notesCount={notes.length}
            />
            <div className="flex min-h-0 flex-1">
              <UnifiedDrawerWorkArea
                activeTab={activeTab}
                lead={lead}
                handoffs={handoffs}
                onSyncHandoff={onSyncHandoff}
                onDeleteHandoff={onDeleteHandoff}
                onAddHandoff={onAddHandoff}
                notes={notes}
                setNotes={setNotes}
              />
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

// ----- Tab bar -----

interface UnifiedDrawerTabBarProps {
  activeTab: UnifiedTab;
  onTabChange: (tab: UnifiedTab) => void;
  onClose: () => void;
  teamUnread: number;
  syncCount: number;
  tasksCount: number;
  notesCount: number;
}

function UnifiedDrawerTabBar({
  activeTab,
  onTabChange,
  onClose,
  teamUnread,
  syncCount,
  tasksCount,
  notesCount,
}: UnifiedDrawerTabBarProps) {
  return (
    <div className="flex shrink-0 items-center justify-between border-b border-border bg-card px-4 py-2">
      <div className="flex items-center gap-1">
        <UnifiedDrawerTabButton
          active={activeTab === "team-thread"}
          onClick={() => onTabChange("team-thread")}
          icon={<MessageCircle className="h-3.5 w-3.5" />}
          label="Team"
          count={teamUnread}
        />
        <UnifiedDrawerTabButton
          active={activeTab === "sync"}
          onClick={() => onTabChange("sync")}
          icon={<AiHandoffIcon className="h-[18px] w-[18px]" />}
          label="AI Sync"
          count={syncCount}
        />
        <UnifiedDrawerTabButton
          active={activeTab === "tasks"}
          onClick={() => onTabChange("tasks")}
          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
          label="Tasks"
          count={tasksCount}
        />
        <UnifiedDrawerTabButton
          active={activeTab === "notes"}
          onClick={() => onTabChange("notes")}
          icon={<FileText className="h-3.5 w-3.5" />}
          label="Notes"
          count={notesCount}
        />
      </div>
      <button
        onClick={onClose}
        aria-label="Close"
        className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

interface UnifiedDrawerTabButtonProps {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
  count: number;
}

function UnifiedDrawerTabButton({
  active,
  onClick,
  icon,
  label,
  count,
}: UnifiedDrawerTabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`relative inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors ${
        active ? "bg-accent text-ai" : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      {icon}
      {label}
      {count > 0 && (
        <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-ai px-1 text-[9px] font-bold text-white">
          {count}
        </span>
      )}
    </button>
  );
}

// ----- Work area -----

interface UnifiedDrawerWorkAreaProps {
  activeTab: UnifiedTab;
  lead: Lead2Conv;
  handoffs: HandoffTask[];
  onSyncHandoff: (id: string) => void;
  onDeleteHandoff?: (id: string) => void;
  onAddHandoff?: (h: HandoffTask) => void;
  notes: CockpitNote[];
  setNotes: React.Dispatch<React.SetStateAction<CockpitNote[]>>;
}

function UnifiedDrawerWorkArea({
  activeTab,
  lead,
  handoffs,
  onSyncHandoff,
  onDeleteHandoff,
  onAddHandoff,
  notes,
  setNotes,
}: UnifiedDrawerWorkAreaProps) {
  return (
    <div className="relative flex-1 overflow-hidden">
      <div
        className={`absolute inset-0 ${activeTab === "team-thread" ? "" : "invisible pointer-events-none"}`}
      >
        <TeamThreadView lead={lead} />
      </div>
      <div
        className={`absolute inset-0 ${activeTab === "sync" ? "" : "invisible pointer-events-none"}`}
      >
        <SyncView
          handoffs={handoffs}
          onSyncHandoff={onSyncHandoff}
          onDeleteHandoff={onDeleteHandoff}
          onAddHandoff={onAddHandoff}
          leadId={lead.id}
        />
      </div>
      <div
        className={`absolute inset-0 overflow-y-auto ${activeTab === "tasks" ? "" : "invisible pointer-events-none"}`}
      >
        <TasksPanel leadId={lead.id} leadName={lead.name} />
      </div>
      <div
        className={`absolute inset-0 overflow-y-auto ${activeTab === "notes" ? "" : "invisible pointer-events-none"}`}
      >
        <NotesPanel notes={notes} setNotes={setNotes} />
      </div>
    </div>
  );
}

function TasksPanel({ leadId, leadName }: { leadId: string; leadName: string }) {
  const { tasks: allTasks, toggleComplete } = useTasks();
  const leadTasks = allTasks.filter((t) => t.entityId === leadId && t.status !== "cancelled");
  const [taskSheet, setTaskSheet] = useState<{ open: boolean; editing: Task | null }>({
    open: false,
    editing: null,
  });

  return (
    <div className="bg-card">
      <TasksCard
        tasks={leadTasks}
        onAdd={() => setTaskSheet({ open: true, editing: null })}
        onEdit={(t: Task) => setTaskSheet({ open: true, editing: t })}
        onToggle={(id: string) => toggleComplete(id)}
      />

      <QuickAddModal
        open={taskSheet.open}
        onClose={() => setTaskSheet({ open: false, editing: null })}
        task={taskSheet.editing}
        lockedCustomer={{ id: leadId, name: leadName ?? "Current lead" }}
      />
    </div>
  );
}

function NotesPanel({
  notes,
  setNotes,
}: {
  notes: CockpitNote[];
  setNotes: React.Dispatch<React.SetStateAction<CockpitNote[]>>;
}) {
  return (
    <div className="bg-card">
      <NotesCard
        notes={notes}
        onCreate={(text: string) => {
          setNotes((list) => [
            { id: `n-${Date.now()}`, text, author: "You", createdAt: "Just now" },
            ...list,
          ]);
          toast.success("Note added");
        }}
        onUpdate={(id: string, text: string) => {
          setNotes((list) => list.map((n) => (n.id === id ? { ...n, text } : n)));
          toast.success("Note updated");
        }}
        onDelete={(id: string) => {
          setNotes((list) => list.filter((n) => n.id !== id));
          toast.success("Note deleted");
        }}
      />
    </div>
  );
}
