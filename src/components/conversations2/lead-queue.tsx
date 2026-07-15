import { useState } from "react";
import {
  Search,
  SlidersHorizontal,
  Sparkles,
  Flame,
  Sun,
  Leaf,
  Snowflake,
  Inbox,
  Star,
  Clock,
  User,
  Handshake,
  X,
  PhoneCall,
  CalendarCheck,
  ArrowLeftRight,
  CheckSquare,
  Phone,
  Bot,
  UserCheck,
  UserX,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  type FilterState,
  initialFilterState,
  type TempFilter,
  type CallFilter,
  countExtraFilters,
} from "./filter-rail";

export type OwnershipState = "AI Owned" | "Human Owned" | "Handoff";
export type FunnelStage = "Fresh" | "Contacted" | "Engaged" | "Hot" | "Appt" | "Sold";
export type Attention = "none" | "handoff" | "awaiting-human";

export type LeadQualifiers = {
  financeApp: boolean;
  location: "in-state" | "out-of-state";
  credit: "good" | "bad" | "unknown";
  downPayment: number;
  tradeIn: boolean;
};

export interface Lead2Conv {
  id: string;
  name: string;
  vehicle: string;
  ownership: OwnershipState;
  stage: FunnelStage;
  lastActivity: string;
  attention: Attention;
  priority: number;
  unread?: number;
  callbackRequested?: boolean;
  assistantRequest?: boolean;
  apptBooked?: boolean;
  tradeIn?: boolean;
  hasTask?: boolean;
  inCall?: "ai" | "human" | null;
  assigned?: boolean;
  qualifiers?: LeadQualifiers;
  /** Chat-widget presence — true if the visitor is currently online on the website */
  chatWidgetOnline?: boolean;
  /** Mocked relative last-seen for offline widget visitors */
  chatWidgetLastSeen?: string;
}

