import { motion } from "framer-motion";
import { Send, MailOpen, Star, AlertTriangle } from "lucide-react";
import { pulseStats } from "@/lib/review-max-data";

const stats = [
  {
    label: "Sequences Sent Today",
    value: pulseStats.sequencesSentToday,
    icon: Send,
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    label: "Open Rate",
    value: `${pulseStats.openRate}%`,
    icon: MailOpen,
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    label: "Avg. Sentiment",
    value: `${pulseStats.avgSentiment}/5`,
    icon: Star,
    color: "text-foreground",
    bgColor: "bg-secondary",
  },
  {
    label: "At-Risk Tickets",
    value: pulseStats.atRiskTickets,
    icon: AlertTriangle,
    color: "text-destructive",
    bgColor: "bg-destructive/10",
    highlight: true,
  },
];

export function PulseStats() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05, duration: 0.3 }}
          className={`rounded-xl border border-border bg-card p-4 transition-shadow hover:shadow-card ${
            stat.highlight ? "ring-1 ring-destructive/20" : ""
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {stat.label}
            </span>
            <div className={`${stat.bgColor} ${stat.color} p-1.5 rounded-lg`}>
              <stat.icon className="h-3.5 w-3.5" />
            </div>
          </div>
          <p
            className={`text-2xl font-bold tabular-nums ${stat.highlight ? "text-destructive" : "text-foreground"}`}
          >
            {stat.value}
          </p>
        </motion.div>
      ))}
    </div>
  );
}
