import { useMemo, useState } from "react";
import { CheckCircle2, ChevronDown, Plus } from "lucide-react";
import { PanelCard } from "@/components/ui/panel";
import { useTasks } from "./tasks-context";
import { TaskRow } from "./task-row";
import { InlineAddTask } from "./inline-add-task";
import { sortByDue, type Task } from "@/lib/tasks-data";
import { cn } from "@/lib/utils";

type Props = {
  entity: { type: NonNullable<Task["entityType"]>; id: string; name: string; subtext?: string };
  title?: string;
  /** Smaller variant for the conversation right panel. */
  dense?: boolean;
};

export function EntityTasksSection({ entity, title = "Tasks", dense }: Props) {
  const { tasks } = useTasks();
  const [adding, setAdding] = useState(false);
  const [showCompleted, setShowCompleted] = useState(false);

  const scoped = useMemo(
    () => tasks.filter((t) => t.entityType === entity.type && t.entityId === entity.id),
    [tasks, entity],
  );
  const open = scoped.filter((t) => t.status === "open").sort(sortByDue);
  const completed = scoped.filter((t) => t.status === "completed");

  return (
    <PanelCard className={cn(dense ? "p-3" : "p-3.5")}>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          <CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground" />
          {title}
          {open.length > 0 && (
            <span className="num text-[11px] font-normal text-muted-foreground">{open.length}</span>
          )}
        </h3>
        <button
          onClick={() => setAdding((v) => !v)}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Plus className="h-3 w-3" /> Add
        </button>
      </div>

      {adding && (
        <div className="mb-2">
          <InlineAddTask entity={entity} compact />
        </div>
      )}

      {open.length === 0 && !adding ? (
        <p className="px-1 py-1 text-[11.5px] text-muted-foreground/80">
          No open tasks for this {entity.type}.
        </p>
      ) : (
        <div className="-mx-1">
          {open.map((t) => (
            <TaskRow key={t.id} task={t} hideEntity />
          ))}
        </div>
      )}

      {completed.length > 0 && (
        <div className="mt-2 border-t border-border/60 pt-2">
          <button
            onClick={() => setShowCompleted((v) => !v)}
            className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
          >
            <ChevronDown
              className={cn("h-3 w-3 transition-transform", showCompleted && "rotate-180")}
            />
            {completed.length} completed
          </button>
          {showCompleted && (
            <div className="-mx-1 mt-1 opacity-70">
              {completed.slice(0, 3).map((t) => (
                <div key={t.id} className="flex items-start gap-2 px-2.5 py-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12px] line-through opacity-80">{t.title}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </PanelCard>
  );
}
