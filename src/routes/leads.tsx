import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  Plus,
  SlidersHorizontal,
  LayoutList,
  Columns3,
  X,
  ArrowDownUp,
  Check,
  Filter as FilterIcon,
} from "lucide-react";
import { leads as RAW_LEADS, type Lead, type SegmentKey } from "@/lib/leads-data";
import { toast } from "sonner";
import { Panel } from "@/components/ui/panel";
import { useIsMobile } from "@/hooks/use-mobile";
import { SegmentsRail } from "@/components/leads/segments-rail";
import {
  LeadRow,
  LEAD_GRID,
  LEAD_COLUMN_DEFS,
  ALL_LEAD_COLUMNS,
  leadGridStyle,
  type LeadColumnKey,
} from "@/components/leads/lead-row";
import { LeadSlideover } from "@/components/leads/lead-slideover";
import {
  FilterRail,
  FilterSheet,
  initialFilters,
  countActiveFilters,
  type FilterState,
} from "@/components/leads/filter-rail";
import { PipelineView } from "@/components/leads/pipeline-view";
import { BulkActionBar } from "@/components/leads/bulk-action-bar";
import { NewLeadDialog } from "@/components/leads/new-lead-dialog";

export const Route = createFileRoute("/leads")({
  head: () => ({
    meta: [
      { title: "Leads — Drivee AI" },
      { name: "description", content: "AI-ranked dealership leads workspace." },
    ],
  }),
  component: LeadsPage,
});

type View = "list" | "pipeline";

