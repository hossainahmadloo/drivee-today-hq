import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Phone, Sparkles, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { mockCustomers, type Customer } from "@/lib/review-max-data";

const MotionPanelCard = motion.create(PanelCard);

const statusConfig = {
  "at-risk": { label: "At Risk", icon: AlertTriangle, tone: "critical" as StatusTone },
  resolved: { label: "Resolved", icon: CheckCircle2, tone: "positive" as StatusTone },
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
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
  }, []);
  const atRiskCustomers = mockCustomers.filter(
    (c) => c.status === "at-risk" || (c.status === "resolved" && (c.sentimentScore ?? 5) < 3),
  );

  if (atRiskCustomers.length === 0) {
    return (
      <Panel
        title="Action Queue"
        icon={<CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground" />}
      >
        <PanelCard className="flex flex-col items-center justify-center py-6 text-center">
          <div className="bg-success/10 p-2.5 rounded-full mb-2">
            <CheckCircle2 className="h-5 w-5 text-success" />
          </div>
          <h3 className="font-semibold text-xs text-foreground mb-0.5">System Healthy</h3>
          <p className="text-xs text-muted-foreground">No at-risk customers right now.</p>
        </PanelCard>
      </Panel>
    );
  }

  return (
    <Panel
      title="Action Queue"
      count={atRiskCustomers.length}
      icon={<AlertTriangle className="h-3.5 w-3.5 text-destructive" />}
      action={
        <StatusBadge tone="critical">
          {atRiskCustomers.filter((c) => c.status === "at-risk").length} needs attention
        </StatusBadge>
      }
    >
      <div className="overflow-x-auto pb-1">
        <div className="flex gap-2.5">
          {atRiskCustomers.map((customer, i) => {
            const cfg =
              statusConfig[customer.status as "at-risk" | "resolved"] ?? statusConfig["at-risk"];
            const lastCompleted = [...customer.sequence]
              .reverse()
              .find((s) => s.completedAt)?.completedAt;
            const timeSince =
              lastCompleted && now
                ? Math.max(
                    1,
                    Math.floor((now - new Date(lastCompleted).getTime()) / (1000 * 60 * 60)),
                  )
                : null;

            return (
              <MotionPanelCard
                key={customer.id}
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => onSelectCustomer(customer)}
                interactive
                padding="sm"
                className="min-w-[240px] max-w-[280px] shrink-0"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-xs font-semibold text-foreground">{customer.name}</p>
                    <p className="text-xs text-muted-foreground">{customer.vehicle}</p>
                  </div>
                  <StatusBadge tone={cfg.tone}>{cfg.label}</StatusBadge>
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
              </MotionPanelCard>
            );
          })}
        </div>
      </div>
    </Panel>
  );
}
