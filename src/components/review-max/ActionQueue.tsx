import { motion } from "framer-motion";
import { Phone, Sparkles, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { mockCustomers, type Customer } from "@/lib/review-max-data";

const statusConfig = {
  "at-risk": {
    label: "At Risk",
    icon: AlertTriangle,
    className: "bg-destructive/10 text-destructive border-destructive/20",
  },
  resolved: {
    label: "Resolved",
    icon: CheckCircle2,
    className: "bg-success/10 text-success border-success/20",
  },
} as const;

function SentimentBar({ score }: { score: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <div
          key={s}
          className={`h-1.5 w-3 rounded-full ${
            s <= score
              ? score <= 2
                ? "bg-destructive"
                : score <= 3
                  ? "bg-warning"
                  : "bg-success"
              : "bg-border"
          }`}
        />
      ))}
    </div>
  );
}

interface Props {
  onSelectCustomer: (customer: Customer) => void;
}

export function ActionQueue({ onSelectCustomer }: Props) {
  const atRiskCustomers = mockCustomers.filter(
    (c) => c.status === "at-risk" || (c.status === "resolved" && (c.sentimentScore ?? 5) < 3),
  );

  if (atRiskCustomers.length === 0) {
    return (
      <div className="rounded-xl bg-muted/30 border border-border/50 p-4">
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <div className="bg-success/10 p-2.5 rounded-full mb-2">
            <CheckCircle2 className="h-5 w-5 text-success" />
          </div>
          <h3 className="font-semibold text-xs text-foreground mb-0.5">System Healthy</h3>
          <p className="text-xs text-muted-foreground">No at-risk customers right now.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-destructive/[0.03] border border-destructive/10 p-3">
      <div className="flex items-center gap-2 mb-2.5">
        <AlertTriangle className="h-3.5 w-3.5 text-destructive" />
        <h3 className="text-xs font-semibold text-foreground">Action Queue</h3>
        <Badge
          variant="outline"
          className="text-xs bg-destructive/10 text-destructive border-destructive/20 ml-auto"
        >
          {atRiskCustomers.filter((c) => c.status === "at-risk").length} needs attention
        </Badge>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="flex gap-2.5">
          {atRiskCustomers.map((customer, i) => {
            const cfg =
              statusConfig[customer.status as "at-risk" | "resolved"] ?? statusConfig["at-risk"];
            const lastCompleted = [...customer.sequence]
              .reverse()
              .find((s) => s.completedAt)?.completedAt;
            const timeSince = lastCompleted
              ? Math.max(
                  1,
                  Math.floor((Date.now() - new Date(lastCompleted).getTime()) / (1000 * 60 * 60)),
                )
              : null;

            return (
              <motion.div
                key={customer.id}
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => onSelectCustomer(customer)}
                className={`rounded-lg p-3 border border-border bg-card cursor-pointer hover:shadow-card transition-shadow min-w-[240px] max-w-[280px] shrink-0 ${
                  customer.status === "at-risk" ? "ring-1 ring-destructive/15" : ""
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-xs font-semibold text-foreground">{customer.name}</p>
                    <p className="text-xs text-muted-foreground">{customer.vehicle}</p>
                  </div>
                  <Badge variant="outline" className={`text-sm ${cfg.className}`}>
                    {cfg.label}
                  </Badge>
                </div>

                <div className="flex items-center gap-2 mb-2">
                  <SentimentBar score={customer.sentimentScore ?? 0} />
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {customer.sentimentScore}/5
                  </span>
                  {timeSince !== null && (
                    <span className="text-xs text-muted-foreground ml-auto flex items-center gap-0.5">
                      <Clock className="h-2.5 w-2.5" />
                      {timeSince}h ago
                    </span>
                  )}
                </div>

                {customer.feedback && (
                  <p className="text-sm text-muted-foreground leading-relaxed mb-2 line-clamp-2 italic">
                    "{customer.feedback}"
                  </p>
                )}

                {customer.status === "at-risk" && (
                  <div className="flex gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-6 text-xs flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                    >
                      <Phone className="h-2.5 w-2.5 mr-1" />
                      Call Now
                    </Button>
                    <Button
                      size="sm"
                      className="h-6 text-xs flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCustomer(customer);
                      }}
                    >
                      <Sparkles className="h-2.5 w-2.5 mr-1" />
                      View AI Draft
                    </Button>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