export const mockLeads: Lead2Conv[] = [
  {
    id: "1",
    name: "Bradford Mack",
    vehicle: "2024 Mercedes-Benz Sprinter 2500",
    ownership: "Human Owned",
    stage: "Hot",
    lastActivity: "2 min",
    attention: "awaiting-human",
    priority: 100,
    unread: 3,
    callbackRequested: true,
    apptBooked: true,
    tradeIn: true,
    assigned: true,
    chatWidgetOnline: false,
    chatWidgetLastSeen: "2h ago",
    qualifiers: {
      financeApp: true,
      location: "in-state",
      credit: "good",
      downPayment: 5000,
      tradeIn: true,
    },
  },
  {
    id: "2",
    name: "Lauren Bird",
    vehicle: "2024 BMW X5 xDrive40i",
    ownership: "Human Owned",
    stage: "Appt",
    lastActivity: "8 min",
    attention: "awaiting-human",
    priority: 92,
    unread: 2,
    apptBooked: true,
    assigned: true,
    inCall: "human",
    qualifiers: {
      financeApp: true,
      location: "in-state",
      credit: "good",
      downPayment: 10000,
      tradeIn: false,
    },
  },
  {
    id: "3",
    name: "Hendrick Cullari",
    vehicle: "2025 Honda Accord Sport",
    ownership: "Handoff",
    stage: "Hot",
    lastActivity: "14 min",
    attention: "handoff",
    priority: 88,
    unread: 5,
    assistantRequest: true,
    hasTask: true,
    tradeIn: true,
    chatWidgetOnline: true,
    qualifiers: {
      financeApp: false,
      location: "out-of-state",
      credit: "bad",
      downPayment: 2000,
      tradeIn: true,
    },
  },
  {
    id: "4",
    name: "Patricio Rodriguez",
    vehicle: "2020 Toyota Tacoma 4WD",
    ownership: "Human Owned",
    stage: "Engaged",
    lastActivity: "31 min",
    attention: "none",
    priority: 70,
    unread: 1,
    callbackRequested: true,
    assigned: true,
    chatWidgetOnline: false,
    chatWidgetLastSeen: "2h ago",
    qualifiers: {
      financeApp: true,
      location: "in-state",
      credit: "unknown",
      downPayment: 3500,
      tradeIn: false,
    },
  },
  {
    id: "5",
    name: "Schaff Santos",
    vehicle: "2020 Honda Accord Sedan",
    ownership: "AI Owned",
    stage: "Contacted",
    lastActivity: "42 min",
    attention: "none",
    priority: 60,
    inCall: "ai",
    chatWidgetOnline: true,
    qualifiers: {
      financeApp: false,
      location: "out-of-state",
      credit: "unknown",
      downPayment: 0,
      tradeIn: false,
    },
  },
  {
    id: "6",
    name: "Jerome Perry",
    vehicle: "2019 Ford Transit Cargo Van",
    ownership: "AI Owned",
    stage: "Engaged",
    lastActivity: "1 hr",
    attention: "none",
    priority: 45,
    unread: 4,
    assistantRequest: true,
    qualifiers: {
      financeApp: false,
      location: "in-state",
      credit: "good",
      downPayment: 7500,
      tradeIn: false,
    },
  },
  {
    id: "7",
    name: "Robert Deal",
    vehicle: "2025 Honda Accord EX-L",
    ownership: "AI Owned",
    stage: "Contacted",
    lastActivity: "2 hr",
    attention: "none",
    priority: 32,
    hasTask: true,
    qualifiers: {
      financeApp: false,
      location: "in-state",
      credit: "unknown",
      downPayment: 0,
      tradeIn: false,
    },
  },
  {
    id: "8",
    name: "Ana Jimenez",
    vehicle: "2023 Toyota RAV4 Hybrid",
    ownership: "AI Owned",
    stage: "Fresh",
    lastActivity: "3 hr",
    attention: "none",
    priority: 24,
    unread: 2,
    qualifiers: {
      financeApp: false,
      location: "in-state",
      credit: "unknown",
      downPayment: 1500,
      tradeIn: false,
    },
  },
  {
    id: "9",
    name: "Alex Smith",
    vehicle: "2025 Honda Accord Touring",
    ownership: "AI Owned",
    stage: "Fresh",
    lastActivity: "5 hr",
    attention: "none",
    priority: 18,
    tradeIn: true,
    qualifiers: {
      financeApp: false,
      location: "out-of-state",
      credit: "good",
      downPayment: 4000,
      tradeIn: true,
    },
  },
  {
    id: "10",
    name: "Diego Ramos",
    vehicle: "2024 Ford F-150 Lariat",
    ownership: "AI Owned",
    stage: "Contacted",
    lastActivity: "1 day",
    attention: "none",
    priority: 10,
    qualifiers: {
      financeApp: false,
      location: "in-state",
      credit: "unknown",
      downPayment: 0,
      tradeIn: false,
    },
  },
];

const ownershipStyles: Record<OwnershipState, string> = {
  "AI Owned": "bg-ai-soft text-ai",
  "Human Owned": "bg-muted text-foreground",
  Handoff: "bg-destructive/15 text-destructive",
};

function TempIcon({ stage }: { stage: FunnelStage }) {
  if (stage === "Hot")
    return <Flame className="h-[18px] w-[18px] shrink-0 text-destructive" strokeWidth={2} />;
  if (stage === "Engaged" || stage === "Contacted" || stage === "Appt")
    return <Sun className="h-[18px] w-[18px] shrink-0 text-warning" strokeWidth={2} />;
  if (stage === "Fresh")
    return <Leaf className="h-[18px] w-[18px] shrink-0 text-success" strokeWidth={2} />;
  return <Snowflake className="h-[18px] w-[18px] shrink-0 text-muted-foreground" strokeWidth={2} />;
}

const tabs = ["Conversations", "Leads", "AI Power Follow"] as const;
type Tab = (typeof tabs)[number];

