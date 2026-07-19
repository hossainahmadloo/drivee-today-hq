import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Columns3,
  LayoutList,
  AlertTriangle,
  CalendarDays,
  RotateCcw,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Clock,
  User,
  Car,
  Tag,
  Briefcase,
} from "lucide-react";
import { appointments } from "@/lib/appointments-data";
import { HeroMetrics } from "@/components/appointments/hero-metrics";
import { PipelineBoard } from "@/components/appointments/pipeline-board";
import { ListView } from "@/components/appointments/list-view";
import { CalendarView } from "@/components/appointments/calendar-view";
import { AppointmentSlideover } from "@/components/appointments/appointment-slideover";
import { InterveneDialog } from "@/components/appointments/intervene-dialog";
import { AppointmentSheet } from "@/components/appointments/appointment-sheet";
import { toast } from "sonner";

export const Route = createFileRoute("/appointments")({
  head: () => ({
    meta: [
      { title: "Appointments — Drivee AI" },
      {
        name: "description",
        content:
          "Show-rate command center: protect today's appointments and intervene on at-risk visits.",
      },
    ],
  }),
  component: AppointmentsPage,
});

const filters = ["All", "Today", "This week", "At risk", "No-show", "Unconfirmed"] as const;
type Filter = (typeof filters)[number];

const sortOptions = [
  { key: "time", label: "Time", icon: Clock },
  { key: "customer", label: "Customer", icon: User },
  { key: "vehicle", label: "Vehicle", icon: Car },
  { key: "stage", label: "Stage", icon: Tag },
  { key: "rep", label: "Rep", icon: Briefcase },
] as const;
type SortKey = (typeof sortOptions)[number]["key"];
type SortDir = "asc" | "desc";

