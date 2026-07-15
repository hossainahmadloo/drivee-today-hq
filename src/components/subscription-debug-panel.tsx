import { useState } from "react";
import { Bug, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { useSubscription, type SubscriptionStatus } from "./subscription-context";

const STATUSES: SubscriptionStatus[] = ["trial", "active", "pending", "expired"];

const STATUS_TONES: Record<SubscriptionStatus, StatusTone> = {
  trial: "ai",
  active: "positive",
  pending: "warning",
  expired: "critical",
};

function isDebugVisible() {
  if (import.meta.env.DEV) return true;
  if (typeof window === "undefined") return false;
  if (window.location.hostname.includes("lovable.app")) return true;
  return localStorage.getItem("subscriptionDebug") === "show";
}

export function SubscriptionDebugPanel() {
  const [open, setOpen] = useState(false);
  const { state, setStatus, setTrialDays, setGraceDays, extendTrial, addOrUpdateCard, removeCard } =
    useSubscription();

  if (!isDebugVisible()) return null;

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[11px] font-semibold text-muted-foreground shadow-elevated hover:text-foreground"
      >
        <Bug className="h-3.5 w-3.5" />
        Sub debug
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-[280px] rounded-xl border border-border bg-card p-3 shadow-elevated">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          <Bug className="h-3.5 w-3.5" />
          Subscription debug
        </div>
        <button
          onClick={() => setOpen(false)}
          className="text-muted-foreground hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mb-3 flex items-center justify-between">
        <span className="text-[11px] text-muted-foreground">Current</span>
        <StatusBadge tone={STATUS_TONES[state.status]}>{state.status}</StatusBadge>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-1.5">
        {STATUSES.map((s) => (
          <Button
            key={s}
            size="sm"
            variant={state.status === s ? "default" : "outline"}
            className="h-7 text-[11px] capitalize"
            onClick={() => setStatus(s)}
          >
            {s}
          </Button>
        ))}
      </div>

      <div className="mb-3 grid grid-cols-2 gap-2">
        <div>
          <Label className="text-[10px] text-muted-foreground">Trial days</Label>
          <Input
            type="number"
            className="h-7 text-[12px]"
            value={state.trialDays}
            onChange={(e) => setTrialDays(parseInt(e.target.value || "0", 10))}
          />
        </div>
        <div>
          <Label className="text-[10px] text-muted-foreground">Grace days</Label>
          <Input
            type="number"
            className="h-7 text-[12px]"
            value={state.graceDays}
            onChange={(e) => setGraceDays(parseInt(e.target.value || "0", 10))}
          />
        </div>
      </div>

      <Button
        size="sm"
        variant="outline"
        className="mb-3 h-7 w-full text-[11px]"
        onClick={() => extendTrial(7)}
      >
        Extend trial by 7 days
      </Button>

      <div className="flex items-center justify-between rounded-md border border-border bg-muted/30 px-2.5 py-1.5">
        <Label className="text-[11px]">Card on file</Label>
        <Switch
          checked={state.hasCardOnFile}
          onCheckedChange={(v) => {
            if (v) {
              addOrUpdateCard({
                brand: "visa",
                last3: "242",
                numberLength: 16,
                expMonth: 12,
                expYear: 2030,
                cardholderName: "Demo Owner",
                zip: "94107",
                role: "primary",
              });
            } else {
              removeCard();
            }
          }}
        />
      </div>
    </div>
  );
}