// ----- Activity badges -----

function TextBadge({
  Icon,
  label,
  tone,
  compact,
}: {
  Icon: typeof Flame;
  label: string;
  tone: StatusTone;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <StatusBadge
            tone={tone}
            aria-label={label}
            className="h-4 w-4 justify-center rounded p-0"
          >
            <Icon className="h-2.5 w-2.5" />
          </StatusBadge>
        </TooltipTrigger>
        <TooltipContent side="top" className="text-xs">
          {label}
        </TooltipContent>
      </Tooltip>
    );
  }
  return (
    <StatusBadge tone={tone} className="gap-0.5 px-1.5 text-[10px]">
      <Icon className="h-2.5 w-2.5" />
      {label}
    </StatusBadge>
  );
}

function LeadActivityBadges({ lead, expanded }: { lead: Lead2Conv; expanded?: boolean }) {
  const items: React.ReactNode[] = [];
  if (lead.callbackRequested)
    items.push(
      <TextBadge key="cb" Icon={PhoneCall} label="Callback" tone="warning" compact={!expanded} />,
    );
  if (lead.assistantRequest)
    items.push(
      <TextBadge key="ar" Icon={Sparkles} label="Assistant" tone="ai" compact={!expanded} />,
    );
  if (lead.apptBooked)
    items.push(
      <TextBadge
        key="ap"
        Icon={CalendarCheck}
        label="Appt booked"
        tone="positive"
        compact={!expanded}
      />,
    );
  if (lead.tradeIn)
    items.push(
      <TextBadge
        key="ti"
        Icon={ArrowLeftRight}
        label="Trade-in"
        tone="neutral"
        compact={!expanded}
      />,
    );
  if (lead.hasTask)
    items.push(
      <TextBadge key="tk" Icon={CheckSquare} label="Task" tone="neutral" compact={!expanded} />,
    );
  return (
    <div className="mt-1 flex h-[18px] gap-1 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {items}
    </div>
  );
}

// ----- Active filter chips -----

type ChipItem = { key: string; label: string; onRemove: () => void };

function buildActiveChips(f: FilterState, apply: (n: FilterState) => void): ChipItem[] {
  const out: ChipItem[] = [];
  if (f.personal === "starred")
    out.push({ key: "starred", label: "Starred", onRemove: () => apply({ ...f, personal: null }) });
  if (f.personal === "recent")
    out.push({ key: "recent", label: "Recent", onRemove: () => apply({ ...f, personal: null }) });
  if (f.owner === "ai")
    out.push({ key: "owner-ai", label: "AI Owned", onRemove: () => apply({ ...f, owner: null }) });
  if (f.owner === "human")
    out.push({
      key: "owner-human",
      label: "Human Owned",
      onRemove: () => apply({ ...f, owner: null }),
    });
  if (f.owner === "handoff")
    out.push({
      key: "owner-handoff",
      label: "Handoff",
      onRemove: () => apply({ ...f, owner: null }),
    });
  const a = f.activity ?? {};
  const setA = (patch: Partial<typeof a>) => apply({ ...f, activity: { ...a, ...patch } });
  if (a.callback)
    out.push({ key: "callback", label: "Callback", onRemove: () => setA({ callback: false }) });
  if (a.assistant)
    out.push({ key: "assistant", label: "Assistant", onRemove: () => setA({ assistant: false }) });
  if (a.appt)
    out.push({ key: "appt", label: "Appt booked", onRemove: () => setA({ appt: false }) });
  if (a.tradeIn)
    out.push({ key: "tradeIn", label: "Trade-in", onRemove: () => setA({ tradeIn: false }) });
  if (a.task) out.push({ key: "task", label: "Task", onRemove: () => setA({ task: false }) });
  if (a.assigned)
    out.push({ key: "assigned", label: "Assigned", onRemove: () => setA({ assigned: false }) });
  if (a.call === "ai")
    out.push({ key: "call-ai", label: "AI Call", onRemove: () => setA({ call: null }) });
  if (a.call === "human")
    out.push({ key: "call-human", label: "Call", onRemove: () => setA({ call: null }) });
  return out;
}

