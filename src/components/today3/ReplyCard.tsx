import { Sparkles, Flame } from "lucide-react";
import type { ReplyItem } from "@/lib/today3-data";
import { cn } from "@/lib/utils";

const TAG_STYLES = {
  HOT: "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300",
  WARM: "bg-slate-100 text-slate-700 dark:bg-slate-800/60 dark:text-slate-300",
} as const;

export function ReplyCardExpanded({
  item,
  startHere,
  reasoning,
  onComplete,
}: {
  item: ReplyItem;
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
            <Sparkles className="h-3 w-3" /> Start here
          </span>
          {reasoning && (
            <span className="text-[11px] text-muted-foreground italic truncate">{reasoning}</span>
          )}
        </div>
      )}
      <div className="flex items-center justify-between mb-3 gap-3">
        <div className="text-[11px] text-muted-foreground truncate">
          {item.name} · {item.vehicle} · waiting {item.waiting}
        </div>
        {item.tag && (
          <span
            className={cn(
              "text-[10px] tracking-wide font-medium px-2 py-0.5 rounded-full uppercase shrink-0",
              TAG_STYLES[item.tag],
            )}
          >
            {item.tag}
          </span>
        )}
      </div>
      <div className="bg-muted dark:bg-muted/30 rounded-md px-3 py-2 mb-2">
        <div className="text-[11px] text-muted-foreground mb-0.5">
          {item.name} · {item.channel}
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
          Send
        </button>
        <button className="text-xs px-3 py-1.5 rounded-md bg-transparent border border-border/60 text-muted-foreground hover:bg-accent hover:text-foreground">
          Edit
        </button>
        <button
          onClick={onComplete}
          className="text-xs px-3 py-1.5 rounded-md bg-transparent border border-border/60 text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          Book
        </button>
        <button
          onClick={onComplete}
          className="text-xs px-3 py-1.5 rounded-md bg-transparent border border-border/60 text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          Skip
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

export function ReplyCardCollapsed({
  item,
  onExpand,
  reviewed,
}: {
  item: ReplyItem;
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
        <div className="text-[12px] text-foreground/80 truncate flex items-center gap-1.5">
          {item.tag === "HOT" && <Flame className="h-3 w-3 text-amber-600" />}
          <span className="font-medium">{item.name}</span>
          <span className="text-muted-foreground">
            · {item.vehicle} · waiting {item.waiting}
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
