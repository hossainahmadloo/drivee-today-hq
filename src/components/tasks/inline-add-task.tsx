import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Link2, Plus, X } from "lucide-react";
import { useTasks } from "./tasks-context";
import { parseQuickInput, formatDue, type Task } from "@/lib/tasks-data";
import { useRole } from "@/components/role-context";
import { roleUserId } from "@/lib/tasks-data";
import { cn } from "@/lib/utils";

type Props = {
  /** Pre-link new tasks to this entity (used in slideovers). */
  entity?: { type: Task["entityType"]; id: string; name: string; subtext?: string };
  placeholder?: string;
  compact?: boolean;
};

const DUE_PRESETS = [
  { label: "Today", offsetDays: 0, hour: 17 },
  { label: "Tomorrow", offsetDays: 1, hour: 9 },
  { label: "Friday", offsetDays: -1, hour: 9, weekday: 5 },
  { label: "Next week", offsetDays: 7, hour: 9 },
];

function presetIso(p: (typeof DUE_PRESETS)[number]): string {
  const d = new Date();
  if (typeof p.weekday === "number") {
    const today = d.getDay();
    const diff = (p.weekday - today + 7) % 7 || 7;
    d.setDate(d.getDate() + diff);
  } else {
    d.setDate(d.getDate() + p.offsetDays);
  }
  d.setHours(p.hour, 0, 0, 0);
  return d.toISOString();
}

export function InlineAddTask({ entity, placeholder = "+ Add task...", compact }: Props) {
  const { addTask } = useTasks();
  const { role } = useRole();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [dueAt, setDueAt] = useState<string | undefined>();
  const [duePickerOpen, setDuePickerOpen] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  // Inline parser preview
  const parsed = parseQuickInput(value);
  const effectiveDue = dueAt ?? parsed.dueAt;

  useEffect(() => {
    if (open) ref.current?.focus();
  }, [open]);

  const handleSave = () => {
    const title = parsed.title.trim();
    if (!title) return;
    addTask({
      title,
      dueAt: effectiveDue,
      assignedTo: roleUserId(role),
      source: "self",
      entityType: entity?.type,
      entityId: entity?.id,
      entitySnapshot: entity ? { name: entity.name, subtext: entity.subtext } : undefined,
    });
    setValue("");
    setDueAt(undefined);
    // Keep input focused for rapid entry
    ref.current?.focus();
  };

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSave();
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (value) {
        setValue("");
        setDueAt(undefined);
      } else {
        setOpen(false);
      }
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className={cn(
          "group flex w-full items-center gap-2 rounded-lg border border-dashed border-border/70 px-3 py-2 text-left text-[12.5px] text-muted-foreground transition-colors hover:border-ai/40 hover:bg-ai-soft/40 hover:text-foreground",
          compact && "py-1.5 text-[12px]",
        )}
      >
        <Plus className="h-3.5 w-3.5" />
        {placeholder}
      </button>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-lg border border-ai/30 bg-card p-2.5 shadow-soft ring-1 ring-ai/15"
    >
      <input
        ref={ref}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKey}
        placeholder="What needs to happen?"
        className="w-full bg-transparent text-[13.5px] outline-none placeholder:text-muted-foreground/70"
      />

      {/* Inline parsed pill */}
      {!dueAt && parsed.dueAt && (
        <div className="mt-1 text-[11px] text-ai">
          Detected:{" "}
          <span className="font-medium">
            {formatDue({ ...({} as Task), dueAt: parsed.dueAt } as Task)}
          </span>
        </div>
      )}

      <div className="mt-2 flex items-center gap-1.5">
        {entity ? (
          <span className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
            <Link2 className="h-3 w-3" /> {entity.name}
          </span>
        ) : (
          <button className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-1.5 py-0.5 text-[11px] text-muted-foreground hover:bg-muted">
            <Link2 className="h-3 w-3" /> Link
          </button>
        )}

        <div className="relative">
          <button
            onClick={() => setDuePickerOpen((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1 rounded-md border border-border bg-background px-1.5 py-0.5 text-[11px] hover:bg-muted",
              effectiveDue ? "text-foreground" : "text-muted-foreground",
            )}
          >
            <Calendar className="h-3 w-3" />
            {effectiveDue ? formatDue({ dueAt: effectiveDue } as Task) : "Due"}
            {effectiveDue && (
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  setDueAt(undefined);
                }}
                className="ml-0.5 inline-flex h-3 w-3 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-2.5 w-2.5" />
              </span>
            )}
          </button>
          <AnimatePresence>
            {duePickerOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="absolute left-0 top-full z-30 mt-1 w-40 overflow-hidden rounded-lg border border-border bg-popover shadow-elevated"
              >
                {DUE_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => {
                      setDueAt(presetIso(p));
                      setDuePickerOpen(false);
                    }}
                    className="flex w-full items-center justify-between px-3 py-1.5 text-left text-[12px] hover:bg-muted"
                  >
                    {p.label}
                    <span className="text-[10px] text-muted-foreground">
                      {formatDue({ dueAt: presetIso(p) } as Task)}
                    </span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          onClick={handleSave}
          disabled={!parsed.title.trim()}
          className="ml-auto inline-flex items-center gap-1 rounded-md bg-ai px-2 py-1 text-[11.5px] font-semibold text-ai-foreground disabled:opacity-40"
        >
          Add
          <kbd className="rounded bg-ai-foreground/20 px-1 text-[9px] font-mono">⏎</kbd>
        </button>
        <button
          onClick={() => {
            setValue("");
            setDueAt(undefined);
            setOpen(false);
          }}
          className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Cancel"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.div>
  );
}
