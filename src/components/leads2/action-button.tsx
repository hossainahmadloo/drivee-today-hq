import type { Lead2 } from "@/lib/leads2-data";
import type { Lead2PreStage } from "./lead-drawer";

type Action = { verb: string; stage: NonNullable<Lead2PreStage>; className: string } | null;

export function pickAction(lead: Lead2): Action {
  if (lead.hasInboundMessage)
    return {
      verb: "Reply",
      stage: "reply",
      className: "bg-ai hover:bg-ai/90 text-ai-foreground",
    };
  if (lead.hasUnconfirmedAppt)
    return {
      verb: "Confirm appt",
      stage: "confirm-appt",
      className: "border border-border bg-card hover:bg-muted text-foreground",
    };
  if (lead.isOverdueHandoff)
    return {
      verb: `Send ${lead.handoffType ?? "handoff"}`,
      stage: "handoff",
      className: "border border-border bg-card hover:bg-muted text-foreground",
    };
  if (lead.isSlipping)
    return {
      verb: "Re-engage",
      stage: "re-engage",
      className: "border border-border bg-card hover:bg-muted text-foreground",
    };
  return null;
}

export function ActionButton({
  lead,
  onAction,
}: {
  lead: Lead2;
  onAction: (lead: Lead2, stage: NonNullable<Lead2PreStage>) => void;
}) {
  const action = pickAction(lead);
  if (!action) return null;
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onAction(lead, action.stage);
      }}
      className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-200 active:scale-[0.97] ${action.className}`}
    >
      {action.verb}
    </button>
  );
}
