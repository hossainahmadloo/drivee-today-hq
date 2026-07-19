import * as React from "react";

import { cn } from "@/lib/utils";
import { ChartInfo } from "@/components/insights/chart-info";

interface PanelProps extends React.HTMLAttributes<HTMLElement> {
  title: string;
  count?: number;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  info?: string;
}

/** Zone container — the middle step of the surface ladder (canvas → panel → card). */
const Panel = React.forwardRef<HTMLElement, PanelProps>(
  ({ title, count, icon, action, info, className, children, ...props }, ref) => (
    <section
      ref={ref}
      className={cn("rounded-xl border border-panel-border bg-panel p-3", className)}
      {...props}
    >
      <div className="mb-2 flex min-h-6 items-center justify-between gap-2 px-1">
        <div className="flex min-w-0 items-center gap-1.5">
          {icon}
          <h2 className="truncate text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            {title}
          </h2>
          {count !== undefined && (
            <span className="rounded-full bg-muted px-1.5 py-px text-2xs font-semibold tabular text-muted-foreground">
              {count}
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {info && <ChartInfo text={info} />}
          {action}
        </div>
      </div>
      <div className="space-y-2">{children}</div>
    </section>
  ),
);
Panel.displayName = "Panel";

interface PanelCardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  padding?: "sm" | "md";
}

/** Card surface inside a Panel. Status is communicated via badges, never tinted fills. */
const PanelCard = React.forwardRef<HTMLDivElement, PanelCardProps>(
  ({ interactive = false, padding = "md", className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-lg border border-border bg-card",
        padding === "sm" ? "p-2.5" : "p-4",
        interactive && "cursor-pointer transition-shadow hover:shadow-sm",
        className,
      )}
      {...props}
    />
  ),
);
PanelCard.displayName = "PanelCard";

export { Panel, PanelCard };
