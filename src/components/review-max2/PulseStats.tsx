import { motion } from "framer-motion";
import { Send, MailOpen, Star, AlertTriangle } from "lucide-react";
import { pulseStats } from "@/lib/review-max-data";
import { cn } from "@/lib/utils";

type StatDef = {
  label: string;
  value: number;
  suffix?: string;
  icon: React.ComponentType<{ className?: string }>;
  severity?: boolean;
};

const stats: StatDef[] = [
  {
    label: "Sequences Sent Today",
    value: pulseStats.sequencesSentToday,
    icon: Send,
  },
  {
    label: "Open Rate",
    value: pulseStats.openRate,
    suffix: "%",
    icon: MailOpen,
  },
  {
    label: "Avg. Sentiment",
    value: pulseStats.avgSentiment,
    suffix: "/5",
    icon: Star,
  },
  {
    label: "At-Risk Tickets",
    value: pulseStats.atRiskTickets,
    icon: AlertTriangle,
    severity: true,
  },
];

export function PulseStats() {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((stat, i) => {
        const isAtRisk = stat.severity && stat.value > 0;
        return (
          <motion.div
            key={stat.label}
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, duration: 0.3 }}
            className={cn(
              "relative flex flex-col rounded-xl border border-border bg-card p-4 shadow-card",
              isAtRisk &&
                "border-l-[3px] border-l-destructive bg-destructive/5",
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                {stat.label}
              </span>
              <stat.icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  isAtRisk ? "text-destructive" : "text-muted-foreground/70",
                )}
              />
            </div>
            <div className="mt-3">
              <span
                className={cn(
                  "text-[26px] font-semibold leading-none tracking-tight tabular-nums",
                  isAtRisk ? "text-destructive" : "text-foreground",
                )}
              >
                {stat.value.toLocaleString()}
              </span>
              {stat.suffix && (
                <span className="ml-0.5 text-[15px] font-medium text-muted-foreground">
                  {stat.suffix}
                </span>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
