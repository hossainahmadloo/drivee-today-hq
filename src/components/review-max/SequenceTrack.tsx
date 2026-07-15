import { Check, Clock, Circle, ThumbsUp, ThumbsDown, Minus } from "lucide-react";
import type { SequenceStep } from "@/lib/review-max-data";

const stepConfig: Record<
  SequenceStep["status"],
  { icon: typeof Check; color: string; bg: string }
> = {
  completed: { icon: Check, color: "text-primary", bg: "bg-primary" },
  waiting: { icon: Clock, color: "text-muted-foreground", bg: "bg-muted" },
  pending: { icon: Circle, color: "text-muted-foreground/40", bg: "bg-muted/50" },
  positive: { icon: ThumbsUp, color: "text-success", bg: "bg-success" },
  negative: { icon: ThumbsDown, color: "text-destructive", bg: "bg-destructive" },
  skipped: { icon: Minus, color: "text-muted-foreground", bg: "bg-muted" },
};

export function SequenceTrack({ steps }: { steps: SequenceStep[] }) {
  return (
    <div className="flex items-center gap-0.5">
      {steps.map((step, i) => {
        const cfg = stepConfig[step.status];
        const isLast = i === steps.length - 1;
        const isOutcome = step.type === "outcome";

        return (
          <div key={i} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`h-5 w-5 rounded-full flex items-center justify-center ${
                  step.status === "completed" ||
                  step.status === "positive" ||
                  step.status === "negative"
                    ? `${cfg.bg} text-white`
                    : "border border-border bg-card"
                }`}
                title={`${step.label}${step.countdown ? ` (${step.countdown})` : ""}`}
              >
                <cfg.icon className="h-2.5 w-2.5" />
              </div>
              <span className="text-xs text-muted-foreground whitespace-nowrap leading-none">
                {step.countdown && step.status === "waiting" ? step.countdown : step.label}
              </span>
            </div>
            {!isLast && (
              <div
                className={`h-px w-4 mx-0.5 ${
                  step.status === "completed" ||
                  step.status === "positive" ||
                  step.status === "negative"
                    ? "bg-primary/40"
                    : "bg-border"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
