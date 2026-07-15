import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { Lead2SegmentMeta } from "@/lib/leads2-data";

type Props = {
  meta: Lead2SegmentMeta;
  count: number;
  active: boolean;
  onClick: () => void;
};

export function SegmentChip({ meta, count, active, onClick }: Props) {
  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={onClick}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm transition-colors ${
              active
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background text-foreground hover:bg-muted"
            }`}
          >
            {meta.dotClass && <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />}
            {meta.emoji && <span className="text-xs">{meta.emoji}</span>}
            <span className="font-medium">{meta.label}</span>
            <span
              className={`ml-0.5 text-xs ${
                active ? "text-background/70" : "text-muted-foreground"
              }`}
            >
              {count}
            </span>
          </button>
        </TooltipTrigger>
        <TooltipContent>{meta.tooltip}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
