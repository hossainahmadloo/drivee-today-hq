import { useEffect, useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { useSubscription } from "./subscription-context";

const DISMISS_KEY = "subscription_banner_dismissed_until";

export function SubscriptionBanner() {
  const { state, daysRemaining } = useSubscription();
  const navigate = useNavigate();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const until = window.localStorage.getItem(DISMISS_KEY);
    if (until && Date.now() < parseInt(until, 10)) setDismissed(true);
  }, []);

  const days = daysRemaining();
  const isPending = state.status === "pending";
  const isTrialEnding = state.status === "trial" && days <= 3 && !state.hasCardOnFile;

  if (!isPending && !isTrialEnding) return null;
  if (isTrialEnding && dismissed) return null;

  const message = isPending
    ? `Payment failed. You have ${days} ${days === 1 ? "day" : "days"} to update your payment method or your account will be paused.`
    : `Trial ending in ${days} ${days === 1 ? "day" : "days"}. Add a payment method to continue uninterrupted.`;

  const ctaLabel = isPending ? "Update payment" : "Add payment method";

  return (
    <div className="flex w-full items-center justify-between gap-3 border-b border-warning/30 bg-warning/12 px-4 py-2 text-[12.5px]">
      <div className="flex min-w-0 items-center gap-2 text-warning">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{message}</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => navigate({ to: "/settings", search: { section: "billing" } })}
          className="rounded-md bg-warning px-3 py-1 text-[12px] font-semibold text-warning-foreground transition hover:opacity-90"
        >
          {ctaLabel}
        </button>
        {isTrialEnding && (
          <button
            onClick={() => {
              window.localStorage.setItem(DISMISS_KEY, String(Date.now() + 24 * 60 * 60 * 1000));
              setDismissed(true);
            }}
            className="flex h-6 w-6 items-center justify-center rounded text-warning hover:bg-warning/15"
            aria-label="Dismiss"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
