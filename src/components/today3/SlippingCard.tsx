import { Sparkles } from "lucide-react";
import type { SlippingItem } from "@/lib/today3-data";
import { cn } from "@/lib/utils";

const TAG_STYLES = {
  SLIPPING: "bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300",
  OVERDUE: "bg-orange-100 text-orange-800 dark:bg-orange-950/40 dark:text-orange-300",
} as const;

export function SlippingCardExpanded({
  item,
  startHere,
  reasoning,
  onComplete,
}: {
  item: SlippingItem;
  startHere?: boolean;
  reasoning?: string;
  onComplete?: () => void;
}) {
  return (
    <div
      className={cn(
        "bg-card border rounded-2xl p-4 mb-2 transition-shadow",
        startHere
          ? "border-purple-300/70 dark:border-purple-800/60 shadow-[0_0_0_4px_rgba(168,85,247,0.06)]"
          : "border-border/60 dark:border-border/40",
      )}
    >
      {startHere && (
        <div className="mb-3 flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[10px] tracking-wider uppercase font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-950/50 dark:text-purple-200">
            <Sparkles className="h-3 w-3" /> Best next lead
          </span>
          {reasoning && (
            <span className="text-[11px] text-muted-foreground italic truncate">{reasoning}</span>
          )}
        </div>
      )}
      <div className="flex items-center justify-between mb-3 gap-3">
        <div className="text-[11px] text-muted-foreground truncate">
          {item.name} · {item.vehicle} · {item.context}
        </div>
        <span
          className={cn(
            "text-[10px] tracking-wide font-medium px-2 py-0.5 rounded-full uppercase shrink-0",
            TAG_STYLES[item.tag],
          )}
        >
          {item.tag}
        </span>
      </div>
      <div className="bg-muted dark:bg-muted/30 rounded-md px-3 py-2 mb-2">
        <div className="text-[11px] text-muted-foreground mb-0.5">
          Last message · {item.messageDate}
        </div>
        <div className="text-sm text-foreground leading-relaxed">{item.message}</div>
      </div>
      <div className="bg-purple-50 dark:bg-purple-950/30 rounded-md px-3 py-2 mb-3">
        <div className="text-[11px] text-purple-700 dark:text-purple-300 font-medium mb-0.5">
          My draft
        </div>
        <div className="text-sm text-purple-900 dark:text-purple-100 leading-relaxed">
          {item.draft}
        </div>
      </div>
      <div className="flex gap-1.5 flex-wrap">
        <button
          onClick={onComplete}
          className="text-xs px-3 py-1.5 rounded-md font-medium bg-foreground text-background hover:opacity-90"
        >
          Send re-engagement
        </button>
        <button className="text-xs px-3 py-1.5 rounded-md bg-transparent border border-border/60 text-muted-foreground hover:bg-accent hover:text-foreground">
          Edit
        </button>
        <button
          onClick={onComplete}
          className="text-xs px-3 py-1.5 rounded-md bg-transparent border border-border/60 text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          Mark cold
        </button>
        <button
          onClick={onComplete}
          className="text-xs px-3 py-1.5 rounded-md bg-transparent border border-border/60 text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          Snooze 7d
        </button>
      </div>
      {item.whyNow && (
        <div className="text-[11px] text-muted-foreground mt-2 flex items-start gap-1">
          <Sparkles className="h-3 w-3 text-purple-500 mt-0.5 shrink-0" />
          <span>{item.whyNow}</span>
        </div>
      )}
    </div>
  );
}

export function SlippingCardCollapsed({
  item,
  onExpand,
  reviewed,
}: {
  item: SlippingItem;
  onExpand: () => void;
  reviewed?: boolean;
}) {
  const draftPreview =
    item.draft.length > 90 ? item.draft.slice(0, 90).trimEnd() + "…" : item.draft;
  return (
    <button
      onClick={onExpand}
      className={cn(
        "w-full text-left bg-card border border-border/60 dark:border-border/40 rounded-2xl py-3 px-4 mb-2 transition-all hover:border-border hover:bg-accent/30",
        reviewed ? "opacity-50" : "opacity-90",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="text-[12px] text-foreground/80 truncate">
          <span className="font-medium">{item.name}</span>
          <span className="text-muted-foreground">
            {" "}
            · {item.vehicle} · {item.context}
          </span>
        </div>
        {reviewed && (
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 shrink-0">
            ✓ completed
          </span>
        )}
      </div>
      <div className="text-[11px] text-muted-foreground/90 mt-1 truncate flex items-center gap-1">
        <Sparkles className="h-3 w-3 text-purple-500 shrink-0" />
        <span className="truncate">Draft ready: {draftPreview}</span>
      </div>
    </button>
  );
}
