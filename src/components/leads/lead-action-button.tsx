import { ArrowRight } from "lucide-react";
import type { Lead } from "@/lib/leads-data";

type Action = {
  verb: string;
  className: string;
};

export function pickLeadAction(lead: Lead): Action {
  if (lead.unread && lead.unread > 0)
    return {
      verb: "Reply",
      className: "bg-ai text-ai-foreground hover:opacity-90",
    };
  if (lead.segments.includes("appt-unconfirmed"))
    return {
      verb: "Confirm appt",
      className: "bg-warning text-warning-foreground hover:opacity-90",
    };
  if (lead.segments.includes("slipping"))
    return {
      verb: "Re-engage",
      className: "bg-destructive text-destructive-foreground hover:opacity-90",
    };
  if (lead.segments.includes("revival"))
    return {
      verb: "Revive",
      className: "bg-destructive text-destructive-foreground hover:opacity-90",
    };
  return {
    verb: shortVerb(lead.nextAction),
    className: "bg-background border border-border text-foreground hover:bg-muted",
  };
}

function shortVerb(s: string): string {
  const t = s.toLowerCase();
  if (t.includes("confirm") && t.includes("test drive")) return "Confirm TD";
  if (t.includes("confirm") && t.includes("sign")) return "Confirm sign";
  if (t.includes("confirm")) return "Confirm";
  if (t.includes("worksheet") || t.includes("otd")) return "Send OTD";
  if (t.includes("test drive")) return "Offer TD";
  if (t.includes("match") && t.includes("quote")) return "Match quote";
  if (t.includes("rebate") && t.includes("quote")) return "Send quote";
  if (t.includes("rebate")) return "Send rebate";
  if (t.includes("revival") || t.includes("re-engage")) return "Re-engage";
  if (t.includes("prep")) return "Prep TD";
  if (t.includes("reminder")) return "Send reminder";
  if (t.includes("appraise") || t.includes("trade")) return "Appraise trade";
  if (t.includes("delivery")) return "Schedule";
  if (t.includes("follow up")) return "Follow up";
  return s.length > 14 ? s.slice(0, 13) + "…" : s;
}

export function LeadActionButton({
  lead,
  onAction,
  fullWidth = false,
}: {
  lead: Lead;
  onAction: (lead: Lead) => void;
  fullWidth?: boolean;
}) {
  const a = pickLeadAction(lead);
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onAction(lead);
      }}
      title={lead.nextAction}
      className={`${
        fullWidth
          ? "flex w-full items-center justify-center gap-1.5 rounded-md px-3 py-2 text-[12.5px]"
          : "inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11.5px]"
      } font-medium leading-none transition-all active:scale-[0.97] ${a.className}`}
    >
      <span className="truncate">{a.verb}</span>
      <ArrowRight className="h-2.5 w-2.5 shrink-0 opacity-80" />
    </button>
  );
}
