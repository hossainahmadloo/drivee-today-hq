import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  HANDOFF_DISPOSITIONS,
  HANDOFF_SENTIMENTS,
  type HandbackData,
  type HandoffDisposition,
  type HandoffSentiment,
  type Task,
} from "@/lib/tasks-data";
import { Sparkles, ArrowLeftRight } from "lucide-react";

export function HandbackDialog({
  task,
  open,
  onClose,
  onReturn,
  onReturnWithoutChanges,
}: {
  task: Task | null;
  open: boolean;
  onClose: () => void;
  onReturn: (data: HandbackData) => void;
  onReturnWithoutChanges: () => void;
}) {
  const [nextAction, setNextAction] = useState("");
  const [nextActionDate, setNextActionDate] = useState("");
  const [disposition, setDisposition] = useState<HandoffDisposition | "">("");
  const [commitments, setCommitments] = useState("");
  const [constraints, setConstraints] = useState("");
  const [customerUpdates, setCustomerUpdates] = useState("");
  const [sentiment, setSentiment] = useState<HandoffSentiment | "">("");
  const [summary, setSummary] = useState("");

  useEffect(() => {
    if (open) {
      setNextAction("");
      setNextActionDate("");
      setDisposition("");
      setCommitments("");
      setConstraints("");
      setCustomerUpdates("");
      setSentiment("");
      setSummary("");
    }
  }, [open, task?.id]);

  const canSubmit = nextAction.trim().length > 0 && disposition !== "";

  const submit = () => {
    if (!canSubmit) return;
    onReturn({
      nextAction: nextAction.trim(),
      nextActionDate: nextActionDate || undefined,
      disposition: disposition as HandoffDisposition,
      commitments: commitments.trim() || undefined,
      constraints: constraints.trim() || undefined,
      customerUpdates: customerUpdates.trim() || undefined,
      sentiment: (sentiment || undefined) as HandoffSentiment | undefined,
      summary: summary.trim() || undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowLeftRight className="h-4 w-4 text-ai" />
            Return to AI
          </DialogTitle>
          <DialogDescription>
            {task?.entitySnapshot?.name
              ? `Hand control of ${task.entitySnapshot.name} back to the AI with everything it needs to continue.`
              : "Hand control back to the AI with everything it needs to continue."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <Field label="Next action" required helper="What should the AI do next?">
            <Input
              autoFocus
              value={nextAction}
              onChange={(e) => setNextAction(e.target.value)}
              placeholder="e.g. Follow up Friday with payment options"
            />
          </Field>

          <Field label="Next action date" helper="Optional — when should it happen?">
            <Input
              type="datetime-local"
              value={nextActionDate}
              onChange={(e) => setNextActionDate(e.target.value)}
            />
          </Field>

          <Field label="Disposition" required>
            <select
              value={disposition}
              onChange={(e) => setDisposition(e.target.value as HandoffDisposition)}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="">Select a disposition…</option>
              {HANDOFF_DISPOSITIONS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Commitments made" helper="Anything you promised the customer?">
            <Textarea
              value={commitments}
              onChange={(e) => setCommitments(e.target.value)}
              placeholder="e.g. Promised to email the Carfax by 5pm"
              rows={2}
            />
          </Field>

          <Field label="Constraints / do-not" helper="Anything the AI should avoid?">
            <Textarea
              value={constraints}
              onChange={(e) => setConstraints(e.target.value)}
              placeholder="e.g. Don't quote financing yet — waiting on credit decision"
              rows={2}
            />
          </Field>

          <Field
            label="Customer updates"
            helper="Budget, timeline, vehicle, financing, trade-in, etc."
          >
            <Textarea
              value={customerUpdates}
              onChange={(e) => setCustomerUpdates(e.target.value)}
              placeholder="e.g. Bumped budget to $48k, wants delivery before May 15"
              rows={2}
            />
          </Field>

          <Field label="Sentiment">
            <select
              value={sentiment}
              onChange={(e) => setSentiment(e.target.value as HandoffSentiment | "")}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="">Not specified</option>
              {HANDOFF_SENTIMENTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Summary">
            <Textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Short recap of what happened while you owned the conversation"
              rows={3}
            />
          </Field>
        </div>

        <div className="mt-2 flex items-center justify-between gap-3 border-t border-border pt-4">
          <button
            onClick={onReturnWithoutChanges}
            className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Return without changes
          </button>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="ai"
              size="sm"
              disabled={!canSubmit}
              onClick={submit}
              className="gap-1.5"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Return to AI
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  required,
  helper,
  children,
}: {
  label: string;
  required?: boolean;
  helper?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold">
        {label}
        {required && <span className="ml-1 text-destructive">*</span>}
      </Label>
      {children}
      {helper && <p className="text-[11px] text-muted-foreground">{helper}</p>}
    </div>
  );
}
