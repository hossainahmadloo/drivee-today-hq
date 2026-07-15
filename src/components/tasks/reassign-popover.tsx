import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, CornerDownLeft, Search } from "lucide-react";
import { TEAM, avatarTint, getMember } from "@/lib/team";
import { useTasks } from "./tasks-context";
import { useRole } from "@/components/role-context";
import { roleUserId } from "@/lib/tasks-data";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Props = { taskId: string; currentAssignee: string; children: React.ReactNode };

export function ReassignPopover({ taskId, currentAssignee, children }: Props) {
  const { reassign } = useTasks();
  const { role } = useRole();
  const me = roleUserId(role);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  const list = TEAM.filter((m) => m.name.toLowerCase().includes(q.toLowerCase()));

  const apply = (id: string) => {
    if (id === currentAssignee) {
      setOpen(false);
      return;
    }
    const prev = currentAssignee;
    reassign(taskId, id);
    setOpen(false);
    const m = getMember(id);
    toast(`Reassigned to ${m.name.split(" ")[0]}. They'll see it now.`, {
      action: { label: "Undo", onClick: () => reassign(taskId, prev) },
    });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align="end" className="w-60 p-1.5">
        <div className="px-2 py-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          Reassign to…
        </div>
        {TEAM.length > 6 && (
          <div className="mb-1 flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1">
            <Search className="h-3 w-3 text-muted-foreground" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search…"
              className="w-full bg-transparent text-[12px] outline-none"
            />
          </div>
        )}
        <div className="max-h-64 overflow-y-auto">
          {list.map((m) => (
            <button
              key={m.id}
              onClick={() => apply(m.id)}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12.5px] hover:bg-muted"
            >
              <span
                className={cn(
                  "grid h-5 w-5 place-items-center rounded-full text-[9px] font-semibold",
                  avatarTint(m.id),
                )}
              >
                {m.initials}
              </span>
              <span className="flex-1 truncate">{m.name}</span>
              {m.id === currentAssignee && <Check className="h-3.5 w-3.5 text-ai" />}
            </button>
          ))}
        </div>
        {currentAssignee !== me && (
          <button
            onClick={() => apply(me)}
            className="mt-1 flex w-full items-center gap-2 rounded-md border-t border-border/60 px-2 py-1.5 text-left text-[12px] text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <CornerDownLeft className="h-3 w-3" />
            Reassign back to me
          </button>
        )}
      </PopoverContent>
    </Popover>
  );
}
