import { LayoutGrid, Play, Clock, CheckCircle2, Mail, MessageSquare, Layers } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export type StatusKey = "all" | "running" | "scheduled" | "completed";
export type KindKey = "sms" | "email" | "both" | null;

const statusFilters = [
  { key: "all", label: "All Campaigns", icon: LayoutGrid },
  { key: "running", label: "Running", icon: Play },
  { key: "scheduled", label: "Scheduled", icon: Clock },
  { key: "completed", label: "Completed", icon: CheckCircle2 },
] as const;

const kindFilters = [
  { key: "sms", label: "Text only", icon: MessageSquare, color: "text-success" },
  { key: "email", label: "Email only", icon: Mail, color: "text-ai" },
  { key: "both", label: "Multi-channel", icon: Layers, color: "text-warning" },
] as const;

export function CampaignFilterRail({
  status,
  onStatus,
  kind,
  onKind,
}: {
  status: StatusKey;
  onStatus: (s: StatusKey) => void;
  kind: KindKey;
  onKind: (k: KindKey) => void;
}) {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex h-full w-12 shrink-0 flex-col items-center gap-1 border-r border-panel-border bg-panel py-3">
        {statusFilters.map((f) => {
          const isActive = status === f.key;
          return (
            <Tooltip key={f.key}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => onStatus(f.key)}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg transition-all ${
                    isActive
                      ? "bg-ai-soft text-ai"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <f.icon className="h-4 w-4" strokeWidth={isActive ? 2.25 : 1.75} />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="text-xs">
                {f.label}
              </TooltipContent>
            </Tooltip>
          );
        })}

        <div className="my-1.5 h-px w-6 bg-border" />

        {kindFilters.map((f) => {
          const isActive = kind === f.key;
          return (
            <Tooltip key={f.key}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => onKind(isActive ? null : (f.key as KindKey))}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg transition-all ${
                    isActive
                      ? `bg-muted ${f.color}`
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <f.icon className="h-4 w-4" strokeWidth={isActive ? 2.25 : 1.75} />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="text-xs">
                {f.label}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </TooltipProvider>
  );
}