function LeadsPage() {
  const [view, setView] = useState<View>("list");
  const [segment, setSegment] = useState<SegmentKey | null>(null);
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [filterOpen, setFilterOpen] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sortDesc, setSortDesc] = useState(true);
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [visibleColumns, setVisibleColumns] = useState<LeadColumnKey[]>(ALL_LEAD_COLUMNS);
  const [repOverrides, setRepOverrides] = useState<Record<string, string>>({});
  const [newLeads, setNewLeads] = useState<Lead[]>([]);
  const [newLeadOpen, setNewLeadOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const isMobile = useIsMobile();

  const leads = useMemo<Lead[]>(
    () => [
      ...newLeads,
      ...RAW_LEADS.map((l) => (repOverrides[l.id] ? { ...l, rep: repOverrides[l.id] } : l)),
    ],
    [repOverrides, newLeads],
  );

  useEffect(() => {
    const id = setTimeout(() => setLoading(false), 480);
    return () => clearTimeout(id);
  }, []);

  const filtered = useMemo(() => {
    let list = leads.slice();
    if (segment) list = list.filter((l) => l.segments.includes(segment));
    if (filters.reps.length) list = list.filter((l) => filters.reps.includes(l.rep));
    if (filters.sources.length) list = list.filter((l) => filters.sources.includes(l.source));
    if (filters.statuses.length) list = list.filter((l) => filters.statuses.includes(l.status));
    if (filters.scoreMin) list = list.filter((l) => l.score >= filters.scoreMin);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (l) =>
          l.customer.toLowerCase().includes(q) ||
          l.vehicle.toLowerCase().includes(q) ||
          l.id.toLowerCase().includes(q),
      );
    }
    list.sort((a, b) => (sortDesc ? b.score - a.score : a.score - b.score));
    return list;
  }, [segment, filters, search, sortDesc]);

  const counts = useMemo(() => {
    const reps: Record<string, number> = {};
    const sources: Record<string, number> = {};
    const statuses: Record<string, number> = {};
    leads.forEach((l) => {
      reps[l.rep] = (reps[l.rep] ?? 0) + 1;
      sources[l.source] = (sources[l.source] ?? 0) + 1;
      statuses[l.status] = (statuses[l.status] ?? 0) + 1;
    });
    return { reps, sources, statuses };
  }, [leads]);

  const loadByRep = counts.reps;

  const handleAssign = (lead: Lead, rep: string) => {
    const from = lead.rep;
    setRepOverrides((prev) => ({ ...prev, [lead.id]: rep }));
    if (from && from !== rep) {
      toast.success(`${lead.customer} moved to ${rep}`, { description: `From ${from}` });
    } else {
      toast.success(`${lead.customer} assigned to ${rep}`);
    }
  };

  const selected = useMemo(() => leads.find((l) => l.id === selectedId) ?? null, [selectedId]);

  const toggleCheck = (id: string) =>
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const activeChips: { label: string; clear: () => void }[] = [];
  filters.reps.forEach((r) =>
    activeChips.push({
      label: `Rep: ${r}`,
      clear: () => setFilters({ ...filters, reps: filters.reps.filter((x) => x !== r) }),
    }),
  );
  filters.sources.forEach((s) =>
    activeChips.push({
      label: `Source: ${s}`,
      clear: () => setFilters({ ...filters, sources: filters.sources.filter((x) => x !== s) }),
    }),
  );
  filters.statuses.forEach((s) =>
    activeChips.push({
      label: `Status: ${s}`,
      clear: () => setFilters({ ...filters, statuses: filters.statuses.filter((x) => x !== s) }),
    }),
  );
  if (filters.scoreMin)
    activeChips.push({
      label: `Score ${filters.scoreMin}+`,
      clear: () => setFilters({ ...filters, scoreMin: 0 }),
    });

  return (
    <main className="mx-auto max-w-[1680px] px-6 py-8 xl:px-10">
      {/* Page header */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            <span className="ai-dot" aria-hidden /> Leads workspace
          </div>
          <h1 className="mt-1 text-[26px] font-semibold tracking-tight text-foreground">
            Leads
            <span className="ml-2 text-[14px] font-medium text-muted-foreground">
              {filtered.length} of {leads.length}
            </span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Desktop search */}
          <div className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search leads, vehicles, IDs"
              className="w-64 rounded-lg border border-border bg-card py-1.5 pl-8 pr-3 text-[12.5px] text-foreground placeholder:text-muted-foreground focus:border-ai/40 focus:outline-none focus:ring-1 focus:ring-ai/30"
            />
          </div>

          {/* Mobile icon toolbar */}
          <div className="flex items-center gap-1.5 md:hidden">
            <button
              onClick={() => setMobileSearchOpen((o) => !o)}
              aria-label="Search"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              onClick={() => setMobileFilterOpen(true)}
              aria-label="Filters"
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted"
            >
              <FilterIcon className="h-4 w-4" />
              {countActiveFilters(filters) > 0 && (
                <span className="num absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-ai px-1 text-[9.5px] font-semibold text-ai-foreground">
                  {countActiveFilters(filters)}
                </span>
              )}
            </button>
            <button
              onClick={() => {
                setSortDesc((s) => !s);
                toast(`Sorted by score, ${!sortDesc ? "descending" : "ascending"}`);
              }}
              aria-label="Sort"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted"
            >
              <ArrowDownUp className="h-4 w-4" />
            </button>
            <button
              onClick={() => setNewLeadOpen(true)}
              aria-label="New lead"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-foreground text-background shadow-soft transition-opacity hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {/* Desktop view toggle + buttons */}
          <div className="hidden items-center gap-0.5 rounded-lg border border-border bg-card p-0.5 md:flex">
            <button
              onClick={() => setView("list")}
              className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11.5px] font-medium transition-colors ${
                view === "list"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" /> List
            </button>
            <button
              onClick={() => setView("pipeline")}
              className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11.5px] font-medium transition-colors ${
                view === "pipeline"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" /> Pipeline
            </button>
          </div>
          <button
            onClick={() => setSortDesc((s) => !s)}
            className="hidden items-center gap-1 rounded-lg border border-border bg-card px-2 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-muted md:flex"
          >
            <ArrowDownUp className="h-3 w-3" />
            Score {sortDesc ? "↓" : "↑"}
          </button>
          <ColumnsMenu visible={visibleColumns} onChange={setVisibleColumns} />
          <button
            onClick={() => setNewLeadOpen(true)}
            className="hidden items-center gap-1 rounded-lg bg-foreground px-2.5 py-1.5 text-[12px] font-semibold text-background shadow-soft transition-opacity hover:opacity-90 md:flex"
          >
            <Plus className="h-3 w-3" /> New lead
          </button>
        </div>
      </div>

      {/* Mobile expandable search */}
      {mobileSearchOpen && (
        <div className="mb-3 md:hidden">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search leads, vehicles, IDs"
              className="w-full rounded-lg border border-border bg-card py-2 pl-9 pr-9 text-[13px] text-foreground placeholder:text-muted-foreground focus:border-ai/40 focus:outline-none focus:ring-1 focus:ring-ai/30"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:bg-muted"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Smart segments rail (cards + Drivee bot) */}
      <SegmentsRail active={segment} onSelect={setSegment} />

      {/* Active filter chips */}
      {(activeChips.length > 0 || segment) && (
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {segment && (
            <span className="inline-flex items-center gap-1 rounded-full bg-ai-soft px-2 py-0.5 text-[11px] font-medium text-ai ring-1 ring-inset ring-ai/25">
              Segment: {segment}
              <button onClick={() => setSegment(null)} className="p-0.5 hover:opacity-80">
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
          {activeChips.map((c) => (
            <span
              key={c.label}
              className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground ring-1 ring-inset ring-border"
            >
              {c.label}
              <button
                onClick={c.clear}
                className="p-0.5 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
          <button
            onClick={() => {
              setFilters(initialFilters);
              setSegment(null);
            }}
            className="text-[11px] font-medium text-muted-foreground hover:text-foreground"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Workspace */}
      <div className="mt-5 flex gap-4 xl:gap-6">
        <div className="hidden lg:block">
          <FilterRail
            collapsed={!filterOpen}
            onToggle={() => setFilterOpen((o) => !o)}
            filters={filters}
            setFilters={setFilters}
            counts={counts}
            variant="rail"
          />
        </div>

        <div className="min-w-0 flex-1">
          {/* Tablet filter trigger */}
          <div className="mb-3 hidden md:block lg:hidden">
            <button
              onClick={() => setMobileFilterOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-muted"
            >
              <FilterIcon className="h-3.5 w-3.5" />
              Filters
              {countActiveFilters(filters) > 0 && (
                <span className="num rounded-full bg-ai px-1.5 text-[10px] font-semibold text-ai-foreground">
                  {countActiveFilters(filters)}
                </span>
              )}
            </button>
          </div>

          {loading ? (
            <ListSkeleton />
          ) : view === "list" || isMobile ? (
            <ListView
              leads={filtered}
              selectedId={selectedId}
              onSelect={setSelectedId}
              checkedIds={checkedIds}
              onToggleCheck={toggleCheck}
              visibleColumns={visibleColumns}
              loadByRep={loadByRep}
              onAssign={handleAssign}
              dense={!isMobile}
              onClearFilters={() => {
                setFilters(initialFilters);
                setSegment(null);
                setSearch("");
              }}
            />
          ) : (
            <PipelineView leads={filtered} onSelect={setSelectedId} />
          )}
        </div>
      </div>

      <LeadSlideover lead={selected} onClose={() => setSelectedId(null)} />
      <NewLeadDialog
        open={newLeadOpen}
        onClose={() => setNewLeadOpen(false)}
        onCreate={(lead) => setNewLeads((prev) => [lead, ...prev])}
      />

      <FilterSheet
        open={mobileFilterOpen}
        onOpenChange={setMobileFilterOpen}
        filters={filters}
        setFilters={setFilters}
        counts={counts}
      />

      <BulkActionBar
        count={checkedIds.size}
        total={filtered.length}
        onClear={() => setCheckedIds(new Set())}
        onSelectAll={() => setCheckedIds(new Set(filtered.map((l) => l.id)))}
      />
    </main>
  );
}

function ListView({
  leads,
  selectedId,
  onSelect,
  checkedIds,
  onToggleCheck,
  visibleColumns,
  loadByRep,
  onAssign,
  onClearFilters,
  dense = true,
}: {
  leads: Lead[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  checkedIds: Set<string>;
  onToggleCheck: (id: string) => void;
  visibleColumns: LeadColumnKey[];
  loadByRep: Record<string, number>;
  onAssign: (lead: Lead, rep: string) => void;
  onClearFilters: () => void;
  dense?: boolean;
}) {
  const anyChecked = checkedIds.size > 0;
  return (
    <Panel title="All leads" count={leads.length}>
      {/* Column headers — uses the same grid template as rows (desktop/tablet only) */}
      {dense && (
        <div
          style={leadGridStyle(visibleColumns)}
          className={`${LEAD_GRID} mb-1.5 hidden px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground/70 md:grid`}
        >
          <span />
          {LEAD_COLUMN_DEFS.filter((c) => visibleColumns.includes(c.key)).map((c) => (
            <span key={c.key} className={c.key === "action" ? "text-right" : ""}>
              {c.label}
            </span>
          ))}
        </div>
      )}

      <motion.div className="space-y-1.5">
        <AnimatePresence>
          {leads.map((l, i) => (
            <LeadRow
              key={l.id}
              lead={l}
              rank={i + 1}
              selected={selectedId === l.id}
              onSelect={onSelect}
              checked={checkedIds.has(l.id)}
              onToggleCheck={onToggleCheck}
              anyChecked={anyChecked}
              visibleColumns={visibleColumns}
              loadByRep={loadByRep}
              onAssign={onAssign}
              dense={dense}
            />
          ))}
        </AnimatePresence>

        {leads.length === 0 && <EmptyState onClearFilters={onClearFilters} />}
      </motion.div>
    </Panel>
  );
}

function ColumnsMenu({
  visible,
  onChange,
}: {
  visible: LeadColumnKey[];
  onChange: (next: LeadColumnKey[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const toggle = (k: LeadColumnKey) => {
    if (LEAD_COLUMN_DEFS.find((c) => c.key === k)?.required) return;
    if (visible.includes(k)) {
      // keep at least one toggleable column visible
      if (visible.length <= 1) return;
      onChange(visible.filter((c) => c !== k));
    } else {
      // preserve canonical order
      onChange(ALL_LEAD_COLUMNS.filter((c) => visible.includes(c) || c === k));
    }
  };

  return (
    <div ref={ref} className="relative hidden md:block">
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1 rounded-lg border bg-card px-2 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-muted ${
          open ? "border-foreground/30" : "border-border"
        }`}
      >
        <SlidersHorizontal className="h-3 w-3" /> Columns
        {(() => {
          const optional = LEAD_COLUMN_DEFS.filter((c) => !c.required);
          const onCount = optional.filter((c) => visible.includes(c.key)).length;
          return (
            <span className="num ml-0.5 text-[10.5px] text-muted-foreground">
              {onCount}/{optional.length}
            </span>
          );
        })()}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14 }}
            className="absolute right-0 z-30 mt-1.5 w-56 overflow-hidden rounded-lg border border-border bg-popover p-1 shadow-elevated"
          >
            <div className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Visible columns
            </div>
            {LEAD_COLUMN_DEFS.filter((c) => !c.required).map((c) => {
              const on = visible.includes(c.key);
              return (
                <button
                  key={c.key}
                  onClick={() => toggle(c.key)}
                  className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-[12.5px] text-foreground transition-colors hover:bg-muted"
                >
                  <span>{c.label}</span>
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded border ${
                      on
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-background text-transparent"
                    }`}
                  >
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                </button>
              );
            })}
            <div className="mt-1 flex items-center justify-between border-t border-border px-2 py-1.5">
              <button
                onClick={() => onChange(ALL_LEAD_COLUMNS)}
                className="text-[11px] font-medium text-muted-foreground hover:text-foreground"
              >
                Reset
              </button>
              <button
                onClick={() => setOpen(false)}
                className="text-[11px] font-medium text-foreground hover:opacity-80"
              >
                Done
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function EmptyState({ onClearFilters }: { onClearFilters: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-lg border border-dashed border-border bg-card p-10 text-center"
    >
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-ai-soft text-ai">
        <span className="ai-dot" aria-hidden />
      </div>
      <h3 className="mt-3 text-[14px] font-semibold text-foreground">
        No leads match these filters
      </h3>
      <p className="mt-1 text-[12.5px] text-muted-foreground">
        Try widening the score range or clearing a segment to see more opportunities.
      </p>
      <button
        onClick={onClearFilters}
        className="mt-4 inline-flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-muted"
      >
        Clear all filters
      </button>
    </motion.div>
  );
}

function ListSkeleton() {
  return (
    <Panel title="All leads">
      <div
        style={leadGridStyle(ALL_LEAD_COLUMNS)}
        className={`${LEAD_GRID} px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground/60`}
      >
        <span />
        <span>Score</span>
        <span>Lead</span>
        <span>Vehicle</span>
        <span>Status</span>
        <span>Rep · Source</span>
        <span>Last activity</span>
        <span className="text-right">Next action</span>
      </div>
      <div className="space-y-1.5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className={`${LEAD_GRID} rounded-lg border border-border bg-card px-3 py-2.5`}
            style={{ ...leadGridStyle(ALL_LEAD_COLUMNS), opacity: 1 - i * 0.08 }}
          >
            <div className="h-4 w-4 rounded skeleton-shimmer" />
            <div className="h-8 w-8 rounded-full skeleton-shimmer" />
            <div className="space-y-1.5">
              <div className="h-3 w-2/5 rounded skeleton-shimmer" />
              <div className="h-2.5 w-3/5 rounded skeleton-shimmer" />
            </div>
            <div className="space-y-1.5">
              <div className="h-3 w-3/5 rounded skeleton-shimmer" />
              <div className="h-2.5 w-2/5 rounded skeleton-shimmer" />
            </div>
            <div className="space-y-1.5">
              <div className="h-4 w-16 rounded skeleton-shimmer" />
              <div className="h-2.5 w-10 rounded skeleton-shimmer" />
            </div>
            <div className="space-y-1.5">
              <div className="h-3 w-3/5 rounded skeleton-shimmer" />
              <div className="h-2.5 w-2/5 rounded skeleton-shimmer" />
            </div>
            <div className="space-y-1.5">
              <div className="h-3 w-3/5 rounded skeleton-shimmer" />
              <div className="h-2.5 w-2/5 rounded skeleton-shimmer" />
            </div>
            <div className="ml-auto h-5 w-24 rounded-md skeleton-shimmer" />
          </div>
        ))}
      </div>
    </Panel>
  );
}
