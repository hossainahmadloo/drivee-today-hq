import { Clock, Zap, X, Send, Edit3 } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Customer, SequenceStep } from "@/lib/review-max-data";

export type NextAI = {
  step: SequenceStep;
  channelType: "SMS" | "Email" | "Review Request";
  scheduledDate: Date;
  progress: number;
  previewMessage: string;
  countdown: string;
  status: "Sending Soon" | "Scheduled";
  isSoon: boolean;
};

export function getNextAIAction(customer: Customer): NextAI | null {
  const waitingStep = customer.sequence.find((s) => s.status === "waiting");
  if (!waitingStep) return null;

  const scheduledDate = waitingStep.scheduledAt
    ? new Date(waitingStep.scheduledAt)
    : new Date(Date.now() + 86400000 * 3);
  const now = new Date();
  const diff = scheduledDate.getTime() - now.getTime();
  const totalWindow = 7 * 24 * 60 * 60 * 1000;
  const progress = Math.max(0, Math.min(1, 1 - diff / totalWindow));

  const channelType: NextAI["channelType"] =
    waitingStep.type === "sms" ? "SMS" : waitingStep.type === "email" ? "Email" : "Review Request";

  const first = customer.name.split(" ")[0];
  let previewMessage = "";
  if (waitingStep.type === "sms") {
    previewMessage = `Hi ${first}, just checking in on your new ${customer.vehicle}! How's everything going? — ${customer.salesperson}`;
  } else if (waitingStep.type === "email") {
    previewMessage = `Follow-up email about ${customer.vehicle} purchase experience and satisfaction check.`;
  } else {
    previewMessage = `Review request with direct link to leave feedback on Google Reviews.`;
  }

  const isSoon = diff < 24 * 60 * 60 * 1000;
  return {
    step: waitingStep,
    channelType,
    scheduledDate,
    progress,
    previewMessage,
    countdown: waitingStep.countdown || "Soon",
    status: isSoon ? "Sending Soon" : "Scheduled",
    isSoon,
  };
}

interface Props {
  nextAI: NextAI;
  onEdit: () => void;
  onSendNow: () => void;
  onCancel: () => void;
  /** Compact = used in workspace right-rail. */
  compact?: boolean;
  cancelled?: boolean;
}

export function NextAIActionCard({
  nextAI,
  onEdit,
  onSendNow,
  onCancel,
  compact,
  cancelled,
}: Props) {
  return (
    <div
      className={`rounded-xl border border-ai/20 bg-ai-soft/40 ${compact ? "p-3" : "p-3.5"} shadow-soft`}
    >
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-ai/15 text-ai">
            <Zap className="h-3 w-3" />
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ai">
            Next AI action
          </span>
        </div>
        <StatusBadge tone={cancelled ? "neutral" : nextAI.isSoon ? "positive" : "ai"}>
          {cancelled ? "Cancelled" : nextAI.status}
        </StatusBadge>
      </div>

      <div className="mb-2 flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
        <span className="font-semibold text-foreground">{nextAI.channelType}</span>
        <span className="text-foreground/30">·</span>
        <Clock className="h-2.5 w-2.5" />
        <span className="num">
          {nextAI.scheduledDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })} at{" "}
          {nextAI.scheduledDate.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
        </span>
      </div>

      <div className="relative mb-1.5 h-1.5 overflow-hidden rounded-full bg-muted/60">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-ai/60 to-ai transition-all duration-1000"
          style={{ width: `${cancelled ? 0 : nextAI.progress * 100}%` }}
        />
      </div>
      <div className="mb-2.5 flex items-center justify-between text-[10.5px] text-muted-foreground">
        <span>Now</span>
        <span className="num font-semibold text-foreground">
          {cancelled ? "Paused" : `In ${nextAI.countdown}`}
        </span>
      </div>

      {!compact && (
        <div className="mb-2.5 rounded-lg border border-border/60 bg-background/70 px-2.5 py-2">
          <p className="line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">
            {nextAI.previewMessage}
          </p>
        </div>
      )}

      <div className="flex items-center gap-1.5">
        <button
          onClick={onEdit}
          className="inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-muted"
        >
          <Edit3 className="h-2.5 w-2.5" />
          Edit
        </button>
        <button
          onClick={onCancel}
          disabled={cancelled}
          className="inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-destructive/20 bg-card px-2 py-1 text-[11px] font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <X className="h-2.5 w-2.5" />
          {cancelled ? "Cancelled" : "Cancel"}
        </button>
        <button
          onClick={onSendNow}
          disabled={cancelled}
          className="inline-flex flex-1 items-center justify-center gap-1 rounded-md bg-ai px-2 py-1 text-[11px] font-semibold text-ai-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-2.5 w-2.5" />
          Send
        </button>
      </div>
    </div>
  );
}
