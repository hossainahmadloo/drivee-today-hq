import { motion } from "framer-motion";
import { MessageSquare, Phone, Mail, Globe } from "lucide-react";
import type { Lead } from "@/lib/leads-data";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { LeadActionButton } from "./lead-action-button";
import { RepAssignPopover } from "./rep-assign-popover";

const statusTone: Record<Lead["status"], StatusTone> = {
  New: "neutral",
  Working: "ai",
  "Appt set": "positive",
  Showed: "positive",
  Negotiating: "ai",
  Sold: "positive",
  Lost: "neutral",
};

const channelIcon = {
  SMS: MessageSquare,
  Email: Mail,
  "Web chat": Globe,
  Phone,
} as const;

/* -------- Age pill (days since creation, subtle color) -------- */

function extractDays(text: string): number | null {
  const m = text.match(/(\d+)\s+day/);
  return m ? parseInt(m[1], 10) : null;
}

function ageClasses(days: number): string {
  if (days <= 2) return "text-success font-medium";
  if (days <= 5) return "text-foreground/70";
  if (days <= 10) return "text-muted-foreground";
  return "text-muted-foreground/40";
}

function AgePill({ createdAt }: { createdAt: string }) {
  const days = extractDays(createdAt);
  if (days === null) return <span className="text-[12px] text-muted-foreground">-</span>;
  return <span className={`text-[12px] leading-tight ${ageClasses(days)}`}>{days}</span>;
}

// Toggleable columns (the selection checkbox column is always shown).
export type LeadColumnKey =
  | "lead"
  | "vehicle"
  | "createdAt"
  | "status"
  | "rep"
  | "activity"
  | "action";

export const LEAD_COLUMN_DEFS: {
  key: LeadColumnKey;
  label: string;
  track: string;
  required?: boolean;
}[] = [
  { key: "lead", label: "Lead", track: "minmax(0,1.7fr)", required: true },
  { key: "vehicle", label: "Vehicle", track: "minmax(0,1.2fr)", required: true },
  { key: "createdAt", label: "Date created", track: "100px" },
  { key: "status", label: "Status", track: "110px", required: true },
  { key: "rep", label: "Rep · Source", track: "minmax(0,1fr)" },
  { key: "activity", label: "Last activity", track: "minmax(0,1fr)" },
  { key: "action", label: "Next action", track: "minmax(0,1.05fr)" },
];

export const ALL_LEAD_COLUMNS: LeadColumnKey[] = LEAD_COLUMN_DEFS.map((c) => c.key);

// Build a grid template style for header + rows so columns always align.
export function leadGridStyle(visible: LeadColumnKey[]): React.CSSProperties {
  const tracks = [
    "20px",
    ...LEAD_COLUMN_DEFS.filter((c) => visible.includes(c.key)).map((c) => c.track),
  ];
  return { gridTemplateColumns: tracks.join(" ") };
}

export const LEAD_GRID = "grid w-full items-center gap-4 xl:gap-6";

