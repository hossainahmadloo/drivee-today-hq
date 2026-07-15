import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect } from "react";
import { Sparkles, CalendarCheck, AlertTriangle, TrendingUp, RotateCcw } from "lucide-react";
import { apptMetrics } from "@/lib/appointments-data";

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

export function HeroMetrics({ onJumpAtRisk }: { onJumpAtRisk: () => void }) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {/* AI Save Rate — hero of heroes */}
      <div className="ai-surface ai-rail group relative overflow-hidden rounded-xl p-4 shadow-soft hover-lift md:col-span-2 lg:col-span-1">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ai">
            <span className="ai-dot" aria-hidden /> Drivee · AI Save Rate
          </span>
          <Sparkles className="h-3.5 w-3.5 text-ai/80" />
        </div>
        <div className="mt-2 flex items-baseline gap-1">
          <Counter value={apptMetrics.aiSaveRate} suffix="%" />
        </div>
        <div className="mt-1 text-[11px] font-medium text-success">{apptMetrics.aiSaveDelta}</div>
        <div className="mt-2 text-[11.5px] text-muted-foreground">
          <span className="font-semibold text-foreground">{apptMetrics.aiSavesThisWeek}</span>{" "}
          at-risk appointments saved this week.
        </div>
      </div>

      <MetricCard
        label="Today"
        icon={CalendarCheck}
        value={<Counter value={apptMetrics.todayCount} />}
        sub={
          <>
            <span className="text-success">{apptMetrics.todayConfirmed} confirmed</span>
            <span className="text-muted-foreground">
              {" "}
              · {apptMetrics.todayCount - apptMetrics.todayConfirmed} pending
            </span>
          </>
        }
      />

      <MetricCard
        label="At-risk this week"
        icon={AlertTriangle}
        tone="warning"
        value={<Counter value={apptMetrics.atRiskWeek} />}
        sub={
          <button
            onClick={onJumpAtRisk}
            className="font-medium text-warning underline-offset-2 hover:underline"
          >
            ≈ ${apptMetrics.atRiskValue}K at risk · review →
          </button>
        }
      />

      <NoShowCard />

      <MetricCard
        label="Show rate · 30d"
        icon={TrendingUp}
        value={<Counter value={apptMetrics.showRate30d} suffix="%" />}
        sub={<span className="text-success">{apptMetrics.showRateDelta}</span>}
      />
    </div>
  );
}

function NoShowCard() {
  return (
    <div className="hover-lift relative overflow-hidden rounded-xl border border-border bg-card p-4 shadow-soft">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-warning">
          <RotateCcw className="h-3 w-3" /> No-Shows · this week
        </span>
        <Sparkles className="h-3.5 w-3.5 text-ai/80" />
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <Counter value={apptMetrics.noShowWeek} />
        <span className="num text-[12px] font-semibold text-warning">
          ≈ ${apptMetrics.noShowRecoverableValue}K recoverable
        </span>
      </div>
      <div className="mt-1 text-[11.5px] text-muted-foreground">
        <span className="font-semibold text-warning">{apptMetrics.noShowNeedsRecovery}</span> need
        recovery now · Drivee is working the rest.
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  sub,
  icon: Icon,
  tone,
}: {
  label: string;
  value: React.ReactNode;
  sub: React.ReactNode;
  icon: React.ComponentType<{ className?: string }>;
  tone?: "warning";
}) {
  return (
    <div className="hover-lift rounded-xl border border-border bg-card p-4 shadow-soft">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </span>
        <Icon
          className={`h-3.5 w-3.5 ${tone === "warning" ? "text-warning" : "text-muted-foreground/70"}`}
        />
      </div>
      <div className="mt-2">{value}</div>
      <div className="mt-1 text-[11.5px]">{sub}</div>
    </div>
  );
}
