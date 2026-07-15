import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { Check, Clock, MoreHorizontal, Trash2, Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { dueColor, formatDue, SOURCE_META, type Task } from "@/lib/tasks-data";
import { useTasks } from "./tasks-context";
import { toast } from "sonner";

type Props = {
  task: Task;
  compact?: boolean;
  hideEntity?: boolean;
  onOpenDetail?: (t: Task) => void;
};

const entityHref = (t: Task) => {
  if (!t.entityType || !t.entityId) return null;
  if (t.entityType === "lead") return "/leads" as const;
  if (t.entityType === "appointment") return "/appointments" as const;
  return "/conversations2" as const;
};

export function TaskRow({ task, compact, hideEntity, onOpenDetail }: Props) {
  const { toggleComplete, snooze, remove, recentlyCreatedIds, consumeRecent } = useTasks();
  const [removing, setRemoving] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const isRecent = recentlyCreatedIds.has(task.id);

  const SourceIcon = SOURCE_META[task.source].icon;
  const due = formatDue(task);

  useEffect(() => {
    if (!isRecent) return;
    const t = setTimeout(() => consumeRecent(task.id), 1500);
    return () => clearTimeout(t);
  }, [isRecent, consumeRecent, task.id]);

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);

  const handleComplete = () => {
    setRemoving(true);
    setTimeout(() => toggleComplete(task.id), 220);
  };

  const handleSnooze = () => {
    snooze(task.id);
    setMenuOpen(false);
    toast("Snoozed until tomorrow 9:00 AM", {
      action: { label: "Undo", onClick: () => toggleComplete(task.id) }, // simple undo: just re-toggle status proxy
    });
  };

  const handleDelete = () => {
    remove(task.id);
    setMenuOpen(false);
    toast("Task deleted");
  };

  const href = entityHref(task);
  const isOverdue = due?.startsWith("Overdue");

  return (
    <AnimatePresence>
      {!removing && (
        <motion.div
          layout
          initial={isRecent ? { opacity: 0, y: -4 } : false}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, height: 0, marginTop: 0, marginBottom: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className={cn(
            "group relative flex items-start gap-3 rounded-lg px-2.5 py-2.5 transition-colors hover:bg-muted/50",
            isRecent && "ring-1 ring-ai/30",
          )}
        >
          {isRecent && (
            <span className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-ai/40 animate-pulse" />
          )}

          {/* Checkbox */}
          <button
            onClick={handleComplete}
            aria-label="Complete task"
            className={cn(
              "mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border transition-all",
              "border-border hover:border-ai hover:bg-ai/10",
            )}
          >
            <Check className="h-3 w-3 text-ai opacity-0 transition-opacity group-hover:opacity-60" />
          </button>

          {/* Body */}
          <button onClick={() => onOpenDetail?.(task)} className="min-w-0 flex-1 text-left">
            <div className="flex items-center gap-2">
              <span className="truncate text-[13px] font-medium text-foreground">{task.title}</span>
              <span
                className={cn(
                  "ml-auto inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
                  SOURCE_META[task.source].tint,
                )}
                title={`Created by ${SOURCE_META[task.source].label}`}
              >
                <SourceIcon className="h-2.5 w-2.5" />
              </span>
            </div>

            {!hideEntity && task.entitySnapshot && (
              <div className="mt-0.5 flex items-center gap-1 text-[11.5px] text-muted-foreground">
                {href ? (
                  <Link
                    to={href}
                    onClick={(e) => e.stopPropagation()}
                    className="truncate hover:text-foreground hover:underline"
                  >
                    {task.entitySnapshot.name}
                  </Link>
                ) : (
                  <span className="truncate">{task.entitySnapshot.name}</span>
                )}
                {task.entitySnapshot.subtext && (
                  <>
                    <span className="opacity-50">·</span>
                    <span className="truncate opacity-80">{task.entitySnapshot.subtext}</span>
                  </>
                )}
              </div>
            )}

            {due && (
              <div
                className={cn(
                  "mt-0.5 flex items-center gap-1 text-[11px] num font-medium",
                  dueColor(task),
                )}
              >
                {isOverdue ? <Bell className="h-2.5 w-2.5" /> : <Clock className="h-2.5 w-2.5" />}
                {due}
              </div>
            )}
          </button>

          {/* Hover actions */}
          <div ref={menuRef} className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Task actions"
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-full z-20 mt-1 w-40 overflow-hidden rounded-lg border border-border bg-popover shadow-elevated">
                <button
                  onClick={handleSnooze}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12px] hover:bg-muted"
                >
                  <Clock className="h-3 w-3" /> Snooze 1 day
                </button>
                <button
                  onClick={handleDelete}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12px] text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
