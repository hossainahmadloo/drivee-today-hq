import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect } from "react";
import { Zap, TrendingUp, Clock } from "lucide-react";
import { workflowMetrics } from "@/lib/workflows-data";

function Counter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const mv = useMotionValue(0);
  const display = useTransform(mv, (v) => Math.round(v).toLocaleString());
  useEffect(() => {
    const c = animate(mv, value, { duration: 0.9, ease: [0.16, 1, 0.3, 1] });
    return c.stop;
  }, [value, mv]);
  return (
    <span className="num text-[28px] font-semibold tracking-tight text-foreground">
      <motion.span>{display}</motion.span>
      {suffix && (
        <span className="ml-0.5 text-[16px] font-medium text-muted-foreground">{suffix}</span>
      )}
    </span>
  );
}

export function WorkflowHeroMetrics() {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      <div className="hover-lift rounded-xl border border-border bg-card p-4 shadow-soft">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Active workflows
          </span>
          <Zap className="h-3.5 w-3.5 text-muted-foreground/70" />
        </div>
        <div className="mt-2">
          <Counter value={workflowMetrics.active} />
        </div>
        <div className="mt-1 text-[11.5px] text-muted-foreground">
          <span className="font-semibold text-foreground">
            {workflowMetrics.automationsRun.toLocaleString()}
          </span>{" "}
          automations run this week
        </div>
      </div>

      <div className="hover-lift rounded-xl border border-border bg-card p-4 shadow-soft">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Performance lift
          </span>
          <TrendingUp className="h-3.5 w-3.5 text-success" />
        </div>
        <div className="mt-2 flex items-baseline gap-1">
          <span className="num text-[28px] font-semibold tracking-tight text-foreground">
            {workflowMetrics.performance}
          </span>
        </div>
        <div className="mt-1 text-[11.5px] text-muted-foreground">
          {workflowMetrics.performanceLabel}
        </div>
      </div>

      {/* Time saved — hero of the row */}
      <div className="ai-surface ai-rail relative overflow-hidden rounded-xl p-4 shadow-soft hover-lift">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ai">
            <span className="ai-dot" aria-hidden /> Drivee · Time saved
          </span>
          <Clock className="h-3.5 w-3.5 text-ai/80" />
        </div>
        <div className="mt-2 flex items-baseline gap-1">
          <Counter value={workflowMetrics.timeSavedHrs} suffix="hrs" />
        </div>
        <div className="mt-1 text-[11px] font-medium text-success">
          {workflowMetrics.timeSavedDelta}
        </div>
        <div className="mt-2 text-[11.5px] text-muted-foreground">
          Equivalent to <span className="font-semibold text-foreground">~8 full-time days</span> of
          rep work returned this month.
        </div>
      </div>
    </div>
  );
}
