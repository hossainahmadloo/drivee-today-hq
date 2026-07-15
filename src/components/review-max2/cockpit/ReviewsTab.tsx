import { Star, ExternalLink, Sparkles } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Customer } from "@/lib/review-max-data";

export function ReviewsTab({ customer }: { customer: Customer }) {
  const hasOutcome = customer.sequence.some(
    (s) => s.type === "outcome" && (s.status === "positive" || s.status === "negative"),
  );
  const score = customer.sentimentScore;

  if (!hasOutcome || score === null) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card/50 p-6 text-center">
        <Sparkles className="mx-auto h-4 w-4 text-muted-foreground" />
        <p className="mt-2 text-[12px] text-muted-foreground">
          No review yet — sequence still in progress.
        </p>
      </div>
    );
  }

  const isPositive = score >= 4;
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-border bg-card p-3 shadow-soft">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-3.5 w-3.5 ${
                  i < score ? "fill-warning text-warning" : "text-muted-foreground/30"
                }`}
              />
            ))}
            <span className="num ml-1 text-[12px] font-semibold text-foreground">{score}/5</span>
          </div>
          <StatusBadge tone={isPositive ? "positive" : "critical"}>
            {isPositive ? "Posted" : "Private"}
          </StatusBadge>
        </div>
        {customer.feedback && (
          <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/90">
            "{customer.feedback}"
          </p>
        )}
        {isPositive && (
          <button className="mt-2.5 inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-muted">
            <ExternalLink className="h-3 w-3" /> View on Google
          </button>
        )}
      </div>

      <div>
        <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Sentiment history
        </div>
        <div className="space-y-1.5">
          {customer.actionLog.length === 0 ? (
            <div className="rounded-lg border border-border bg-card/50 p-2.5 text-[11.5px] text-muted-foreground">
              No history events recorded.
            </div>
          ) : (
            customer.actionLog.map((log, i) => (
              <div
                key={i}
                className="flex items-start gap-2 rounded-lg border border-border bg-card p-2.5"
              >
                <div className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-ai" />
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-medium text-foreground">{log.action}</p>
                  <p className="text-[10.5px] text-muted-foreground">
                    {new Date(log.date).toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}{" "}
                    · {log.by}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
