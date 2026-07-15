import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect } from "react";
import type { LucideIcon } from "lucide-react";

type Props = {
  label: string;
  value: string | number;
  delta?: string;
  trend?: "up" | "down" | "neutral";
  icon?: LucideIcon;
  suffix?: string;
};

export function MetricCard({ label, value, delta, trend, icon: Icon, suffix }: Props) {
  const numeric = typeof value === "number";
  const mv = useMotionValue(0);
  const display = useTransform(mv, (v) => Math.round(v).toLocaleString());

  useEffect(() => {
    if (numeric) {
      const controls = animate(mv, value as number, { duration: 0.9, ease: [0.16, 1, 0.3, 1] });
      return controls.stop;
    }
  }, [value, mv, numeric]);

  return (
    <button className="group hover-lift block w-full rounded-xl border border-border bg-card p-4 text-left shadow-soft">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        {Icon && (
          <Icon className="h-3.5 w-3.5 text-muted-foreground/70 transition-colors group-hover:text-ai" />
        )}
      </div>
      <div className="mt-2 flex items-baseline gap-1">
        {numeric ? (
          <motion.span className="num text-[28px] font-semibold text-foreground">
            {display}
          </motion.span>
        ) : (
          <span className="num text-[28px] font-semibold text-foreground">{value}</span>
        )}
        {suffix && (
          <span className="num text-[14px] font-medium text-muted-foreground">{suffix}</span>
        )}
      </div>
      {delta && (
        <div
          className={`mt-1 text-[11px] font-medium ${
            trend === "up"
              ? "text-success"
              : trend === "down"
                ? "text-destructive"
                : "text-muted-foreground"
          }`}
        >
          {delta}
        </div>
      )}
    </button>
  );
}
