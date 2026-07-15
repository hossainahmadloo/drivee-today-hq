import {
  Inbox,
  Flame,
  Sun,
  Leaf,
  Snowflake,
  Star,
  Clock,
  Sparkles,
  User,
  Handshake,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { Lead2Conv } from "./lead-queue";

export type TempFilter = "hot" | "engaged" | "fresh" | "cold" | null;
export type PersonalFilter = "starred" | "recent" | null;
export type OwnerFilter = "ai" | "human" | "handoff" | null;
export type CallFilter = "ai" | "human" | null;

export interface ActivityFilters {
  callback?: boolean;
  assistant?: boolean;
  appt?: boolean;
  tradeIn?: boolean;
  task?: boolean;
  call?: CallFilter;
  assigned?: boolean;
}

export interface FilterState {
  temp: TempFilter;
  personal: PersonalFilter;
  owner: OwnerFilter;
  activity: ActivityFilters;
}

export const initialFilterState: FilterState = {
  temp: null,
  personal: null,
  owner: null,
  activity: { call: null },
};

// Mock starred set
const STARRED_IDS = new Set(["2", "4"]);

export function matchesFilters(lead: Lead2Conv, f: FilterState): boolean {
  if (f.temp === "hot" && lead.stage !== "Hot") return false;
  if (f.temp === "engaged" && lead.stage !== "Engaged") return false;
  if (f.temp === "fresh" && lead.stage !== "Fresh") return false;
  if (f.temp === "cold" && !/day|hr/.test(lead.lastActivity)) return false;
  if (f.personal === "starred" && !STARRED_IDS.has(lead.id)) return false;
  if (f.personal === "recent" && !/min/.test(lead.lastActivity)) return false;
  if (f.owner === "ai" && lead.ownership !== "AI Owned") return false;
  if (f.owner === "human" && lead.ownership !== "Human Owned") return false;
  if (f.owner === "handoff" && lead.ownership !== "Handoff") return false;
  const a = f.activity ?? {};
  if (a.callback && !lead.callbackRequested) return false;
  if (a.assistant && !lead.assistantRequest) return false;
  if (a.appt && !lead.apptBooked) return false;
  if (a.tradeIn && !lead.tradeIn) return false;
  if (a.task && !lead.hasTask) return false;
  if (a.assigned && !lead.assigned) return false;
  if (a.call === "ai" && lead.inCall !== "ai") return false;
  if (a.call === "human" && lead.inCall !== "human") return false;
  return true;
}

export function countExtraFilters(f: FilterState): number {
  let n = 0;
  if (f.personal) n += 1;
  if (f.owner) n += 1;
  const a = f.activity ?? {};
  if (a.callback) n += 1;
  if (a.assistant) n += 1;
  if (a.appt) n += 1;
  if (a.tradeIn) n += 1;
  if (a.task) n += 1;
  if (a.assigned) n += 1;
  if (a.call) n += 1;
  return n;
}

export function FilterRail({
  filters,
  setFilters,
}: {
  filters: FilterState;
  setFilters: (f: FilterState) => void;
}) {
  const isAllActive = !filters.temp && !filters.personal && !filters.owner;

  const toggle = <K extends "temp" | "personal" | "owner">(
    key: K,
    value: NonNullable<FilterState[K]>,
  ) => {
    setFilters({ ...filters, [key]: filters[key] === value ? null : value } as FilterState);
  };

  const IconBtn = ({
    Icon,
    label,
    active,
    onClick,
  }: {
    Icon: typeof Inbox;
    label: string;
    active: boolean;
    onClick: () => void;
  }) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={onClick}
          className={`relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
            active ? "bg-accent text-ai" : "text-muted-foreground hover:bg-muted"
          }`}
        >
          <Icon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.75} />
        </button>
      </TooltipTrigger>
      <TooltipContent side="right" className="text-xs">
        {label}
      </TooltipContent>
    </Tooltip>
  );

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex h-full w-14 shrink-0 flex-col items-center gap-2 border-r border-border bg-background py-3">
        <IconBtn
          Icon={Inbox}
          label="All leads"
          active={isAllActive}
          onClick={() => setFilters(initialFilterState)}
        />

        <div className="my-2 h-px w-7 bg-border" />

        <IconBtn
          Icon={Flame}
          label="Hot leads"
          active={filters.temp === "hot"}
          onClick={() => toggle("temp", "hot")}
        />
        <IconBtn
          Icon={Sun}
          label="Engaged"
          active={filters.temp === "engaged"}
          onClick={() => toggle("temp", "engaged")}
        />
        <IconBtn
          Icon={Leaf}
          label="Fresh"
          active={filters.temp === "fresh"}
          onClick={() => toggle("temp", "fresh")}
        />
        <IconBtn
          Icon={Snowflake}
          label="Cold"
          active={filters.temp === "cold"}
          onClick={() => toggle("temp", "cold")}
        />

        <div className="my-2 h-px w-7 bg-border" />

        <IconBtn
          Icon={Star}
          label="Starred"
          active={filters.personal === "starred"}
          onClick={() => toggle("personal", "starred")}
        />
        <IconBtn
          Icon={Clock}
          label="Recently active"
          active={filters.personal === "recent"}
          onClick={() => toggle("personal", "recent")}
        />

        <div className="my-2 h-px w-7 bg-border" />

        <IconBtn
          Icon={Sparkles}
          label="AI Owned only"
          active={filters.owner === "ai"}
          onClick={() => toggle("owner", "ai")}
        />
        <IconBtn
          Icon={User}
          label="Human Owned only"
          active={filters.owner === "human"}
          onClick={() => toggle("owner", "human")}
        />
        <IconBtn
          Icon={Handshake}
          label="Handoff only"
          active={filters.owner === "handoff"}
          onClick={() => toggle("owner", "handoff")}
        />
      </div>
    </TooltipProvider>
  );
}
