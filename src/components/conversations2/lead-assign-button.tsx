import { useEffect, useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { toast } from "sonner";

const REPS: { id: string; name: string; role: string; initials: string; tone: string }[] = [
  { id: "sarah", name: "Sarah Chen", role: "BDC Lead", initials: "SC", tone: "bg-blue-500" },
  { id: "marcus", name: "Marcus Lee", role: "Sales Rep", initials: "ML", tone: "bg-emerald-500" },
  { id: "priya", name: "Priya Patel", role: "BDC Rep", initials: "PP", tone: "bg-violet-500" },
  { id: "diego", name: "Diego Alvarez", role: "Sales Rep", initials: "DA", tone: "bg-amber-500" },
  { id: "jordan", name: "Jordan Smith", role: "Finance", initials: "JS", tone: "bg-rose-500" },
];

const DEFAULT_REP_BY_LEAD: Record<string, string> = {
  "1": "sarah",
  "2": "marcus",
  "3": "priya",
  "4": "sarah",
  "5": "diego",
};

export function LeadAssignButton({
  leadId,
  compact = false,
}: {
  leadId: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [repId, setRepId] = useState<string>(() => DEFAULT_REP_BY_LEAD[leadId] ?? REPS[0].id);

  useEffect(() => {
    setRepId(DEFAULT_REP_BY_LEAD[leadId] ?? REPS[0].id);
    setOpen(false);
  }, [leadId]);

  const current = REPS.find((r) => r.id === repId) ?? REPS[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("[data-assign-root]")) setOpen(false);
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [open]);

  if (compact) {
    return (
      <div className="relative" data-assign-root>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2 text-[12px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          title="Assigned to"
        >
          <span
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold text-white ${current.tone}`}
          >
            {current.initials}
          </span>
          <span className="hidden sm:inline">{current.name.split(" ")[0]}</span>
          <ChevronDown
            className={`h-3 w-3 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <div
            role="listbox"
            className="absolute right-0 top-[calc(100%+4px)] z-20 min-w-[220px] max-h-64 overflow-y-auto rounded-lg border border-border bg-popover p-1 shadow-lg"
          >
            {REPS.map((r) => {
              const active = r.id === repId;
              return (
                <button
                  key={r.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    setRepId(r.id);
                    setOpen(false);
                    toast.success(`Reassigned to ${r.name}`);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors ${active ? "bg-muted" : "hover:bg-muted/60"}`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white ${r.tone}`}
                  >
                    {r.initials}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-medium text-foreground">
                      {r.name}
                    </span>
                    <span className="block truncate text-[10.5px] text-muted-foreground">
                      {r.role}
                    </span>
                  </span>
                  {active && <Check className="h-3.5 w-3.5 shrink-0 text-ai" />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="px-3 py-3" data-assign-root>
      <div className="flex items-center justify-between">
        <span className="text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Assigned to
        </span>
      </div>
      <div className="relative mt-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className="flex w-full items-center gap-2.5 rounded-lg border border-border bg-card px-2.5 py-2 text-left transition-colors hover:bg-muted/50"
        >
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white ${current.tone}`}
          >
            {current.initials}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12.5px] font-medium text-foreground">
              {current.name}
            </span>
            <span className="block truncate text-[10.5px] text-muted-foreground">
              {current.role}
            </span>
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <div
            role="listbox"
            className="absolute left-0 right-0 top-[calc(100%+4px)] z-20 max-h-64 overflow-y-auto rounded-lg border border-border bg-popover p-1 shadow-lg"
          >
            {REPS.map((r) => {
              const active = r.id === repId;
              return (
                <button
                  key={r.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    setRepId(r.id);
                    setOpen(false);
                    toast.success(`Reassigned to ${r.name}`);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors ${active ? "bg-muted" : "hover:bg-muted/60"}`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white ${r.tone}`}
                  >
                    {r.initials}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-medium text-foreground">
                      {r.name}
                    </span>
                    <span className="block truncate text-[10.5px] text-muted-foreground">
                      {r.role}
                    </span>
                  </span>
                  {active && <Check className="h-3.5 w-3.5 shrink-0 text-ai" />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
