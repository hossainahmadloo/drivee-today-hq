import { useState } from "react";
import { ChevronDown } from "lucide-react";

export type CardStatus = "Active" | "At risk" | "Completed" | "Resolved" | "Sold verified";

const OPTIONS: CardStatus[] = ["Active", "At risk", "Completed", "Resolved", "Sold verified"];

// Chip recipes follow the StatusBadge tones (critical / positive / neutral / ai)
function classes(status: CardStatus) {
  switch (status) {
    case "At risk":
      return "bg-destructive/10 text-destructive dark:bg-destructive/15";
    case "Completed":
      return "bg-success/12 text-success";
    case "Resolved":
      return "bg-muted text-muted-foreground";
    case "Sold verified":
    case "Active":
    default:
      return "bg-ai-soft text-ai";
  }
}

export function StatusBadgeDropdown({
  value,
  onChange,
}: {
  value: CardStatus;
  onChange: (s: CardStatus) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-2xs font-semibold uppercase tracking-wide transition-colors hover:opacity-90 ${classes(value)}`}
      >
        {value}
        <ChevronDown className="h-2.5 w-2.5" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} aria-hidden />
          <div className="absolute left-0 z-20 mt-1 w-40 overflow-hidden rounded-md border border-border bg-popover shadow-md">
            {OPTIONS.map((opt) => (
              <button
                key={opt}
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-2.5 py-1.5 text-[11px] font-medium transition-colors hover:bg-muted ${
                  opt === value ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                {opt}
                {opt === value && <span className="h-1.5 w-1.5 rounded-full bg-ai" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
