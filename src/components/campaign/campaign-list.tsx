import { useState } from "react";
import {
  Search,
  Filter,
  Plus,
  Mail,
  MessageSquare,
  Sparkles,
  X,
  LayoutGrid,
  Play,
  Clock,
  CheckCircle2,
  Layers,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";
import type { Campaign, CampaignStatus } from "./campaign-data";
import type { StatusKey, KindKey } from "./campaign-filter-rail";

const STATUS_OPTIONS: { key: StatusKey; label: string; icon: typeof LayoutGrid }[] = [
  { key: "all", label: "All", icon: LayoutGrid },
  { key: "running", label: "Running", icon: Play },
  { key: "scheduled", label: "Scheduled", icon: Clock },
  { key: "completed", label: "Completed", icon: CheckCircle2 },
];

const KIND_OPTIONS: { key: NonNullable<KindKey>; label: string; icon: typeof Mail }[] = [
  { key: "email", label: "Email", icon: Mail },
  { key: "sms", label: "Text", icon: MessageSquare },
  { key: "both", label: "Multi", icon: Layers },
];

function StatusDot({ status }: { status: CampaignStatus }) {
  const map: Record<CampaignStatus, string> = {
    completed: "bg-success",
    running: "bg-ai",
    scheduled: "bg-warning",
  };
  return <span className={`h-2 w-2 shrink-0 rounded-full ${map[status]}`} />;
}

function ChannelChip({ kind }: { kind: Campaign["kind"] }) {
  if (kind === "sms") {
    return (
      <StatusBadge tone="positive" className="gap-0.5 px-1.5 text-[10px]">
        <MessageSquare className="h-2.5 w-2.5" /> SMS
      </StatusBadge>
    );
  }
  if (kind === "email") {
    return (
      <StatusBadge tone="ai" className="gap-0.5 px-1.5 text-[10px]">
        <Mail className="h-2.5 w-2.5" /> Email
      </StatusBadge>
    );
  }
  return (
    <StatusBadge tone="warning" className="gap-0.5 px-1.5 text-[10px]">
      <Sparkles className="h-2.5 w-2.5" /> Multi
    </StatusBadge>
  );
}

export function CampaignList({
  campaigns,
  selectedId,
  onSelect,
  onCreate,
  status,
  onStatus,
  kind,
  onKind,
}: {
  campaigns: Campaign[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  status: StatusKey;
  onStatus: (s: StatusKey) => void;
  kind: KindKey;
  onKind: (k: KindKey) => void;
}) {
  const [q, setQ] = useState("");

  const filtered = campaigns.filter((c) => {
    if (q && !c.name.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  const activeCount = (status !== "all" ? 1 : 0) + (kind ? 1 : 0);
  const hasFilters = activeCount > 0 || q.length > 0;
  const clearAll = () => {
    onStatus("all");
    onKind(null);
    setQ("");
  };

  const statusLabel = STATUS_OPTIONS.find((s) => s.key === status)?.label;
  const kindLabel = KIND_OPTIONS.find((k) => k.key === kind)?.label;

  return (
    <div className="relative flex h-full w-[340px] shrink-0 flex-col border-r border-panel-border bg-panel">
      <div className="px-3 pb-2 pt-3">
        <div className="flex items-center gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm shadow-sm">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              type="text"
              placeholder="Search campaigns"
              className="min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
            />
          </div>
          <CampaignFilterPopover
            status={status}
            onStatus={onStatus}
            kind={kind}
            onKind={onKind}
            activeCount={activeCount}
            hasFilters={hasFilters}
            onClear={clearAll}
          />
        </div>

        {(status !== "all" || kind) && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5 pr-1">
            {status !== "all" && statusLabel && (
              <ActivePill label={statusLabel} onRemove={() => onStatus("all")} />
            )}
            {kind && kindLabel && <ActivePill label={kindLabel} onRemove={() => onKind(null)} />}
            <button
              onClick={clearAll}
              className="ml-auto text-[10.5px] font-medium text-muted-foreground hover:text-foreground"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
        {filtered.length === 0 && (
          <div className="px-3 py-8 text-center text-xs text-muted-foreground">
            No campaigns match this filter.
          </div>
        )}
        {filtered.map((c) => {
          const totalContacts = (c.sms?.totalContacts ?? 0) + (c.email?.totalContacts ?? 0);
          const totalResponses = (c.sms?.leadResponses ?? 0) + (c.email?.leadResponses ?? 0);
          return (
            <button
              key={c.id}
              onClick={() => onSelect(c.id)}
              className={`mb-1 w-full rounded-lg border px-3 py-2.5 text-left transition-all ${
                selectedId === c.id
                  ? "border-ai/40 bg-card shadow-sm"
                  : "border-border bg-card hover:shadow-sm"
              }`}
            >
              <div className="flex items-start gap-2.5">
                <StatusDot status={c.status} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium text-foreground">{c.name}</span>
                    <span className="num shrink-0 text-[11px] text-muted-foreground">
                      {c.createdAt}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs capitalize text-muted-foreground">
                    {c.status} · {totalContacts} contacts · {totalResponses} replies
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <ChannelChip kind={c.kind} />
                    {c.status === "completed" && (
                      <StatusBadge tone="positive" className="gap-0.5 px-1.5 text-[10px]">
                        <CheckCircle2 className="h-2.5 w-2.5" /> Completed
                      </StatusBadge>
                    )}
                    {c.status === "scheduled" && (
                      <StatusBadge tone="warning" className="gap-0.5 px-1.5 text-[10px]">
                        <Clock className="h-2.5 w-2.5" /> {c.scheduledDate ?? "Scheduled"}
                      </StatusBadge>
                    )}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <button
        onClick={onCreate}
        className="absolute bottom-4 right-4 flex h-12 w-12 items-center justify-center rounded-full bg-ai text-ai-foreground shadow-elevated transition-shadow hover:shadow-glow"
      >
        <Plus className="h-5 w-5" />
      </button>
    </div>
  );
}

function CampaignFilterPopover({
  status,
  onStatus,
  kind,
  onKind,
  activeCount,
  hasFilters,
  onClear,
}: {
  status: StatusKey;
  onStatus: (s: StatusKey) => void;
  kind: KindKey;
  onKind: (k: KindKey) => void;
  activeCount: number;
  hasFilters: boolean;
  onClear: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className={cn(
            "relative shrink-0 flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors",
            activeCount > 0
              ? "border-ai bg-ai-soft text-ai"
              : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <Filter className="h-3.5 w-3.5" />
          Filter
          {activeCount > 0 && (
            <span className="ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ai px-1 text-[10px] font-semibold text-ai-foreground tabular-nums">
              {activeCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={6} className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Filters
          </span>
          {hasFilters && (
            <button
              onClick={onClear}
              className="text-[11px] font-medium text-muted-foreground hover:text-foreground"
            >
              Reset
            </button>
          )}
        </div>

        <div className="max-h-[480px] overflow-y-auto">
          <FilterGroup label="Status">
            <div className="grid grid-cols-3 gap-1">
              {STATUS_OPTIONS.map((s) => (
                <FilterOption
                  key={s.key}
                  active={status === s.key}
                  onClick={() => onStatus(s.key)}
                  icon={<s.icon className="h-3 w-3" />}
                >
                  {s.label}
                </FilterOption>
              ))}
            </div>
          </FilterGroup>

          <FilterGroup label="Channel">
            <div className="grid grid-cols-3 gap-1">
              {KIND_OPTIONS.map((k) => (
                <FilterOption
                  key={k.key}
                  active={kind === k.key}
                  onClick={() => onKind(kind === k.key ? null : k.key)}
                  icon={<k.icon className="h-3 w-3" />}
                >
                  {k.label}
                </FilterOption>
              ))}
            </div>
          </FilterGroup>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border px-4 py-2.5">
          <button
            onClick={() => setOpen(false)}
            className="rounded-full bg-foreground px-3.5 py-1 text-[12px] font-medium text-background hover:opacity-90"
          >
            Apply
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-border px-4 py-3 last:border-b-0">
      <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </div>
      {children}
    </div>
  );
}

function FilterOption({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center gap-1 rounded-md border px-2 py-1.5 text-[11.5px] font-medium transition-colors",
        active
          ? "border-ai bg-ai-soft text-ai"
          : "border-border bg-card text-foreground hover:bg-muted",
      )}
    >
      {icon}
      <span className="truncate">{children}</span>
    </button>
  );
}

function ActivePill({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-ai-soft px-2 py-0.5 text-[10.5px] font-medium text-ai">
      {label}
      <button
        onClick={onRemove}
        className="h-5 w-5 flex items-center justify-center rounded-full hover:bg-ai/15"
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}
