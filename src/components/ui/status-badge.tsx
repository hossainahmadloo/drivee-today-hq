import * as React from "react";

import { cn } from "@/lib/utils";

type StatusTone = "critical" | "warning" | "positive" | "neutral" | "ai";

const TONE_CLASSES: Record<StatusTone, string> = {
  critical: "bg-destructive/10 text-destructive dark:bg-destructive/15",
  // Light --warning is too faint as text; amber-700 matches existing usage
  warning: "bg-warning/15 text-amber-700 dark:text-warning",
  positive: "bg-success/12 text-success",
  neutral: "bg-muted text-muted-foreground",
  ai: "bg-ai-soft text-ai",
};

interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone: StatusTone;
}

/** The single status chip — urgency lives here, never in card surfaces. */
const StatusBadge = React.forwardRef<HTMLSpanElement, StatusBadgeProps>(
  ({ tone, className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-2xs font-semibold uppercase tracking-wide",
        TONE_CLASSES[tone],
        className,
      )}
      {...props}
    />
  ),
);
StatusBadge.displayName = "StatusBadge";

export { StatusBadge, type StatusTone };