export function LeadRow({
  lead,
  selected,
  onSelect,
  rank,
  checked,
  onToggleCheck,
  anyChecked,
  visibleColumns = ALL_LEAD_COLUMNS,
  loadByRep,
  onAssign,
  dense = true,
}: {
  lead: Lead;
  selected: boolean;
  onSelect: (id: string) => void;
  rank?: number;
  checked?: boolean;
  onToggleCheck?: (id: string) => void;
  anyChecked?: boolean;
  visibleColumns?: LeadColumnKey[];
  loadByRep: Record<string, number>;
  onAssign: (lead: Lead, rep: string) => void;
  dense?: boolean;
}) {
  const ChannelIcon = channelIcon[lead.channel];
  const show = (k: LeadColumnKey) => visibleColumns.includes(k);

  if (!dense) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -2 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        onClick={() => onSelect(lead.id)}
        className={`relative flex cursor-pointer flex-col gap-2.5 rounded-lg border bg-card p-3 shadow-soft transition-colors ${
          checked ? "border-ai/45" : selected ? "border-ai/45 ring-1 ring-ai/30" : "border-border"
        }`}
      >
        <div className="flex items-start gap-2.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleCheck?.(lead.id);
            }}
            aria-label={checked ? "Deselect lead" : "Select lead"}
            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-all ${
              checked
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background text-transparent"
            }`}
          >
            <svg
              viewBox="0 0 12 12"
              className="h-2.5 w-2.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M2.5 6.5L5 9l4.5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-[14px] font-semibold leading-tight text-foreground">
                {lead.customer}
              </span>
              {lead.unread ? (
                <span className="shrink-0 rounded-full bg-ai px-1.5 py-px text-[9.5px] font-semibold leading-none text-ai-foreground">
                  {lead.unread}
                </span>
              ) : null}
            </div>
            <div className="mt-1 truncate text-[12.5px] font-medium leading-tight text-foreground">
              {lead.vehicle}
            </div>
            <div className="num mt-0.5 truncate text-[11px] leading-tight text-muted-foreground">
              {lead.trim ? `${lead.trim} · ` : ""}${(lead.budget / 1000).toFixed(0)}k
            </div>
          </div>

          <StatusBadge tone={statusTone[lead.status]} className="shrink-0 self-start">
            {lead.status}
          </StatusBadge>
        </div>

        <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <span className="truncate">
            <span className="font-medium text-foreground">{lead.rep || "Unassigned"}</span>
            <span className="mx-1">·</span>
            <span>{lead.source}</span>
          </span>
          <span className="flex shrink-0 items-center gap-1">
            <ChannelIcon className="h-3 w-3" />
            <span>{lead.lastActivityRel}</span>
          </span>
        </div>

        <div onClick={(e) => e.stopPropagation()}>
          <LeadActionButton lead={lead} onAction={(l) => onSelect(l.id)} fullWidth />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -2 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      style={leadGridStyle(visibleColumns)}
      className={`group relative ${LEAD_GRID} rounded-lg border bg-card px-3 py-2 text-left transition-all hover:-translate-y-px hover:border-foreground/15 hover:shadow-sm ${
        checked ? "border-ai/45" : selected ? "border-ai/45 ring-1 ring-ai/30" : "border-border"
      }`}
    >
      {/* Col 1 — Selection checkbox */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleCheck?.(lead.id);
        }}
        aria-label={checked ? "Deselect lead" : "Select lead"}
        className={`flex h-4 w-4 items-center justify-self-center justify-center rounded border transition-all ${
          checked
            ? "border-foreground bg-foreground text-background opacity-100"
            : `border-border bg-background text-transparent hover:border-foreground/40 ${
                anyChecked ? "opacity-100" : "opacity-0 group-hover:opacity-100"
              }`
        }`}
      >
        <svg
          viewBox="0 0 12 12"
          className="h-2.5 w-2.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <path d="M2.5 6.5L5 9l4.5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {/* Col 3 — Lead · Why now */}
      {show("lead") && (
        <button onClick={() => onSelect(lead.id)} className="min-w-0 text-left">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[13px] font-semibold leading-tight text-foreground">
              {lead.customer}
            </span>
            {lead.unread ? (
              <span className="shrink-0 rounded-full bg-ai px-1.5 py-px text-[9.5px] font-semibold leading-none text-ai-foreground">
                {lead.unread}
              </span>
            ) : null}
          </div>
        </button>
      )}

      {/* Col 4 — Vehicle */}
      {show("vehicle") && (
        <button onClick={() => onSelect(lead.id)} className="min-w-0 text-left">
          <div className="truncate text-[12.5px] font-medium leading-tight text-foreground">
            {lead.vehicle}
          </div>
          <div className="num mt-0.5 truncate text-[11px] leading-tight text-muted-foreground">
            {lead.trim ? `${lead.trim} · ` : ""}${(lead.budget / 1000).toFixed(0)}k
          </div>
        </button>
      )}

      {/* Col 5 — Date created (days only, color-coded by age) */}
      {show("createdAt") && (
        <button onClick={() => onSelect(lead.id)} className="min-w-0 text-left">
          <AgePill createdAt={lead.createdAt} />
        </button>
      )}

      {/* Col 6 — Status (badge primary, timing secondary) */}
      {show("status") && (
        <button onClick={() => onSelect(lead.id)} className="min-w-0 text-left">
          <StatusBadge tone={statusTone[lead.status]}>{lead.status}</StatusBadge>
          <div className="mt-1 flex items-center gap-1 text-[10.5px] leading-none text-muted-foreground/80">
            <ChannelIcon className="h-3 w-3 shrink-0" />
            <span className="truncate">{lead.lastActivityRel}</span>
          </div>
        </button>
      )}

      {/* Col 7 — Rep · Source (clickable to assign/reassign) */}
      {show("rep") && (
        <div className="min-w-0">
          <RepAssignPopover
            lead={lead}
            currentRep={lead.rep ?? null}
            loadByRep={loadByRep}
            onAssign={onAssign}
            trigger={
              <button className="group/rep min-w-0 max-w-full rounded-md px-1.5 py-0.5 text-left transition-colors hover:bg-muted">
                <div className="truncate text-[12px] font-medium leading-tight text-foreground group-hover/rep:underline">
                  {lead.rep || <span className="text-ai">+ Assign</span>}
                </div>
                <div className="mt-0.5 truncate text-[10.5px] leading-tight text-muted-foreground">
                  {lead.source}
                </div>
              </button>
            }
          />
        </div>
      )}

      {/* Col 8 — Last activity */}
      {show("activity") && (
        <button onClick={() => onSelect(lead.id)} className="min-w-0 text-left">
          <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
            <ChannelIcon className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{lead.lastActivityRel}</span>
          </div>
        </button>
      )}

      {/* Col 9 — Next action (leads2-style colored CTA) + hover icons */}
      {show("action") && (
        <div className="flex items-center justify-end gap-1">
          <LeadActionButton lead={lead} onAction={(l) => onSelect(l.id)} />
        </div>
      )}
    </motion.div>
  );
}
