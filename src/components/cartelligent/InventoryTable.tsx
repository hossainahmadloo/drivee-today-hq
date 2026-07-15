import { useMemo, useState } from "react";
import {
  RefreshCw,
  Plus,
  Info,
  Clock,
  Sparkles,
  TrendingDown,
  Archive,
  Search as SearchIcon,
  Video as VideoIcon,
  FileText,
  Flame,
  Eye,
  ArrowUp,
  ArrowDown,
  ChevronsUpDown,
  type LucideIcon,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  vehicles,
  filterChips,
  applyChipFilter,
  ageBucket,
  hotnessColor,
  totalInventory,
  soldCount,
  videoCoverage,
  historyCoverage,
  getHotnessBreakdown,
  type FilterChip,
  type Vehicle,
  type ActionType,
} from "@/lib/cartelligent-data";
import { VehicleDetailDrawer } from "./VehicleDetailDrawer";
import { WeeklyHealthReport } from "./WeeklyHealthReport";
import { AcquisitionView } from "./AcquisitionView";
import { VehicleFormSheet } from "./VehicleFormSheet";
import { toast } from "sonner";

type SheetState = { mode: "add" } | { mode: "edit"; vehicle: Vehicle } | null;

const fmtMoney = (n: number) => `$${n.toLocaleString("en-US")}`;
const fmtMiles = (n: number) => `${n.toLocaleString("en-US")} mi`;

// Dark surface used for the intentionally-dark intelligence strip in both themes
const DARK_STRIP = "oklch(15% 0.018 275)";

// Action visual mapping — colored left border + icon, using design tokens
const actionStyle: Record<ActionType, { icon: LucideIcon; color: string; tintClass: string }> = {
  drop_price: { icon: TrendingDown, color: "var(--destructive)", tintClass: "bg-destructive/8" },
  hold_price: { icon: Flame, color: "var(--warning)", tintClass: "bg-warning/8" },
  wholesale: { icon: Archive, color: "var(--muted-foreground)", tintClass: "bg-muted" },
  fresh: { icon: Sparkles, color: "var(--ai)", tintClass: "bg-ai-soft" },
};

type SortKey = "price" | "hotness" | "daysInMarket" | "leads";
type SortDir = "asc" | "desc";

