import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "@tanstack/react-router";
import {
  Bell,
  Check,
  Clock,
  MoreHorizontal,
  Pencil,
  Trash2,
  ExternalLink,
  Link as LinkIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDueFriendly, dueBucket, SOURCE_META, type Task } from "@/lib/tasks-data";
import { useTasks } from "./tasks-context";
import { SnoozePopover } from "./snooze-popover";
import { ReassignPopover } from "./reassign-popover";
import { avatarTint, getMember } from "@/lib/team";
import { useRole } from "@/components/role-context";
import { roleUserId } from "@/lib/tasks-data";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

type Props = {
  task: Task;
  onOpenDetail?: (t: Task) => void;
  compact?: boolean;
  hideAssignee?: boolean;
};

const SOURCE_BAR: Record<Task["source"], string> = {
  sofia: "bg-transparent",
  self: "bg-transparent",
  manager: "bg-transparent",
  workflow: "bg-transparent",
};

const entityHref = (t: Task) => {
  if (!t.entityType) return null;
  if (t.entityType === "lead") return "/leads" as const;
  if (t.entityType === "appointment") return "/appointments" as const;
  return "/conversations2" as const;
};

function dueColorFriendly(t: Task): string {
  const b = dueBucket(t);
  if (b === "overdue") return "text-destructive";
  if (b === "today") return "text-amber-700 dark:text-warning";
  if (b === "tomorrow") return "text-muted-foreground";
  if (b === "none") return "text-muted-foreground/50";
  return "text-muted-foreground";
}

export function TaskRowRich({ task, onOpenDetail, compact, hideAssignee }: Props) {
  const { toggleComplete, remove, recentlyCreatedIds, consumeRecent } = useTasks();
  const { role } = useRole();
  const me = roleUserId(role);
  const [removing, setRemoving] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const isRecent = recentlyCreatedIds.has(task.id);

  const due = formatDueFriendly(task);
  const isOverdue = dueBucket(task) === "overdue";
  const SourceIcon = SOURCE_META[task.source].icon;
  const assignee = getMember(task.assignedTo);
  const showAssignee = !hideAssignee && task.assignedTo !== me;
  const href = entityHref(task);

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
    setTimeout(() => toggleComplete(task.id), 240);
  };

  const handleDelete = () => {
    setMenuOpen(false);
    remove(task.id);
    toast("Task deleted");
  };

  return (
    <TooltipProvider delayDuration={200}>
      <AnimatePresence initial={false}>
        {!removing && (
          <motion.div
            layout
            initial={isRecent ? { opacity: 0, y: -4 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0, marginTop: 0, marginBottom: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              "group relative flex items-stretch overflow-hidden rounded-lg transition-colors",
              "hover:bg-muted/40",
              isRecent && "ring-1 ring-ai/30",
            )}
          >
            {/* Source bar */}
            <Tooltip>
              <TooltipTrigger asChild>
                <div
                  className={cn(
                    "w-[3px] shrink-0 rounded-full my-1.5 ml-1",
                    SOURCE_BAR[task.source],
                  )}
                  aria-hidden
                />
              </TooltipTrigger>
              <TooltipContent side="left" className="text-[11px]">
                <span className="inline-flex items-center gap-1">
                  <SourceIcon className="h-3 w-3" />
                  {SOURCE_META[task.source].label}
                </span>
              </TooltipContent>
            </Tooltip>

            <div
              className={cn("flex flex-1 items-start gap-2.5 px-2.5", compact ? "py-2" : "py-2.5")}
            >
              {/* Checkbox */}
              <button
                onClick={handleComplete}
                aria-label="Complete task"
                className={cn(
                  "mt-0.5 grid h-[20px] w-[20px] shrink-0 place-items-center rounded-full border transition-all",
                  "border-border hover:border-ai hover:bg-ai/10",
                  removing && "border-ai bg-ai text-ai-foreground",
                )}
              >
                <Check
                  className={cn(
                    "h-3 w-3 text-ai opacity-0 transition-opacity group-hover:opacity-60",
                    removing && "opacity-100 text-ai-foreground",
                  )}
                />
              </button>

              {/* Body */}
              <button onClick={() => onOpenDetail?.(task)} className="min-w-0 flex-1 text-left">
                <div className="truncate text-[13px] font-semibold text-foreground">
                  {task.title}
                </div>

                {task.entitySnapshot && (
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
                      "mt-1 flex items-center gap-1 text-[11.5px] font-medium",
                      dueColorFriendly(task),
                    )}
                  >
                    {isOverdue ? <Bell className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                    {due}
                  </div>
                )}
              </button>

              {/* Right action chips */}
              <div
                className="flex items-center gap-1 self-center"
                onClick={(e) => e.stopPropagation()}
              >
                {showAssignee && (
                  <ReassignPopover taskId={task.id} currentAssignee={task.assignedTo}>
                    <button
                      title={`Assigned to ${assignee.name}`}
                      className={cn(
                        "grid h-5 w-5 place-items-center rounded-full text-[9px] font-semibold ring-1 ring-border transition hover:scale-110",
                        avatarTint(task.assignedTo),
                      )}
                    >
                      {assignee.initials}
                    </button>
                  </ReassignPopover>
                )}

                <SnoozePopover taskId={task.id}>
                  <button
                    aria-label="Snooze"
                    className="rounded-md p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-foreground group-hover:opacity-100 focus:opacity-100"
                  >
                    <Clock className="h-3.5 w-3.5" />
                  </button>
                </SnoozePopover>

                <div ref={menuRef} className="relative">
                  <button
                    onClick={() => setMenuOpen((v) => !v)}
                    className="rounded-md p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-foreground group-hover:opacity-100 focus:opacity-100"
                    aria-label="Task actions"
                  >
                    <MoreHorizontal className="h-3.5 w-3.5" />
                  </button>
                  {menuOpen && (
                    <div className="absolute right-0 top-full z-20 mt-1 w-44 overflow-hidden rounded-lg border border-border bg-popover shadow-elevated">
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          onOpenDetail?.(task);
                        }}
                        className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12px] hover:bg-muted"
                      >
                        <ExternalLink className="h-3 w-3" /> Open
                      </button>
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          onOpenDetail?.(task);
                        }}
                        className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12px] hover:bg-muted"
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(
                            `${window.location.origin}/tasks#${task.id}`,
                          );
                          setMenuOpen(false);
                          toast("Link copied");
                        }}
                        className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12px] hover:bg-muted"
                      >
                        <LinkIcon className="h-3 w-3" /> Copy link
                      </button>
                      <button
                        onClick={handleDelete}
                        className="flex w-full items-center gap-2 border-t border-border/60 px-3 py-1.5 text-left text-[12px] text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </TooltipProvider>
  );
}
