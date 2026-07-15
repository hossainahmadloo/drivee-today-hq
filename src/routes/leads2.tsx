import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  Columns3,
  Filter,
  LayoutList,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  Search,
  X,
  Zap,
} from "lucide-react";
import { ActionButton } from "@/components/leads2/action-button";
import { Button } from "@/components/ui/button";
import { Panel, PanelCard } from "@/components/ui/panel";
import { Lead2Drawer, type Lead2PreStage } from "@/components/leads2/lead-drawer";
import { ScoreRingWithPopover } from "@/components/leads2/score-ring";
import { SegmentChip } from "@/components/leads2/segment-chip";
import { StatusPill } from "@/components/leads2/status-pill";
import { AssignPopover } from "@/components/leads2/assign-popover";
import { BulkAssignModal } from "@/components/leads2/bulk-assign-modal";
import {
  CURRENT_ADMIN,
  CURRENT_SALESPERSON,
  getLeadsForUser,
  lead2SegmentMeta,
  leads2,
  timeAgo,
  type AppRole2,
  type Lead2,
  type Lead2Channel,
  type Lead2SegmentKey,
  type Lead2Status,
  type Salesperson,
} from "@/lib/leads2-data";

export const Route = createFileRoute("/leads2")({
  head: () => ({
    meta: [
      { title: "Leads2 — Drivee AI" },
      { name: "description", content: "Redesigned AI-ranked leads workspace." },
    ],
  }),
  component: Leads2Page,
});

type SortKey = "score" | "lead" | "vehicle" | "status" | "assigned" | "lastActivity";
type SortState = { key: SortKey; direction: "asc" | "desc" };

const CHANNEL_ICON: Record<Lead2Channel, typeof MessageSquare> = {
  sms: MessageSquare,
  email: Mail,
  phone: Phone,
  web: Search,
};

const STATUS_ORDER: Record<Lead2Status, number> = {
  New: 1,
  Working: 2,
  Negotiating: 3,
  "Appt Set": 4,
  Showed: 5,
  Sold: 6,
  Lost: 7,
};