function AppointmentsPage() {
  const [view, setView] = useState<"pipeline" | "list" | "calendar">("calendar");
  const [filter, setFilter] = useState<Filter>("Today");
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("time");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [interveneId, setInterveneId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [savedLifts, setSavedLifts] = useState<Record<string, number>>({});
  const [stageOverrides, setStageOverrides] = useState<
    Record<string, import("@/lib/appointments-data").ApptStage>
  >({});

  const data = useMemo(
    () =>
      appointments.map((a) => {
        const lifted = savedLifts[a.id]
          ? {
              ...a,
              showProbability: Math.min(99, a.showProbability + savedLifts[a.id]),
              stage: (a.showProbability + savedLifts[a.id] >= 70
                ? "Confirmed"
                : a.stage) as typeof a.stage,
            }
          : a;
        return stageOverrides[a.id] ? { ...lifted, stage: stageOverrides[a.id] } : lifted;
      }),
    [savedLifts, stageOverrides],
  );

  const filtered = useMemo(() => {
    let list = data.slice();
    if (filter === "Today") list = list.filter((a) => a.dayOffset === 0);
    else if (filter === "This week")
      list = list.filter((a) => a.dayOffset >= 0 && a.dayOffset <= 6);
    else if (filter === "At risk") list = list.filter((a) => a.stage === "At Risk");
    else if (filter === "No-show") list = list.filter((a) => a.stage === "No-Show");
    else if (filter === "Unconfirmed") list = list.filter((a) => !a.confirmed && a.dayOffset >= 0);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (a) =>
          a.customer.toLowerCase().includes(q) ||
          a.vehicle.toLowerCase().includes(q) ||
          a.id.toLowerCase().includes(q) ||
          a.rep.toLowerCase().includes(q),
      );
    }
    list.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "time":
          cmp = a.dayOffset !== b.dayOffset ? a.dayOffset - b.dayOffset : a.time.localeCompare(b.time);
          break;
        case "customer":
          cmp = a.customer.localeCompare(b.customer);
          break;
        case "vehicle":
          cmp = a.vehicle.localeCompare(b.vehicle);
          break;
        case "stage":
          cmp = a.stage.localeCompare(b.stage);
          break;
        case "rep":
          cmp = a.rep.localeCompare(b.rep);
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [data, filter, search, sortKey, sortDir]);

  const selected = useMemo(() => data.find((a) => a.id === selectedId) ?? null, [data, selectedId]);
  const intervene = useMemo(
    () => data.find((a) => a.id === interveneId) ?? null,
    [data, interveneId],
  );

  return (
    <main className="mx-auto max-w-[1400px] px-6 py-8">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            <span className="ai-dot" aria-hidden /> Appointments · show-rate command center
          </div>
          <h1 className="mt-1 text-[26px] font-semibold tracking-tight text-foreground">
            Appointments
            <span className="ml-2 text-[14px] font-medium text-muted-foreground">
              {filtered.length} {filter.toLowerCase()}
            </span>
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, vehicle, rep"
              className="w-72 rounded-lg border border-border bg-card py-1.5 pl-8 pr-12 text-[12.5px] text-foreground placeholder:text-muted-foreground focus:border-ai/40 focus:outline-none focus:ring-1 focus:ring-ai/30"
            />
            <kbd className="num pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-border bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
              ⌘K
            </kbd>
          </div>
          <div className="flex items-center gap-0.5 rounded-lg border border-border bg-card p-0.5">
            <button
              onClick={() => setView("pipeline")}
              className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11.5px] font-medium transition-colors ${
                view === "pipeline"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Columns3 className="h-3 w-3" /> Pipeline
            </button>
            <button
              onClick={() => setView("list")}
              className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11.5px] font-medium transition-colors ${
                view === "list"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <LayoutList className="h-3 w-3" /> List
            </button>
            <button
              onClick={() => setView("calendar")}
              className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11.5px] font-medium transition-colors ${
                view === "calendar"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <CalendarDays className="h-3 w-3" /> Calendar
            </button>
          </div>

          {view === "list" && (
            <SortControl
              sortKey={sortKey}
              sortDir={sortDir}
              onKeyChange={setSortKey}
              onDirChange={setSortDir}
            />
          )}

          <button
            onClick={() => setNewOpen(true)}
            className="flex items-center gap-1 rounded-lg bg-foreground px-2.5 py-1.5 text-[12px] font-semibold text-background shadow-soft transition-opacity hover:opacity-90"
          >
            <Plus className="h-3 w-3" /> New appointment
          </button>
        </div>
      </div>

      {/* Hero metrics */}
      <HeroMetrics onJumpAtRisk={() => setFilter("At risk")} />

      {/* Filter row */}
      <div className="mt-5 flex flex-wrap items-center gap-1.5">
        {filters.map((f) => {
          const count =
            f === "All"
              ? data.length
              : f === "Today"
                ? data.filter((a) => a.dayOffset === 0).length
                : f === "This week"
                  ? data.filter((a) => a.dayOffset >= 0 && a.dayOffset <= 6).length
                  : f === "At risk"
                    ? data.filter((a) => a.stage === "At Risk").length
                    : f === "No-show"
                      ? data.filter((a) => a.stage === "No-Show").length
                      : data.filter((a) => !a.confirmed && a.dayOffset >= 0).length;
          const isAtRisk = f === "At risk";
          const isNoShow = f === "No-show";
          const active = filter === f;
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-all ${
                active
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-foreground/80 hover:bg-muted"
              }`}
            >
              {isAtRisk && (
                <AlertTriangle className={`h-3 w-3 ${active ? "" : "text-destructive"}`} />
              )}
              {isNoShow && <RotateCcw className={`h-3 w-3 ${active ? "" : "text-warning"}`} />}
              {f}
              <span
                className={`num text-[10.5px] ${
                  active ? "text-background/80" : "text-muted-foreground"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main view */}
      <div className="mt-4">
        {view === "pipeline" && (
          <PipelineBoard
            appts={filtered}
            onSelect={setSelectedId}
            onIntervene={setInterveneId}
            onMove={(id, stage) => setStageOverrides((s) => ({ ...s, [id]: stage }))}
          />
        )}
        {view === "list" && (
          <ListView appts={filtered} onSelect={setSelectedId} onIntervene={setInterveneId} />
        )}
        {view === "calendar" && <CalendarView appts={filtered} onSelect={setSelectedId} />}
      </div>

      <AppointmentSlideover
        appt={selected}
        onClose={() => setSelectedId(null)}
        onIntervene={(id) => {
          setSelectedId(null);
          setInterveneId(id);
        }}
        onStatusChange={(id, stage) => setStageOverrides((s) => ({ ...s, [id]: stage }))}
      />
      <InterveneDialog
        appt={intervene}
        onClose={() => setInterveneId(null)}
        onSaved={(id, lift) => setSavedLifts((s) => ({ ...s, [id]: (s[id] ?? 0) + lift }))}
      />
      <AppointmentSheet
        open={newOpen}
        mode="create"
        showCustomerVehicle
        types={["Test drive", "Trade appraisal", "Delivery", "Finance signing"]}
        onClose={() => setNewOpen(false)}
        onSubmit={(draft) => {
          toast.success("Appointment booked", {
            description: `${draft.customer || "New lead"} · ${draft.date} ${draft.time} · ${draft.type}`,
          });
          setNewOpen(false);
        }}
      />
    </main>
  );
}

function SortControl({
  sortKey,
  sortDir,
  onKeyChange,
  onDirChange,
}: {
  sortKey: SortKey;
  sortDir: SortDir;
  onKeyChange: (key: SortKey) => void;
  onDirChange: (dir: SortDir) => void;
}) {
  const [open, setOpen] = useState(false);
  const active = sortOptions.find((s) => s.key === sortKey)!;
  const ActiveIcon = active.icon;

  return (
    <div className="relative">
      <div className="flex items-center rounded-lg border border-border bg-card p-0.5">
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[11.5px] font-medium text-foreground transition-colors hover:bg-muted"
        >
          <ActiveIcon className="h-3 w-3 text-muted-foreground" />
          <span className="hidden sm:inline">{active.label}</span>
          <ArrowUpDown className="h-3 w-3 text-muted-foreground" />
        </button>
        <button
          onClick={() => onDirChange(sortDir === "asc" ? "desc" : "asc")}
          aria-label={sortDir === "asc" ? "Sort descending" : "Sort ascending"}
          className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          {sortDir === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
        </button>
      </div>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-50 mt-1.5 w-44 rounded-lg border border-border bg-card p-1 shadow-soft">
            {sortOptions.map((option) => {
              const Icon = option.icon;
              const selected = option.key === sortKey;
              return (
                <button
                  key={option.key}
                  onClick={() => {
                    onKeyChange(option.key);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-[12px] font-medium transition-colors ${
                    selected ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {option.label}
                </button>
              );
            })}
            <div className="my-1 border-t border-border" />
            <button
              onClick={() => {
                onDirChange("asc");
                setOpen(false);
              }}
              className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-[12px] font-medium transition-colors ${
                sortDir === "asc" ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              }`}
            >
              <ArrowUp className="h-3.5 w-3.5" /> Ascending
            </button>
            <button
              onClick={() => {
                onDirChange("desc");
                setOpen(false);
              }}
              className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-[12px] font-medium transition-colors ${
                sortDir === "desc" ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              }`}
            >
              <ArrowDown className="h-3.5 w-3.5" /> Descending
            </button>
          </div>
        </>
      )}
    </div>
  );
}