function ActiveFilterChips({ chips }: { chips: ChipItem[] }) {
  if (chips.length === 0) return null;
  return (
    <div className="relative px-3 pt-2">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {chips.map((c) => (
          <span
            key={c.key}
            className="inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full border border-ai/40 bg-ai-soft px-2 text-[11px] font-medium text-ai"
          >
            {c.label}
            <button
              onClick={c.onRemove}
              aria-label={`Remove ${c.label} filter`}
              className="flex h-3.5 w-3.5 items-center justify-center rounded-full hover:bg-ai/20"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute right-0 top-0 h-full w-3 bg-gradient-to-l from-panel to-transparent" />
    </div>
  );
}

export function LeadQueue({
  selectedId,
  onSelect,
  leads = mockLeads,
  filters,
  setFilters,
  collapsed = false,
  onToggleCollapsed,
}: {
  selectedId: string;
  onSelect: (id: string) => void;
  leads?: Lead2Conv[];
  filters?: FilterState;
  setFilters?: (f: FilterState) => void;
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
}) {
  const [tab, setTab] = useState<Tab>("Conversations");
  const sorted = [...leads].sort((a, b) => b.priority - a.priority);
  const f = filters ?? initialFilterState;
  const apply = (next: FilterState) => setFilters?.(next);
  const a = f.activity ?? {};
  const setA = (patch: Partial<typeof a>) => apply({ ...f, activity: { ...a, ...patch } });

  const tempPills: { key: TempFilter; label: string; Icon: typeof Flame; color: string }[] = [
    { key: null, label: "All", Icon: Inbox, color: "text-muted-foreground" },
    { key: "hot", label: "Hot", Icon: Flame, color: "text-destructive" },
    { key: "engaged", label: "Engaged", Icon: Sun, color: "text-warning" },
    { key: "fresh", label: "Fresh", Icon: Leaf, color: "text-success" },
    { key: "cold", label: "Cold", Icon: Snowflake, color: "text-muted-foreground" },
  ];

  const extraFilterCount = countExtraFilters(f);
  const chips = buildActiveChips(f, apply);

  return (
    <TooltipProvider delayDuration={200}>
      <div
        className={`hidden h-full shrink-0 overflow-hidden border-r border-panel-border bg-panel transition-[width] duration-300 ease-out sm:flex ${
          collapsed
            ? "w-10"
            : "w-[var(--rail-queue)] xl:w-[var(--rail-queue-xl)] 2xl:w-[var(--rail-queue-2xl)]"
        }`}
      >
        {collapsed && (
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-label="Show lead queue"
            className="flex h-full w-full flex-col items-center gap-2 py-3 text-muted-foreground hover:text-foreground"
          >
            <PanelLeftOpen className="h-3.5 w-3.5" />
            <span className="rotate-180 text-[10px] font-semibold uppercase tracking-wider [writing-mode:vertical-rl]">
              Queue
            </span>
          </button>
        )}
        <div
          className={`h-full w-[var(--rail-queue)] flex-col xl:w-[var(--rail-queue-xl)] 2xl:w-[var(--rail-queue-2xl)] ${collapsed ? "hidden" : "flex"}`}
        >
          {/* Search + filter button */}
          <div className="flex items-center gap-2 px-3 pt-3">
            <div className="flex flex-1 items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 shadow-sm">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search VIN, phone, name, email"
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
              />
            </div>
            <Popover>
              <PopoverTrigger asChild>
                <button
                  aria-label={extraFilterCount > 0 ? `Filters (${extraFilterCount})` : "Filters"}
                  className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                    extraFilterCount > 0
                      ? "border-ai/40 bg-ai-soft text-ai"
                      : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  {extraFilterCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-ai px-1 text-[10px] font-bold text-ai-foreground">
                      {extraFilterCount}
                    </span>
                  )}
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-[340px] p-3">
                <div className="space-y-3">
                  <FilterSection title="Activity">
                    <FilterChip
                      Icon={PhoneCall}
                      label="Callback"
                      active={!!a.callback}
                      onClick={() => setA({ callback: !a.callback })}
                    />
                    <FilterChip
                      Icon={Sparkles}
                      label="Assistant"
                      active={!!a.assistant}
                      onClick={() => setA({ assistant: !a.assistant })}
                    />
                    <FilterChip
                      Icon={CalendarCheck}
                      label="Appt booked"
                      active={!!a.appt}
                      onClick={() => setA({ appt: !a.appt })}
                    />
                    <FilterChip
                      Icon={ArrowLeftRight}
                      label="Trade-in"
                      active={!!a.tradeIn}
                      onClick={() => setA({ tradeIn: !a.tradeIn })}
                    />
                    <FilterChip
                      Icon={CheckSquare}
                      label="Task"
                      active={!!a.task}
                      onClick={() => setA({ task: !a.task })}
                    />
                    <FilterChip
                      Icon={UserCheck}
                      label="Assigned"
                      active={!!a.assigned}
                      onClick={() => setA({ assigned: !a.assigned })}
                    />
                  </FilterSection>
                  <FilterSection title="Call">
                    <FilterChip
                      Icon={Bot}
                      label="AI Call"
                      active={a.call === "ai"}
                      onClick={() => setA({ call: a.call === "ai" ? null : ("ai" as CallFilter) })}
                    />
                    <FilterChip
                      Icon={Phone}
                      label="Call"
                      active={a.call === "human"}
                      onClick={() =>
                        setA({ call: a.call === "human" ? null : ("human" as CallFilter) })
                      }
                    />
                  </FilterSection>
                  <FilterSection title="Personal">
                    <FilterChip
                      Icon={Star}
                      label="Starred"
                      active={f.personal === "starred"}
                      onClick={() =>
                        apply({ ...f, personal: f.personal === "starred" ? null : "starred" })
                      }
                    />
                    <FilterChip
                      Icon={Clock}
                      label="Recent"
                      active={f.personal === "recent"}
                      onClick={() =>
                        apply({ ...f, personal: f.personal === "recent" ? null : "recent" })
                      }
                    />
                  </FilterSection>
                  <FilterSection title="Owner">
                    <FilterChip
                      Icon={Sparkles}
                      label="AI"
                      active={f.owner === "ai"}
                      onClick={() => apply({ ...f, owner: f.owner === "ai" ? null : "ai" })}
                    />
                    <FilterChip
                      Icon={User}
                      label="Human"
                      active={f.owner === "human"}
                      onClick={() => apply({ ...f, owner: f.owner === "human" ? null : "human" })}
                    />
                    <FilterChip
                      Icon={Handshake}
                      label="Handoff"
                      active={f.owner === "handoff"}
                      onClick={() =>
                        apply({ ...f, owner: f.owner === "handoff" ? null : "handoff" })
                      }
                    />
                  </FilterSection>
                  {(extraFilterCount > 0 || f.temp) && (
                    <button
                      onClick={() => apply(initialFilterState)}
                      className="w-full rounded-md border border-border bg-background px-2 py-1.5 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      Clear all
                    </button>
                  )}
                </div>
              </PopoverContent>
            </Popover>
            {onToggleCollapsed && (
              <button
                type="button"
                onClick={onToggleCollapsed}
                aria-label="Hide lead queue"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Segmented temperature filter */}
          <div className="px-3 pt-2.5">
            <div className="flex items-center gap-0.5 overflow-x-auto rounded-lg border border-border bg-muted/40 p-0.5">
              {tempPills.map((p) => {
                const active = f.temp === p.key;
                return (
                  <button
                    key={p.label}
                    onClick={() => apply({ ...f, temp: p.key })}
                    className={`group flex flex-1 items-center justify-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-all ${
                      active
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <p.Icon
                      className={`h-3 w-3 ${active ? p.color : ""}`}
                      strokeWidth={active ? 2.25 : 1.75}
                    />
                    <span>{p.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active filter chips */}
          <ActiveFilterChips chips={chips} />

          {/* Source tabs */}
          <div className="flex items-center gap-1 px-3 pb-2 pt-2">
            {tabs.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  tab === t
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                {t}
                {t === "AI Power Follow" && <Sparkles className="h-3 w-3" />}
              </button>
            ))}
          </div>

          {/* List */}
          <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
            {sorted.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                <p className="text-xs text-muted-foreground">No leads match these filters</p>
                <button
                  onClick={() => apply(initialFilterState)}
                  className="text-[11px] font-medium text-ai hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              sorted.map((lead) => {
                const isSelected = selectedId === lead.id;
                return (
                  <button
                    key={lead.id}
                    onClick={() => onSelect(lead.id)}
                    className={`group relative mb-1 w-full overflow-hidden rounded-lg border px-3 py-2.5 pr-6 text-left transition-all ${
                      lead.ownership === "Handoff"
                        ? isSelected
                          ? "border-destructive/40 bg-card shadow-sm"
                          : "border-destructive/20 bg-card hover:shadow-sm"
                        : isSelected
                          ? "border-ai/40 bg-card shadow-sm"
                          : "border-border bg-card hover:shadow-sm"
                    }`}
                  >
                    {lead.attention === "awaiting-human" && lead.ownership !== "Handoff" && (
                      <span
                        aria-hidden
                        title="Guide AI"
                        className="pointer-events-none absolute right-0 top-0 h-0 w-0 border-l-[14px] border-t-[14px] border-l-transparent border-t-destructive"
                      />
                    )}
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5" title={lead.stage}>
                        <TempIcon stage={lead.stage} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex min-w-0 items-center gap-1.5">
                            <span className="truncate text-sm font-medium text-foreground">
                              {lead.name}
                            </span>
                            {lead.chatWidgetOnline && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span
                                    aria-label="Live on chat widget"
                                    className="relative inline-flex h-1.5 w-1.5 shrink-0"
                                  >
                                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
                                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
                                  </span>
                                </TooltipTrigger>
                                <TooltipContent side="top" className="text-xs">
                                  Live on chat widget
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </span>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <span className="text-[11px] tabular-nums text-muted-foreground">
                              {lead.lastActivity}
                            </span>
                            {lead.unread ? (
                              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-ai px-1 text-[10px] font-semibold tabular-nums text-ai-foreground">
                                {lead.unread}
                              </span>
                            ) : null}
                          </div>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                          {lead.vehicle}
                        </p>
                        {isSelected ? (
                          <LeadActivityBadges lead={lead} expanded />
                        ) : (
                          <>
                            <div className="group-hover:hidden">
                              <LeadActivityBadges lead={lead} />
                            </div>
                            <div className="hidden group-hover:block">
                              <LeadActivityBadges lead={lead} expanded />
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                    {!lead.assigned && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <StatusBadge
                            tone="warning"
                            aria-label="Unassigned"
                            className="absolute bottom-1.5 right-1.5 h-4 w-4 justify-center p-0"
                          >
                            <UserX className="h-2.5 w-2.5" />
                          </StatusBadge>
                        </TooltipTrigger>
                        <TooltipContent side="left" className="text-xs">
                          Unassigned
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function FilterChip({
  Icon,
  label,
  active,
  onClick,
}: {
  Icon: typeof Inbox;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
        active
          ? "border-ai bg-ai text-ai-foreground"
          : "border-border bg-background text-foreground hover:bg-muted"
      }`}
    >
      <Icon className="h-3 w-3" />
      {label}
    </button>
  );
}