function Leads2Page() {
  const [role, setRole] = useState<AppRole2>("admin");
  const [segment, setSegment] = useState<Lead2SegmentKey | "all">("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortState>({ key: "score", direction: "desc" });
  const [selectedLead, setSelectedLead] = useState<Lead2 | null>(null);
  const [preStage, setPreStage] = useState<Lead2PreStage>(null);
  const [freshAt, setFreshAt] = useState<Date | null>(null);
  const [assignOverrides, setAssignOverrides] = useState<
    Record<string, { id: string; name: string }>
  >({});
  const [flashIds, setFlashIds] = useState<Set<string>>(new Set());
  const [view, setView] = useState<"list" | "pipeline">("list");
  const [bulkOpen, setBulkOpen] = useState(false);

  useEffect(() => {
    setFreshAt(new Date());
    const id = window.setInterval(() => setFreshAt(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const user = role === "admin" ? CURRENT_ADMIN : CURRENT_SALESPERSON;
  const allLeads = useMemo<Lead2[]>(() => {
    return leads2.map((l) => {
      const o = assignOverrides[l.id];
      if (!o) return l;
      const segments = l.segments.filter((s) => s !== "unassigned");
      return {
        ...l,
        assignedSalespersonId: o.id,
        assignedSalespersonName: o.name,
        segments,
      };
    });
  }, [assignOverrides]);
  const roleLeads = useMemo(() => getLeadsForUser(user, allLeads), [user, allLeads]);

  const segmentCounts = useMemo(() => {
    const counts: Record<Lead2SegmentKey | "all", number> = {
      all: roleLeads.length,
      unassigned: 0,
      slipping: 0,
      unconfirmed: 0,
      "pre-qualified": 0,
      "trade-in": 0,
    };
    roleLeads.forEach((lead) => lead.segments.forEach((key) => counts[key]++));
    return counts;
  }, [roleLeads]);

  const filteredLeads = useMemo(() => {
    const query = search.trim().toLowerCase();
    return roleLeads
      .filter((lead) => segment === "all" || lead.segments.includes(segment))
      .filter((lead) => {
        if (!query) return true;
        return [
          lead.customerName,
          lead.vehicleName,
          lead.vehicleTrim,
          lead.status,
          lead.assignedSalespersonName ?? "",
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);
      })
      .sort((a, b) => compareLeads(a, b, sort));
  }, [roleLeads, segment, search, sort]);

  const newSinceMorning = roleLeads.filter(
    (lead) => lead.status === "New" || lead.hasInboundMessage,
  ).length;
  const unassignedLeads = useMemo(
    () => roleLeads.filter((l) => !l.assignedSalespersonId),
    [roleLeads],
  );

  const flash = (ids: string[]) => {
    setFlashIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.add(id));
      return next;
    });
    window.setTimeout(() => {
      setFlashIds((prev) => {
        const next = new Set(prev);
        ids.forEach((id) => next.delete(id));
        return next;
      });
    }, 600);
  };

  const handleAssign = (lead: Lead2, sp: Salesperson) => {
    const wasAssigned = !!lead.assignedSalespersonId;
    const fromName = lead.assignedSalespersonName;
    setAssignOverrides((prev) => ({ ...prev, [lead.id]: { id: sp.id, name: sp.name } }));
    flash([lead.id]);
    if (wasAssigned && fromName && fromName !== sp.name) {
      toast.success(`${lead.customerName} moved to ${sp.name}`);
    } else {
      toast.success(`${lead.customerName} assigned to ${sp.name}`);
    }
  };

  const handleBulkConfirm = (assignments: { lead: Lead2; salesperson: Salesperson }[]) => {
    setAssignOverrides((prev) => {
      const next = { ...prev };
      assignments.forEach(({ lead, salesperson }) => {
        next[lead.id] = { id: salesperson.id, name: salesperson.name };
      });
      return next;
    });
    flash(assignments.map((a) => a.lead.id));
    setBulkOpen(false);
    if (segment === "unassigned") {
      window.setTimeout(() => setSegment("all"), 200);
    }
    toast.success(`${assignments.length} leads assigned`);
  };

  const handleSort = (key: SortKey) => {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === "desc" ? "asc" : "desc",
    }));
  };

  const openDrawer = (lead: Lead2, stage: Lead2PreStage = null) => {
    setSelectedLead(lead);
    setPreStage(stage);
  };

  return (
    <main className="mx-auto max-w-[1400px] px-6 py-7">
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Leads <span className="text-muted-foreground">· {filteredLeads.length}</span>
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Updated{" "}
            {freshAt ? freshAt.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "—"}{" "}
            · {newSinceMorning} new since this morning
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search leads"
              className="h-9 w-64 rounded-md border border-border bg-background pl-8 pr-3 text-sm text-foreground outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
            />
          </div>
          <div className="inline-flex h-9 items-center rounded-md border border-border bg-background p-0.5">
            <button
              onClick={() => setView("list")}
              className={`inline-flex h-7 items-center gap-1 rounded px-2 text-xs transition ${
                view === "list"
                  ? "bg-muted font-semibold text-foreground"
                  : "font-medium text-muted-foreground"
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" /> List
            </button>
            <button
              onClick={() => setView("pipeline")}
              className={`inline-flex h-7 items-center gap-1 rounded px-2 text-xs transition ${
                view === "pipeline"
                  ? "bg-muted font-semibold text-foreground"
                  : "font-medium text-muted-foreground"
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" /> Pipeline
            </button>
          </div>
          <Button variant="outline" size="sm" className="h-9 px-3">
            <Filter className="h-3.5 w-3.5" /> Filters
          </Button>
          <Button size="sm" className="h-9 px-3">
            <Plus className="h-3.5 w-3.5" /> New
          </Button>
        </div>
      </section>

      <section className="mt-5 flex items-center justify-between gap-3">
        <div className="flex min-w-0 gap-2 overflow-x-auto pb-1">
          {lead2SegmentMeta
            .filter((meta) => role === "admin" || !meta.adminOnly)
            .map((meta) => (
              <SegmentChip
                key={meta.key}
                meta={meta}
                count={segmentCounts[meta.key]}
                active={segment === meta.key}
                onClick={() => setSegment(meta.key)}
              />
            ))}
        </div>
        <div className="shrink-0 rounded-md border border-border bg-background p-0.5">
          {(["admin", "salesperson"] as AppRole2[]).map((nextRole) => (
            <button
              key={nextRole}
              onClick={() => {
                setRole(nextRole);
                setSegment("all");
              }}
              className={`rounded px-2.5 py-1 text-xs font-medium capitalize transition ${
                role === nextRole
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {nextRole}
            </button>
          ))}
        </div>
      </section>

      {role === "admin" &&
        segment === "unassigned" &&
        unassignedLeads.length > 0 &&
        view === "list" && (
          <section className="mt-4 flex items-center justify-end gap-2">
            <div className="text-right">
              <button
                onClick={() => setBulkOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md bg-ai px-3 py-1.5 text-xs font-medium text-ai-foreground transition hover:bg-ai/90"
              >
                <Zap className="h-3 w-3" /> Assign all {unassignedLeads.length} unassigned →
              </button>
              <div className="mt-1 text-[11px] text-muted-foreground">
                Using round-robin ·{" "}
                <button
                  onClick={() => console.log("Configure assignment strategy")}
                  className="underline-offset-2 hover:underline"
                >
                  Configure →
                </button>
              </div>
            </div>
          </section>
        )}

      {view === "pipeline" ? (
        <Panel title="Pipeline" className="mt-5">
          <PanelCard className="flex h-72 items-center justify-center text-sm text-muted-foreground">
            Pipeline view — coming soon
          </PanelCard>
        </Panel>
      ) : (
        <Panel title="Lead list" count={filteredLeads.length} className="mt-5">
          <PanelCard className="overflow-hidden p-0">
            <div
              className={`grid items-center gap-3 border-b border-border bg-muted/40 px-4 py-2 text-[11px] font-semibold uppercase text-muted-foreground ${
                role === "admin"
                  ? "grid-cols-[72px_minmax(220px,1.4fr)_minmax(180px,1fr)_120px_150px_150px_140px]"
                  : "grid-cols-[72px_minmax(240px,1.5fr)_minmax(190px,1fr)_120px_150px_140px]"
              }`}
            >
              <SortHeader label="Score" sortKey="score" activeSort={sort} onSort={handleSort} />
              <SortHeader label="Lead" sortKey="lead" activeSort={sort} onSort={handleSort} />
              <SortHeader label="Vehicle" sortKey="vehicle" activeSort={sort} onSort={handleSort} />
              <SortHeader label="Status" sortKey="status" activeSort={sort} onSort={handleSort} />
              {role === "admin" && (
                <SortHeader
                  label="Assigned To"
                  sortKey="assigned"
                  activeSort={sort}
                  onSort={handleSort}
                />
              )}
              <SortHeader
                label="Last Activity"
                sortKey="lastActivity"
                activeSort={sort}
                onSort={handleSort}
              />
              <div>Action</div>
            </div>

            <AnimatePresence mode="popLayout">
              {filteredLeads.length ? (
                filteredLeads.map((lead) => (
                  <LeadRow
                    key={lead.id}
                    lead={lead}
                    showAssigned={role === "admin"}
                    isAdmin={role === "admin"}
                    flash={flashIds.has(lead.id)}
                    onOpen={() => openDrawer(lead)}
                    onAction={(stage) => openDrawer(lead, stage)}
                    onAssign={handleAssign}
                  />
                ))
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="px-6 py-14 text-center"
                >
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <X className="h-4 w-4" />
                  </div>
                  <h2 className="mt-3 text-sm font-semibold text-foreground">No leads found</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Try another segment or search term.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </PanelCard>
        </Panel>
      )}

      <Lead2Drawer lead={selectedLead} preStage={preStage} onClose={() => setSelectedLead(null)} />

      <BulkAssignModal
        open={bulkOpen}
        onOpenChange={setBulkOpen}
        unassigned={unassignedLeads}
        onConfirm={handleBulkConfirm}
      />
    </main>
  );
}

function LeadRow({
  lead,
  showAssigned,
  isAdmin,
  flash,
  onOpen,
  onAction,
  onAssign,
}: {
  lead: Lead2;
  showAssigned: boolean;
  isAdmin: boolean;
  flash: boolean;
  onOpen: () => void;
  onAction: (stage: NonNullable<Lead2PreStage>) => void;
  onAssign: (lead: Lead2, sp: Salesperson) => void;
}) {
  const ChannelIcon = CHANNEL_ICON[lead.lastActivityChannel];

  return (
    <motion.button
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{
        opacity: 1,
        y: 0,
        backgroundColor: flash ? "rgba(168, 85, 247, 0.18)" : "rgba(168, 85, 247, 0)",
      }}
      transition={{ backgroundColor: { duration: 0.6 } }}
      exit={{ opacity: 0, y: -8 }}
      onClick={onOpen}
      className={`grid w-full items-center gap-3 border-b border-border/70 px-4 py-3 text-left transition hover:bg-muted/40 last:border-b-0 ${
        showAssigned
          ? "grid-cols-[72px_minmax(220px,1.4fr)_minmax(180px,1fr)_120px_150px_150px_140px]"
          : "grid-cols-[72px_minmax(240px,1.5fr)_minmax(190px,1fr)_120px_150px_140px]"
      }`}
    >
      <div className="flex items-center">
        <ScoreRingWithPopover lead={lead} />
      </div>
      <div className="min-w-0">
        <div className="truncate text-sm font-semibold text-foreground">{lead.customerName}</div>
        <div className="mt-1 flex flex-wrap gap-1">
          {lead.aiInsights.slice(0, 3).map((insight) => (
            <span
              key={insight}
              className="rounded-full bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground"
            >
              {insight}
            </span>
          ))}
        </div>
      </div>
      <div className="min-w-0">
        <div className="truncate text-sm font-medium text-foreground">{lead.vehicleName}</div>
        <div className="truncate text-xs text-muted-foreground">
          {lead.vehicleTrim} · ${lead.vehiclePrice.toLocaleString()}
        </div>
      </div>
      <StatusPill status={lead.status} />
      {showAssigned && (
        <div className="truncate text-sm">
          {isAdmin ? (
            <AssignPopover
              lead={lead}
              onAssign={onAssign}
              trigger={
                <span
                  role="button"
                  className={
                    lead.assignedSalespersonName
                      ? "cursor-pointer text-foreground hover:underline"
                      : "cursor-pointer font-medium text-ai hover:underline"
                  }
                >
                  {lead.assignedSalespersonName ?? "+ Assign"}
                </span>
              }
            />
          ) : (
            <span className="text-foreground">{lead.assignedSalespersonName ?? "Unassigned"}</span>
          )}
        </div>
      )}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <ChannelIcon className="h-3.5 w-3.5" />
        <span>{timeAgo(lead.lastActivityAt)}</span>
      </div>
      <div className="min-h-7">
        <span onClick={(e) => e.stopPropagation()}>
          <ActionButton lead={lead} onAction={(_, stage) => onAction(stage)} />
        </span>
      </div>
    </motion.button>
  );
}

function SortHeader({
  label,
  sortKey,
  activeSort,
  onSort,
}: {
  label: string;
  sortKey: SortKey;
  activeSort: SortState;
  onSort: (key: SortKey) => void;
}) {
  const active = activeSort.key === sortKey;
  return (
    <button
      onClick={() => onSort(sortKey)}
      className="inline-flex items-center gap-1 text-left transition hover:text-foreground"
    >
      <span>{label}</span>
      {active &&
        (activeSort.direction === "desc" ? (
          <ArrowDown className="h-3 w-3" />
        ) : (
          <ArrowUp className="h-3 w-3" />
        ))}
    </button>
  );
}

function compareLeads(a: Lead2, b: Lead2, sort: SortState) {
  const direction = sort.direction === "asc" ? 1 : -1;
  const value = (() => {
    switch (sort.key) {
      case "score":
        return a.score - b.score;
      case "lead":
        return a.customerName.localeCompare(b.customerName);
      case "vehicle":
        return a.vehicleName.localeCompare(b.vehicleName);
      case "status":
        return STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      case "assigned":
        return (a.assignedSalespersonName ?? "Unassigned").localeCompare(
          b.assignedSalespersonName ?? "Unassigned",
        );
      case "lastActivity":
        return a.lastActivityAt.getTime() - b.lastActivityAt.getTime();
      default:
        return 0;
    }
  })();
  return value * direction;
}
