import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarIcon, Check, Search, Sparkles, User as UserIcon, X } from "lucide-react";
import { format } from "date-fns";
import { useTasks } from "./tasks-context";
import { useRole } from "@/components/role-context";
import { roleUserId, TASK_TAGS, type Task, type TaskTag } from "@/lib/tasks-data";
import { TEAM } from "@/lib/team";
import { priorityQueue } from "@/lib/mock-data";
import { toast } from "sonner";
import { Calendar } from "@/components/ui/calendar";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  onClose: () => void;
  task?: Task | null;
  lockedCustomer?: Customer | null;
};

type Customer = { id: string; name: string; subtext?: string };

// Synthesize a customer directory from existing mock data.
const CUSTOMERS: Customer[] = Array.from(
  new Map(
    priorityQueue.map((p) => [p.customer, { id: p.id, name: p.customer, subtext: p.vehicle }]),
  ).values(),
).concat([
  { id: "c-jordan", name: "Jordan Blake", subtext: "RAV4 Hybrid" },
  { id: "c-lena", name: "Lena Park", subtext: "F-150 Lariat" },
  { id: "c-alex", name: "Alex Romano", subtext: "Model Y" },
  { id: "c-hana", name: "Hana Suzuki", subtext: "CR-V Touring" },
  { id: "c-kim", name: "Kim Henderson", subtext: "Highlander Hybrid" },
  { id: "c-nora", name: "Nora Chen", subtext: "Tahoe LT" },
]);

function combineDateTime(date: Date | undefined, time: string): string | undefined {
  if (!date) return undefined;
  const [hh, mm] = (time || "09:00").split(":").map((v) => parseInt(v, 10));
  const d = new Date(date);
  d.setHours(Number.isFinite(hh) ? hh : 9, Number.isFinite(mm) ? mm : 0, 0, 0);
  return d.toISOString();
}

