import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon, Clock, Sun, Coffee, ChevronRight } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { useTasks } from "./tasks-context";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Props = { taskId: string; children: React.ReactNode };

function laterTodayIso(): string {
  const d = new Date();
  d.setHours(17, 0, 0, 0);
  if (d.getTime() < Date.now()) d.setHours(d.getHours() + 2);
  return d.toISOString();
}
function tomorrowMorningIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  return d.toISOString();
}
function thisWeekendIso(): string {
  const d = new Date();
  const diff = (6 - d.getDay() + 7) % 7 || 7;
  d.setDate(d.getDate() + diff);
  d.setHours(9, 0, 0, 0);
  return d.toISOString();
}
function nextWeekIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  d.setHours(9, 0, 0, 0);
  return d.toISOString();
}

export function SnoozePopover({ taskId, children }: Props) {
  const { snooze, update } = useTasks();
  const [open, setOpen] = useState(false);
  const [pickDate, setPickDate] = useState(false);

  const apply = (iso: string, label: string) => {
    snooze(taskId, iso);
    setOpen(false);
    setPickDate(false);
    toast(`Snoozed until ${label}`, {
      action: {
        label: "Undo",
        onClick: () => update(taskId, { status: "open", snoozedUntil: undefined }),
      },
    });
  };

  const presets = [
    { key: "1", label: "Later today", time: "5pm", iso: laterTodayIso, icon: Sun },
    { key: "2", label: "Tomorrow morning", time: "9am", iso: tomorrowMorningIso, icon: Coffee },
    { key: "3", label: "This weekend", time: "Sat 9am", iso: thisWeekendIso, icon: CalendarIcon },
    { key: "4", label: "Next week", time: "Mon 9am", iso: nextWeekIso, icon: ChevronRight },
  ];

  return (
    <Popover
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) setPickDate(false);
      }}
    >
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align="end" className="w-64 p-1.5">
        {!pickDate ? (
          <>
            <div className="px-2 py-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Snooze until…
            </div>
            {presets.map((p) => {
              const Icon = p.icon;
              return (
                <button
                  key={p.key}
                  onClick={() => apply(p.iso(), p.label.toLowerCase())}
                  className="group flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12.5px] hover:bg-muted"
                >
                  <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="flex-1 text-foreground">{p.label}</span>
                  <span className="text-[11px] text-muted-foreground">{p.time}</span>
                  <kbd className="ml-1 hidden rounded bg-muted px-1 font-mono text-[9px] text-muted-foreground group-hover:inline">
                    ⌘{p.key}
                  </kbd>
                </button>
              );
            })}
            <button
              onClick={() => setPickDate(true)}
              className="mt-0.5 flex w-full items-center gap-2 rounded-md border-t border-border/60 px-2 py-1.5 text-left text-[12.5px] hover:bg-muted"
            >
              <Clock className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="flex-1">Pick a date…</span>
              <kbd className="rounded bg-muted px-1 font-mono text-[9px] text-muted-foreground">
                ⌘5
              </kbd>
            </button>
          </>
        ) : (
          <Calendar
            mode="single"
            onSelect={(d) => {
              if (!d) return;
              const iso = new Date(d);
              iso.setHours(9, 0, 0, 0);
              apply(
                iso.toISOString(),
                iso.toLocaleDateString([], { month: "short", day: "numeric" }),
              );
            }}
            className={cn("p-2")}
          />
        )}
      </PopoverContent>
    </Popover>
  );
}
