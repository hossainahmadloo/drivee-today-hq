import { useMemo } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { PanelCard } from "@/components/ui/panel";
import {
  repList,
  sourceList,
  statusList,
  type LeadSource,
  type LeadStatus,
} from "@/lib/leads-data";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";

export type FilterState = {
  reps: string[];
  sources: LeadSource[];
  statuses: LeadStatus[];
  scoreMin: number;
};

export const initialFilters: FilterState = {
  reps: [],
  sources: [],
  statuses: [],
  scoreMin: 0,
};

export function countActiveFilters(f: FilterState): number {
  return f.reps.length + f.sources.length + f.statuses.length + (f.scoreMin > 0 ? 1 : 0);
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="px-3 pt-3 last:pb-3">
      <div className="mb-1.5 px-1 text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
        {title}
      </div>
      <PanelCard padding="sm">{children}</PanelCard>
    </div>
  );
}

function Toggle<T extends string>({
  label,
  active,
  onClick,
  count,
}: {
  label: T;
  active: boolean;
  onClick: () => void;
  count?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center justify-between rounded-md px-2 py-1 text-[12px] transition-colors ${
        active ? "bg-ai-soft text-ai font-semibold" : "text-foreground hover:bg-muted"
      }`}
    >
      <span className="truncate">{label}</span>
      {count !== undefined && (
        <span className="num text-[11px] text-muted-foreground">{count}</span>
      )}
    </button>
  );
}

type FilterSections = {
  filters: FilterState;
  setFilters: (f: FilterState) => void;
  counts: {
    reps: Record<string, number>;
    sources: Record<string, number>;
    statuses: Record<string, number>;
  };
};

function FilterSections({ filters, setFilters, counts }: FilterSections) {
  const toggleIn = useMemo(
    () =>
      <K extends keyof FilterState>(key: K, value: string) => {
        const arr = filters[key] as string[];
        const next = arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
        setFilters({ ...filters, [key]: next } as FilterState);
      },
    [filters, setFilters],
  );

  return (
    <>
      <Section title="Score">
        <input
          type="range"
          min={0}
          max={100}
          value={filters.scoreMin}
          onChange={(e) => setFilters({ ...filters, scoreMin: Number(e.target.value) })}
          className="w-full accent-[var(--ai)]"
        />
        <div className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>Min</span>
          <span className="num font-semibold text-foreground">{filters.scoreMin}+</span>
        </div>
      </Section>

      <Section title="Status">
        <div className="space-y-0.5">
          {statusList.map((s) => (
            <Toggle
              key={s}
              label={s}
              active={filters.statuses.includes(s)}
              onClick={() => toggleIn("statuses", s)}
              count={counts.statuses[s] ?? 0}
            />
          ))}
        </div>
      </Section>

      <Section title="Rep">
        <div className="space-y-0.5">
          {repList.map((r) => (
            <Toggle
              key={r}
              label={r}
              active={filters.reps.includes(r)}
              onClick={() => toggleIn("reps", r)}
              count={counts.reps[r] ?? 0}
            />
          ))}
        </div>
      </Section>

      <Section title="Source">
        <div className="space-y-0.5">
          {sourceList.map((s) => (
            <Toggle
              key={s}
              label={s}
              active={filters.sources.includes(s)}
              onClick={() => toggleIn("sources", s)}
              count={counts.sources[s] ?? 0}
            />
          ))}
        </div>
      </Section>
    </>
  );
}

export function FilterRail({
  collapsed,
  onToggle,
  filters,
  setFilters,
  counts,
  variant = "rail",
}: {
  collapsed?: boolean;
  onToggle?: () => void;
  filters: FilterState;
  setFilters: (f: FilterState) => void;
  counts: {
    reps: Record<string, number>;
    sources: Record<string, number>;
    statuses: Record<string, number>;
  };
  variant?: "rail" | "sheet";
}) {
  if (variant === "sheet") {
    return (
      <div className="flex h-full flex-col">
        <FilterSections filters={filters} setFilters={setFilters} counts={counts} />
      </div>
    );
  }

  if (collapsed) {
    return (
      <div className="h-full w-10 shrink-0">
        <button
          onClick={onToggle}
          className="flex h-full w-full flex-col items-center gap-2 rounded-xl border border-panel-border bg-panel py-3 text-muted-foreground hover:text-foreground"
        >
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="rotate-180 text-[10px] font-semibold uppercase tracking-wider [writing-mode:vertical-rl]">
            Filters
          </span>
        </button>
      </div>
    );
  }

  return (
    <aside className="h-full w-56 shrink-0 overflow-hidden rounded-xl border border-panel-border bg-panel">
      <div className="flex items-center justify-between border-b border-panel-border px-3 py-2">
        <span className="text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Filters
        </span>
        <button
          onClick={onToggle}
          className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
      </div>

      <FilterSections filters={filters} setFilters={setFilters} counts={counts} />
    </aside>
  );
}

export function FilterSheet({
  open,
  onOpenChange,
  filters,
  setFilters,
  counts,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: FilterState;
  setFilters: (f: FilterState) => void;
  counts: {
    reps: Record<string, number>;
    sources: Record<string, number>;
    statuses: Record<string, number>;
  };
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="flex w-[88vw] flex-col gap-0 p-0 sm:max-w-[320px]">
        <SheetHeader className="flex flex-row items-center justify-between gap-2 border-b border-border px-4 py-3 space-y-0">
          <SheetTitle className="text-[14px]">Filters</SheetTitle>
          <button
            onClick={() => setFilters(initialFilters)}
            className="text-[11.5px] font-medium text-muted-foreground hover:text-foreground"
          >
            Reset
          </button>
        </SheetHeader>
        <ScrollArea className="flex-1">
          <FilterSections filters={filters} setFilters={setFilters} counts={counts} />
        </ScrollArea>
        <div className="border-t border-border p-3">
          <button
            onClick={() => onOpenChange(false)}
            className="w-full rounded-lg bg-ai px-3 py-2 text-[13px] font-semibold text-ai-foreground transition-opacity hover:opacity-90"
          >
            Apply
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