export function InventoryTable({ dealerName }: { dealerName: string }) {
  const [tab, setTab] = useState<"available" | "sold" | "report" | "acquisition">("available");
  const [chip, setChip] = useState<FilterChip>("All");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Vehicle | null>(null);
  const [drawerScrollTo, setDrawerScrollTo] = useState<"media" | null>(null);
  const [vehicleList, setVehicleList] = useState<Vehicle[]>(vehicles);
  const [sheetState, setSheetState] = useState<SheetState>(null);
  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir } | null>(null);

  const toggleSort = (key: SortKey) => {
    setSort((prev) => {
      if (!prev || prev.key !== key) return { key, dir: "desc" };
      if (prev.dir === "desc") return { key, dir: "asc" };
      return null;
    });
  };

  const filtered = useMemo(() => {
    const byStatus = vehicleList.filter((v) => v.status === tab);
    const byChip = applyChipFilter(byStatus, chip);
    const q = query.trim().toLowerCase();
    const searched = !q
      ? byChip
      : byChip.filter((v) =>
          [v.year, v.make, v.model, v.trim, v.stock]
            .filter(Boolean)
            .some((f) => String(f).toLowerCase().includes(q)),
        );
    if (!sort) return searched;
    const sorted = [...searched].sort((a, b) => {
      const av = a[sort.key] as number;
      const bv = b[sort.key] as number;
      return sort.dir === "asc" ? av - bv : bv - av;
    });
    return sorted;
  }, [tab, chip, query, vehicleList, sort]);

  const availableCount = vehicles.filter((v) => v.status === "available").length;

  const staleCount = vehicles.filter(
    (v) => v.status === "available" && v.daysInMarket >= 45,
  ).length;
  const freshCount = vehicles.filter((v) => v.status === "available" && v.daysInMarket <= 7).length;
  const recCount = vehicles.filter(
    (v) => v.status === "available" && v.recommendedAction && v.recommendedAction.type !== "fresh",
  ).length;

  const videoPct = Math.round((videoCoverage.with / videoCoverage.total) * 100);
  const historyPct = Math.round((historyCoverage.with / historyCoverage.total) * 100);

  const insights: {
    key: FilterChip;
    icon: LucideIcon;
    value: string;
    label: string;
    accent: string;
  }[] = [
    {
      key: "Stale (30+ days)",
      icon: Clock,
      value: String(staleCount),
      label: "Aged 45+ days — review for price drops",
      accent: "var(--warning)",
    },
    {
      key: "New Arrivals",
      icon: Sparkles,
      value: String(freshCount),
      label: "Fresh arrivals this week — monitoring",
      accent: "var(--ai)",
    },
    {
      key: "Missing Video",
      icon: VideoIcon,
      value: `${videoPct}%`,
      label: "Video coverage — improve to lift conversion",
      accent: "#38bdf8",
    },
    {
      key: "Missing History",
      icon: FileText,
      value: `${historyPct}%`,
      label: "Have history reports — improve coverage",
      accent: "var(--success)",
    },
  ];

  const openDetail = (v: Vehicle, scroll: "media" | null = null) => {
    setDrawerScrollTo(scroll);
    setSelected(v);
  };

  return (
    <TooltipProvider delayDuration={150}>
      <div>
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">Cartelligent</h1>
            <div className="mt-1.5 flex items-center gap-2 text-[12px] text-muted-foreground">
              <span className="relative inline-flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 bg-success" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
              </span>
              <span>
                AI analyzed{" "}
                <span className="text-foreground font-semibold tabular-nums">{totalInventory}</span>{" "}
                vehicles
                <span className="text-muted-foreground/40"> · </span>
                Last updated <span className="tabular-nums">2 min ago</span>
                <span className="text-muted-foreground/40"> · </span>
                <span className="tabular-nums text-foreground font-semibold">{recCount}</span>{" "}
                active recommendations
              </span>
            </div>
          </div>
          <div className="flex items-center gap-5">
            <div className="text-right">
              <div className="text-sm font-semibold text-foreground">
                Total: {totalInventory} vehicles
              </div>
              <div className="text-[11px] text-muted-foreground/70">Last synced: 14:30 today</div>
            </div>
            <button className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md border border-border bg-card text-foreground/70 hover:bg-muted">
              <RefreshCw className="h-3.5 w-3.5" /> Sync Inventory
            </button>
            <button
              onClick={() => setSheetState({ mode: "add" })}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md bg-ai text-ai-foreground hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" /> Add Vehicle
            </button>
          </div>
        </div>

        {/* Intelligence strip — themed */}
        <div className="mt-6 relative overflow-hidden rounded-[10px] border border-border bg-card shadow-soft">
          {/* LIVE pulse */}
          <div className="absolute left-4 top-3 flex items-center gap-1.5">
            <span className="relative inline-flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 bg-success" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
            </span>
            <span
              className="text-[10px] font-semibold uppercase text-muted-foreground"
              style={{ letterSpacing: "0.12em" }}
            >
              Live
            </span>
          </div>

          <div className="flex pt-7 pb-4 overflow-x-auto">
            {insights.map((ins, i) => {
              const Icon = ins.icon;
              const active = chip === ins.key;
              return (
                <button
                  key={ins.key}
                  onClick={() => {
                    setTab("available");
                    setChip(active ? "All" : ins.key);
                  }}
                  className={`group relative flex shrink-0 flex-col items-start px-5 py-2 text-left transition-colors ${active ? "bg-muted/60" : "hover:bg-muted/40"} ${i === 0 ? "" : "border-l border-border"}`}
                  style={{ minWidth: 168 }}
                >
                  <div className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5" style={{ color: ins.accent }} />
                    <span className="text-[24px] font-semibold leading-none tabular-nums text-foreground">
                      {ins.value}
                    </span>
                  </div>
                  <span
                    className="mt-2 text-[11px] font-medium uppercase text-muted-foreground"
                    style={{ letterSpacing: "0.08em" }}
                  >
                    {ins.label}
                  </span>
                  {active && (
                    <span
                      className="absolute bottom-0 left-5 right-5"
                      style={{ height: 2, backgroundColor: ins.accent, borderRadius: 2 }}
                    />
                  )}
                </button>
              );
            })}

            {/* Coverage cards */}
            {[
              {
                key: "Missing Video" as FilterChip,
                icon: VideoIcon,
                accent: "#38bdf8",
                value: `${videoCoverage.with} of ${videoCoverage.total}`,
                label: "have walk-around videos",
                pct: videoPct,
              },
              {
                key: "Missing History" as FilterChip,
                icon: FileText,
                accent: "var(--success)",
                value: `${historyCoverage.with} of ${historyCoverage.total}`,
                label: "have history reports",
                pct: historyPct,
              },
            ].map((c) => {
              const Icon = c.icon;
              const active = chip === c.key;
              return (
                <div
                  key={c.key}
                  className={`relative flex shrink-0 flex-col items-start px-5 py-2 text-left border-l border-border ${active ? "bg-muted/60" : ""}`}
                  style={{ minWidth: 220 }}
                >
                  <div className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5" style={{ color: c.accent }} />
                    <span className="text-[18px] font-semibold leading-none tabular-nums text-foreground">
                      {c.value}
                    </span>
                  </div>
                  <span className="mt-1.5 text-[11px] font-medium text-muted-foreground">
                    {c.label}
                  </span>
                  <div
                    className="mt-2 w-full overflow-hidden bg-muted"
                    style={{ height: 4, borderRadius: 999 }}
                  >
                    <div
                      style={{
                        width: `${c.pct}%`,
                        height: "100%",
                        backgroundColor: c.accent,
                        borderRadius: 999,
                      }}
                    />
                  </div>
                  <button
                    onClick={() => {
                      setTab("available");
                      setChip(active ? "All" : c.key);
                    }}
                    className="mt-1.5 text-[11px] font-medium hover:underline"
                    style={{ color: c.accent }}
                  >
                    {c.pct}% coverage · Improve coverage →
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-6 flex items-center gap-6 border-b border-border">
          {[
            { key: "available" as const, label: "Available", count: availableCount },
            { key: "sold" as const, label: "Sold", count: soldCount },
            { key: "report" as const, label: "Weekly Health Report", count: null as number | null },
            { key: "acquisition" as const, label: "Acquisition", count: null as number | null },
          ].map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`relative flex items-center gap-2 py-3 text-sm transition-colors ${active ? "text-foreground font-semibold" : "text-muted-foreground font-medium"}`}
              >
                {t.label}
                {t.count !== null && (
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded ${active ? "bg-ai-soft text-ai" : "bg-muted text-muted-foreground"}`}
                  >
                    {t.count}
                  </span>
                )}
                {active && (
                  <span
                    className="absolute left-0 right-0"
                    style={{ bottom: -1, height: 2, backgroundColor: "var(--ai)" }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {tab === "report" ? (
          <WeeklyHealthReport dealerName={dealerName} />
        ) : tab === "acquisition" ? (
          <AcquisitionView />
        ) : (
          <>
            {/* Filter bar */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div
                className="flex items-center gap-2 px-3 rounded-md border border-border bg-card"
                style={{ height: 36, width: 280 }}
              >
                <SearchIcon className="h-3.5 w-3.5 text-muted-foreground/70" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search year, make, model, stock #"
                  className="flex-1 bg-transparent text-sm outline-none text-foreground placeholder:text-muted-foreground/70"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {filterChips.map((c) => {
                  const active = chip === c;
                  const ChipIcon =
                    c === "Missing Video" ? VideoIcon : c === "Missing History" ? FileText : null;
                  return (
                    <button
                      key={c}
                      onClick={() => setChip(c)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                        active
                          ? "bg-ai text-ai-foreground border-ai"
                          : "bg-card text-foreground/70 border-border hover:bg-muted"
                      }`}
                    >
                      {ChipIcon && <ChipIcon className="h-3 w-3" />}
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Table */}
            <div className="mt-5 overflow-hidden rounded-lg border border-border bg-card">
              <div
                className="grid items-center px-5 text-[11px] uppercase tracking-wider bg-muted/30 border-b border-border text-muted-foreground/70"
                style={{
                  gridTemplateColumns: "23% 32% repeat(4, 1fr) 40px 40px",
                  height: 40,
                  gap: 12,
                }}
              >
                <div>Vehicle</div>
                <div>Recommended Action</div>
                <SortHeader
                  label="Price"
                  active={sort?.key === "price" ? sort.dir : null}
                  onClick={() => toggleSort("price")}
                />
                <SortHeader
                  label="Hotness"
                  active={sort?.key === "hotness" ? sort.dir : null}
                  onClick={() => toggleSort("hotness")}
                />
                <SortHeader
                  label="Days"
                  active={sort?.key === "daysInMarket" ? sort.dir : null}
                  onClick={() => toggleSort("daysInMarket")}
                />
                <SortHeader
                  label="Leads"
                  active={sort?.key === "leads" ? sort.dir : null}
                  onClick={() => toggleSort("leads")}
                />
                <div className="text-center">Video</div>
                <div className="text-center">History</div>
              </div>

              {filtered.length === 0 && (
                <div
                  className="flex items-center justify-center text-sm text-muted-foreground/70"
                  style={{ minHeight: 160 }}
                >
                  No vehicles match these filters.
                </div>
              )}

              {filtered.map((v) => (
                <Row
                  key={v.id}
                  v={v}
                  onSelect={() => openDetail(v)}
                  onSelectMedia={() => openDetail(v, "media")}
                />
              ))}
            </div>
          </>
        )}
        <VehicleDetailDrawer
          vehicle={selected}
          open={!!selected}
          scrollTo={drawerScrollTo}
          onOpenChange={(o) => {
            if (!o) {
              setSelected(null);
              setDrawerScrollTo(null);
            }
          }}
          onEdit={(v) => {
            setSelected(null);
            setDrawerScrollTo(null);
            setSheetState({ mode: "edit", vehicle: v });
          }}
        />
        <VehicleFormSheet
          open={sheetState !== null}
          mode={sheetState?.mode ?? "add"}
          initial={sheetState?.mode === "edit" ? sheetState.vehicle : undefined}
          existingStockNumbers={vehicleList.map((v) => v.stock)}
          onSave={(saved) => {
            const isEdit = sheetState?.mode === "edit";
            if (isEdit) {
              setVehicleList((prev) => prev.map((v) => (v.id === saved.id ? saved : v)));
            } else {
              setVehicleList((prev) => [saved, ...prev]);
            }
            setSheetState(null);
            toast.success(isEdit ? "Vehicle updated" : "Vehicle added");
          }}
          onDelete={(id) => {
            setVehicleList((prev) => prev.filter((v) => v.id !== id));
            setSheetState(null);
            toast.error("Vehicle removed");
          }}
          onOpenChange={(o) => {
            if (!o) setSheetState(null);
          }}
        />
      </div>
    </TooltipProvider>
  );
}

function SortHeader({
  label,
  active,
  onClick,
}: {
  label: string;
  active: SortDir | null;
  onClick: () => void;
}) {
  const Icon = active === "asc" ? ArrowUp : active === "desc" ? ArrowDown : ChevronsUpDown;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1 text-left uppercase tracking-wider transition-colors hover:text-foreground ${active ? "text-foreground" : ""}`}
    >
      {label}
      <Icon className={`h-3 w-3 ${active ? "opacity-100" : "opacity-40"}`} />
    </button>
  );
}

function Row({
  v,
  onSelect,
  onSelectMedia,
}: {
  v: Vehicle;
  onSelect: () => void;
  onSelectMedia: () => void;
}) {
  const age = ageBucket(v.daysInMarket);
  const hotColor = hotnessColor(v.hotness);
  const rec = v.recommendedAction;
  const action = rec ? actionStyle[rec.type] : null;
  const ActionIcon = action?.icon;
  const evidence = rec
    ? rec.detail
        .split(/[·,—]\s*/)
        .filter(Boolean)
        .slice(0, 2)
    : [];
  const isHot = v.hotness >= 75;
  const hasActiveLeads = v.leads >= 3;
  const videoMissingHurts = v.videoCount === 0 && (isHot || hasActiveLeads);
  const historyMissingHurts = v.historyReport === null && hasActiveLeads;

  return (
    <div
      role="button"
      tabIndex={0}
      className="group grid items-center px-5 cursor-pointer border-b border-border/60 hover:bg-muted/30 transition-colors"
      style={{
        gridTemplateColumns: "23% 32% repeat(4, 1fr) 40px 40px",
        minHeight: 78,
        gap: 12,
      }}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      {/* Vehicle */}
      <div className="flex items-center gap-3 min-w-0">
        <img
          src={v.thumbnail}
          alt={`${v.year} ${v.make} ${v.model}`}
          loading="lazy"
          className="shrink-0 object-cover rounded-lg bg-muted"
          style={{ width: 52, height: 52 }}
        />
        <div className="min-w-0">
          <div
            className="truncate font-semibold tracking-tight text-foreground"
            style={{ fontSize: 15 }}
          >
            {v.year} {v.make} {v.model}
          </div>
          {v.trim && <div className="truncate text-[12px] text-muted-foreground">{v.trim}</div>}
          <div
            className="mt-0.5 text-[11px] uppercase tabular-nums text-muted-foreground/70"
            style={{ letterSpacing: "0.04em" }}
          >
            #{v.stock} · {fmtMiles(v.mileage)}
          </div>
        </div>
      </div>

      {/* Recommendation block — visual anchor */}
      {rec && action && ActionIcon ? (
        <div
          className={`relative pl-3 pr-3 py-2.5 group-hover:shadow-sm rounded-md ${action.tintClass}`}
          style={{
            borderLeft: `4px solid ${action.color}`,
            transition: "box-shadow 150ms ease",
          }}
        >
          <div className="flex items-center gap-1.5">
            <ActionIcon className="h-3.5 w-3.5 shrink-0" style={{ color: action.color }} />
            <span
              className="text-[10px] font-semibold uppercase"
              style={{ color: action.color, letterSpacing: "0.08em" }}
            >
              {rec.label}
            </span>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={(e) => e.stopPropagation()}
                  className="ml-auto inline-flex items-center justify-center text-muted-foreground/70 hover:text-foreground"
                  style={{ width: 24, height: 24 }}
                  aria-label="Why this recommendation"
                >
                  <Info className="h-3 w-3" />
                </button>
              </TooltipTrigger>
              <TooltipContent
                side="top"
                align="end"
                className="max-w-xs bg-card text-foreground text-[12px] leading-relaxed border border-border rounded-lg shadow-md"
                style={{ padding: "10px 12px" }}
              >
                <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                  Why this recommendation
                </div>
                {rec.why}
              </TooltipContent>
            </Tooltip>
          </div>
          <div className="mt-1 font-semibold leading-snug text-foreground" style={{ fontSize: 14 }}>
            {rec.detail}
          </div>
          <ul className="mt-1 space-y-0.5">
            {evidence.map((line, i) => (
              <li key={i} className="flex items-start gap-1.5 text-[12px] text-muted-foreground">
                <span
                  className="mt-1.5 inline-block shrink-0 bg-muted-foreground/70"
                  style={{ width: 3, height: 3, borderRadius: 999 }}
                />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="relative pl-3 pr-3 py-2.5 rounded-md bg-muted/30 border-l-4 border-border">
          <div className="flex items-center gap-1.5">
            <Eye className="h-3.5 w-3.5 shrink-0 text-muted-foreground/70" />
            <span
              className="text-[10px] font-semibold uppercase text-muted-foreground/70"
              style={{ letterSpacing: "0.08em" }}
            >
              Monitoring
            </span>
          </div>
          <div
            className="mt-1 font-medium leading-snug text-muted-foreground"
            style={{ fontSize: 13 }}
          >
            No action needed
          </div>
          <div className="mt-1 text-[12px] text-muted-foreground/70">
            Performance within expected range
          </div>
        </div>
      )}

      {/* Price */}
      <div>
        <div className="font-semibold tabular-nums text-foreground" style={{ fontSize: 16 }}>
          {fmtMoney(v.price)}
        </div>
      </div>

      {/* Hotness */}
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="cursor-help">
            <div className="flex items-baseline gap-1.5">
              <span className="font-semibold tabular-nums text-foreground" style={{ fontSize: 14 }}>
                {v.hotness}
              </span>
              <span className="text-[11px] tabular-nums text-muted-foreground/70">/100</span>
            </div>
            <div
              className="mt-1.5 w-full overflow-hidden bg-muted"
              style={{ height: 4, borderRadius: 999 }}
            >
              <div
                style={{
                  width: `${v.hotness}%`,
                  height: "100%",
                  backgroundColor: hotColor,
                  borderRadius: 999,
                }}
              />
            </div>
          </div>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-[260px] p-3">
          <HotnessTooltipBody vehicle={v} />
        </TooltipContent>
      </Tooltip>

      {/* Days in Market */}
      <div>
        <div className="font-semibold tabular-nums text-foreground" style={{ fontSize: 14 }}>
          {v.daysInMarket}d
        </div>
        <div
          className="mt-0.5 text-[11px] uppercase"
          style={{ color: age.text, letterSpacing: "0.04em" }}
        >
          {age.label}
        </div>
      </div>

      {/* Leads */}
      <div>
        <div className="font-semibold tabular-nums text-foreground" style={{ fontSize: 14 }}>
          {v.leads}
        </div>
        <div
          className="mt-0.5 text-[11px] uppercase tabular-nums text-muted-foreground/70"
          style={{ letterSpacing: "0.04em" }}
        >
          {v.leadsThisWeek} this wk
        </div>
      </div>

      {/* Video status */}
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectMedia();
            }}
            className="relative inline-flex items-center justify-center mx-auto rounded-md hover:bg-muted"
            style={{ width: 32, height: 32 }}
            aria-label="Video status"
          >
            <VideoIcon
              className={`h-4 w-4 ${v.videoCount > 0 ? "text-foreground/80" : "text-muted-foreground/40"}`}
              style={{
                fill: v.videoCount > 0 ? "currentColor" : "transparent",
                strokeWidth: v.videoCount > 0 ? 0 : 2,
              }}
            />
            {v.videoCount > 1 && (
              <span
                className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center text-[10px] font-semibold leading-none tabular-nums bg-foreground text-background"
                style={{
                  minWidth: 16,
                  height: 16,
                  padding: "0 3px",
                  borderRadius: 999,
                }}
              >
                {v.videoCount}
              </span>
            )}
            {videoMissingHurts && (
              <span
                className="absolute top-1 right-1 bg-destructive"
                style={{ width: 8, height: 8, borderRadius: 999 }}
              />
            )}
          </button>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          className="bg-card text-foreground text-[12px] border border-border rounded-lg shadow-md"
          style={{ padding: "6px 10px" }}
        >
          {v.videoCount > 0
            ? `${v.videoCount} video${v.videoCount === 1 ? "" : "s"} attached`
            : videoMissingHurts
              ? "Missing video — likely hurting conversion"
              : "No video yet"}
        </TooltipContent>
      </Tooltip>

      {/* History status */}
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectMedia();
            }}
            className="relative inline-flex items-center justify-center mx-auto rounded-md hover:bg-muted"
            style={{ width: 32, height: 32 }}
            aria-label="History report status"
          >
            <FileText
              className={`h-4 w-4 ${v.historyReport ? "text-foreground/80" : "text-muted-foreground/40"}`}
              style={{
                fill: v.historyReport ? "currentColor" : "transparent",
                strokeWidth: v.historyReport ? 0 : 2,
              }}
            />
            {historyMissingHurts && (
              <span
                className="absolute top-1 right-1 bg-destructive"
                style={{ width: 8, height: 8, borderRadius: 999 }}
              />
            )}
          </button>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          className="bg-card text-foreground text-[12px] border border-border rounded-lg shadow-md"
          style={{ padding: "6px 10px" }}
        >
          {v.historyReport
            ? "Vehicle history report attached"
            : historyMissingHurts
              ? "Missing history report — buyers expect this"
              : "No report yet"}
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

function HotnessTooltipBody({ vehicle }: { vehicle: Vehicle }) {
  const { score, factors } = getHotnessBreakdown(vehicle);
  const ranked = factors
    .map((f) => ({
      f,
      delta: f.pct - 0.65,
    }))
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));

  const extras: { dir: "up" | "down"; text: string }[] = [];
  if (vehicle.videoCount === 0) extras.push({ dir: "down", text: "No video coverage" });
  else
    extras.push({
      dir: "up",
      text: `${vehicle.videoCount} walk-around video${vehicle.videoCount > 1 ? "s" : ""} attached`,
    });

  const top: { dir: "up" | "down"; text: string }[] = ranked.slice(0, 2).map(({ f, delta }) => ({
    dir: delta >= 0 ? "up" : "down",
    text: shortNote(f),
  }));
  const lines = [...top, extras[0]].slice(0, 3);

  return (
    <div className="text-[12px] text-foreground">
      <div className="font-semibold">
        Hotness Score · {score} <span className="text-muted-foreground/70 font-normal">/ 100</span>
      </div>
      <ul className="mt-2 space-y-1">
        {lines.map((l, i) => (
          <li key={i} className="flex items-start gap-1.5">
            <span
              className={`tabular-nums ${l.dir === "up" ? "text-success" : "text-destructive"}`}
            >
              {l.dir === "up" ? "↑" : "↓"}
            </span>
            <span className="text-foreground/80">{l.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function shortNote(f: ReturnType<typeof getHotnessBreakdown>["factors"][number]): string {
  switch (f.key) {
    case "demand":
      return f.pct >= 0.65 ? `High lead demand (${f.value}/35)` : `Low lead demand (${f.value}/35)`;
    case "engagement":
      return f.pct >= 0.65 ? "Strong VDP engagement" : "Weak VDP engagement";
    case "historical":
      return f.pct >= 0.65 ? "Similar units sold quickly" : "Similar units slow to sell";
    case "freshness":
      return f.pct >= 1
        ? "Fresh arrival bonus active"
        : f.pct >= 0.6
          ? "Still fresh inventory"
          : "No longer fresh";
  }
}