export function QuickAddModal({ open, onClose, task, lockedCustomer }: Props) {
  const { addTask, update } = useTasks();
  const { role } = useRole();
  const isEdit = !!task;

  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [dueDate, setDueDate] = useState<Date | undefined>();
  const [dueTime, setDueTime] = useState("17:00");
  const [assignee, setAssignee] = useState<string>(roleUserId(role));
  const [tags, setTags] = useState<TaskTag[]>([]);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [customerQuery, setCustomerQuery] = useState("");
  const [customerOpen, setCustomerOpen] = useState(false);

  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      if (task) {
        const d = task.dueAt ? new Date(task.dueAt) : undefined;
        setTitle(task.title);
        setNotes(task.notes ?? "");
        setDueDate(d);
        setDueTime(
          d
            ? `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
            : "17:00",
        );
        setAssignee(task.assignedTo);
        setTags(task.tags ?? []);
        setCustomer(
          lockedCustomer
            ? lockedCustomer
            : task.entitySnapshot
              ? {
                  id: task.entityId ?? "c-existing",
                  name: task.entitySnapshot.name,
                  subtext: task.entitySnapshot.subtext,
                }
              : null,
        );
      } else {
        setTitle("");
        setNotes("");
        setDueDate(undefined);
        setDueTime("17:00");
        setAssignee(roleUserId(role));
        setTags([]);
        setCustomer(lockedCustomer ?? null);
      }
      setCustomerQuery("");
      setCustomerOpen(false);
      setTimeout(() => titleRef.current?.focus(), 80);
    }
  }, [open, role, task, lockedCustomer]);

  const dueAt = useMemo(() => combineDateTime(dueDate, dueTime), [dueDate, dueTime]);

  const filteredCustomers = useMemo(() => {
    const q = customerQuery.trim().toLowerCase();
    if (!q) return CUSTOMERS.slice(0, 6);
    return CUSTOMERS.filter(
      (c) => c.name.toLowerCase().includes(q) || (c.subtext ?? "").toLowerCase().includes(q),
    ).slice(0, 8);
  }, [customerQuery]);

  const toggleTag = (id: TaskTag) =>
    setTags((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));

  const handleSave = () => {
    const t = title.trim();
    if (!t) return;
    if (isEdit && task) {
      update(task.id, {
        title: t,
        notes: notes.trim() || undefined,
        dueAt,
        assignedTo: assignee,
        tags: tags.length ? tags : undefined,
        entityType: customer ? (task.entityType ?? "lead") : undefined,
        entityId: customer?.id,
        entitySnapshot: customer ? { name: customer.name, subtext: customer.subtext } : undefined,
      });
      toast.success("Task updated", { description: t });
    } else {
      addTask({
        title: t,
        notes: notes.trim() || undefined,
        dueAt,
        assignedTo: assignee,
        source: "self",
        tags: tags.length ? tags : undefined,
        entityType: customer ? "lead" : undefined,
        entityId: customer?.id,
        entitySnapshot: customer ? { name: customer.name, subtext: customer.subtext } : undefined,
      });
      toast.success("Task added", { description: t });
    }
    onClose();
  };

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-[460px]"
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            handleSave();
          }
        }}
      >
        <SheetHeader className="space-y-1 border-b border-border px-5 py-4 text-left">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-ai" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {isEdit ? "Edit task" : "New task"}
            </span>
          </div>
          <SheetTitle className="text-[16px] font-semibold">
            {isEdit ? "Edit task" : "Create a task"}
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Date picker */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Due date
            </label>
            <div className="flex items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className={cn(
                      "flex flex-1 items-center gap-2 rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] text-left outline-none focus:border-ai focus:ring-1 focus:ring-ai",
                      !dueDate && "text-muted-foreground",
                    )}
                  >
                    <CalendarIcon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="truncate">
                      {dueDate ? format(dueDate, "PPP") : "Pick a date"}
                    </span>
                    {dueDate && (
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          setDueDate(undefined);
                        }}
                        className="ml-auto rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                        aria-label="Clear date"
                      >
                        <X className="h-3 w-3" />
                      </span>
                    )}
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={dueDate}
                    onSelect={setDueDate}
                    initialFocus
                    className={cn("p-3 pointer-events-auto")}
                  />
                </PopoverContent>
              </Popover>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                disabled={!dueDate}
                className="w-28 shrink-0 rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] outline-none focus:border-ai focus:ring-1 focus:ring-ai disabled:opacity-50"
              />
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Title
            </label>
            <input
              ref={titleRef}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to happen?"
              data-walkthrough="task-title"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-[14px] outline-none focus:border-ai focus:ring-1 focus:ring-ai"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Tags
            </label>
            <div className="flex flex-wrap gap-1.5">
              {TASK_TAGS.map((t) => {
                const active = tags.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleTag(t.id)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-medium ring-1 transition",
                      active
                        ? t.tint
                        : "bg-background text-muted-foreground ring-border hover:text-foreground",
                    )}
                  >
                    {active && <Check className="h-3 w-3" />}
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Customer search */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Customer
            </label>
            {lockedCustomer ? (
              <div className="flex items-center justify-between rounded-md border border-border bg-muted/40 px-3 py-2">
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-medium">{lockedCustomer.name}</div>
                  {lockedCustomer.subtext && (
                    <div className="truncate text-[11.5px] text-muted-foreground">
                      {lockedCustomer.subtext}
                    </div>
                  )}
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Locked
                </span>
              </div>
            ) : customer ? (
              <div className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2">
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-medium">{customer.name}</div>
                  {customer.subtext && (
                    <div className="truncate text-[11.5px] text-muted-foreground">
                      {customer.subtext}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => {
                    setCustomer(null);
                    setCustomerQuery("");
                    setCustomerOpen(true);
                  }}
                  className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="Change customer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={customerQuery}
                  onChange={(e) => {
                    setCustomerQuery(e.target.value);
                    setCustomerOpen(true);
                  }}
                  onFocus={() => setCustomerOpen(true)}
                  placeholder="Search customer by name…"
                  className="w-full rounded-md border border-border bg-background py-2 pl-8 pr-3 text-[13px] outline-none focus:border-ai focus:ring-1 focus:ring-ai"
                />
                {customerOpen && filteredCustomers.length > 0 && (
                  <ul className="mt-1 max-h-56 overflow-y-auto rounded-md border border-border bg-popover shadow-md">
                    {filteredCustomers.map((c) => (
                      <li key={c.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setCustomer(c);
                            setCustomerOpen(false);
                            setCustomerQuery("");
                          }}
                          className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-muted"
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-[13px] font-medium">{c.name}</span>
                            {c.subtext && (
                              <span className="block truncate text-[11.5px] text-muted-foreground">
                                {c.subtext}
                              </span>
                            )}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Assignee */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Assign to
            </label>
            <div className="relative">
              <UserIcon className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <select
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                className="w-full appearance-none rounded-md border border-border bg-background py-2 pl-8 pr-3 text-[13px] outline-none focus:border-ai focus:ring-1 focus:ring-ai"
              >
                {TEAM.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional context, links, or instructions"
              rows={3}
              className="w-full resize-none rounded-md border border-border bg-background px-3 py-2 text-[13px] outline-none focus:border-ai focus:ring-1 focus:ring-ai"
            />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-border bg-muted/30 px-5 py-3 text-[11px] text-muted-foreground">
          <span>
            <kbd className="rounded bg-background px-1 font-mono">⌘</kbd>{" "}
            <kbd className="rounded bg-background px-1 font-mono">⏎</kbd> to save
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="rounded-md border border-border bg-background px-3 py-1.5 text-[12px] text-foreground hover:bg-muted"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!title.trim()}
              data-walkthrough="task-save"
              className="inline-flex items-center gap-1 rounded-md bg-ai px-3 py-1.5 text-[12px] font-semibold text-ai-foreground disabled:opacity-40"
            >
              {isEdit ? "Save changes" : "Add task"}
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export type { Task };
