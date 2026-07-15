import { Sheet, SheetContent } from "@/components/ui/sheet";
import { SofiaChat } from "@/components/conversations2/sync-flow";
import type { HandoffTask as SyncHandoff } from "@/components/conversations2/sync-types";
import type { Task } from "@/lib/tasks-data";

function taskToSyncHandoff(task: Task): SyncHandoff {
  return {
    id: task.id,
    leadId: task.entityId ?? task.id,
    createdBy: "sofia",
    createdAt: new Date(task.createdAt).getTime(),
    type: "other",
    title: task.title,
    context:
      task.notes ??
      task.entitySnapshot?.subtext ??
      "Sofia paused this conversation and is waiting on you before continuing.",
    status: "open",
  };
}

export function SyncSofiaDialog({
  task,
  open,
  onClose,
  onDone,
}: {
  task: Task | null;
  open: boolean;
  onClose: () => void;
  onDone: () => void;
}) {
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full p-0 sm:max-w-md flex flex-col">
        {task && (
          <SofiaChat
            handoff={taskToSyncHandoff(task)}
            onCancel={onClose}
            onDone={onDone}
            hideBack
          />
        )}
      </SheetContent>
    </Sheet>
  );
}
