import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { Bell, Check, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { PanelCard } from "@/components/ui/panel";
import { dueBucket, formatDueFriendly, type Task } from "@/lib/tasks-data";
import { useTasks } from "./tasks-context";
import { useState } from "react";
import { avatarTint, getMember } from "@/lib/team";
import { ReassignPopover } from "./reassign-popover";
import { useRole } from "@/components/role-context";
import { roleUserId } from "@/lib/tasks-data";

const MotionPanelCard = motion.create(PanelCard);

const SOURCE_BAR: Record<Task["source"], string> = {
  sofia: "bg-ai",
  self: "bg-muted-foreground/40",
  manager: "bg-warning",
  workflow: "bg-violet-500",
};

const entityHref = (t: Task) => {
  if (!t.entityType) return null;
  if (t.entityType === "lead") return "/leads" as const;
  if (t.entityType === "appointment") return "/appointments" as const;
  return "/conversations2" as const;
};

function dueColor(t: Task) {
  const b = dueBucket(t);
  if (b === "overdue") return "text-destructive";
  if (b === "today") return "text-warning";
  if (b === "tomorrow") return "text-ai";
  return "text-muted-foreground";
}

export function TaskCard({ task, onOpenDetail }: { task: Task; onOpenDetail?: (t: Task) => void }) {
  const { toggleComplete } = useTasks();
  const { role } = useRole();
  const me = roleUserId(role);
  const [removing, setRemoving] = useState(false);
  const due = formatDueFriendly(task);
  const isOverdue = dueBucket(task) === "overdue";
  const assignee = getMember(task.assignedTo);
  const showAssignee = task.assignedTo !== me;
  const href = entityHref(task);

  const complete = () => {
    setRemoving(true);
    setTimeout(() => toggleComplete(task.id), 220);
  };

  return (
    <MotionPanelCard
      layout
      drag
      dragSnapToOrigin
      dragElastic={0.15}
      whileDrag={{ scale: 1.02, zIndex: 10 }}
      animate={{ opacity: removing ? 0 : 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className={cn("group relative flex overflow-hidden p-0 transition-shadow hover:shadow-sm")}
    >
      <div className={cn("w-[3px] shrink-0", SOURCE_BAR[task.source])} aria-hidden />
      <div className="flex-1 p-2.5">
        <div className="flex items-start gap-2">
          <button
            onClick={complete}
            className="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border border-border hover:border-ai hover:bg-ai/10"
            aria-label="Complete"
          >
            <Check className="h-3 w-3 text-ai opacity-0 group-hover:opacity-60" />
          </button>
          <button onClick={() => onOpenDetail?.(task)} className="min-w-0 flex-1 text-left">
            <div className="line-clamp-2 text-[12.5px] font-semibold text-foreground">
              {task.title}
            </div>
            {task.entitySnapshot && (
              <div className="mt-1 truncate text-[11px] text-muted-foreground">
                {href ? (
                  <Link
                    to={href}
                    onClick={(e) => e.stopPropagation()}
                    className="hover:text-foreground hover:underline"
                  >
                    {task.entitySnapshot.name}
                  </Link>
                ) : (
                  task.entitySnapshot.name
                )}
              </div>
            )}
          </button>
        </div>
        <div className="mt-2 flex items-center gap-2">
          {due && (
            <span
              className={cn(
                "inline-flex items-center gap-1 text-[11px] font-medium",
                dueColor(task),
              )}
            >
              {isOverdue ? <Bell className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
              {due}
            </span>
          )}
          {showAssignee && (
            <ReassignPopover taskId={task.id} currentAssignee={task.assignedTo}>
              <button
                title={assignee.name}
                className={cn(
                  "ml-auto grid h-5 w-5 place-items-center rounded-full text-[9px] font-semibold ring-1 ring-border",
                  avatarTint(task.assignedTo),
                )}
              >
                {assignee.initials}
              </button>
            </ReassignPopover>
          )}
        </div>
      </div>
    </MotionPanelCard>
  );
}
