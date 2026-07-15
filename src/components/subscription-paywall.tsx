import { Lock, LifeBuoy } from "lucide-react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useSubscription } from "./subscription-context";
import { useRole } from "./role-context";

export function SubscriptionPaywall({ children }: { children: React.ReactNode }) {
  const { state } = useSubscription();
  const { role } = useRole();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (r) => r.location.pathname });

  if (state.status !== "expired") return <>{children}</>;

  const whitelisted = pathname.startsWith("/settings") || pathname === "/support";
  if (whitelisted) return <>{children}</>;

  const isOwner = role === "owner";

  return (
    <div className="relative">
      <div className="pointer-events-none select-none opacity-30">{children}</div>
      <div className="absolute inset-0 z-40 flex items-center justify-center bg-background/95 px-6 backdrop-blur-sm">
        <div className="w-full max-w-[440px] rounded-2xl border border-border bg-card p-8 text-center shadow-elevated">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/15">
            <Lock className="h-6 w-6 text-destructive" />
          </div>
          <h2 className="mt-4 text-[20px] font-semibold tracking-tight text-foreground">
            Your subscription has ended
          </h2>
          <p className="mt-2 text-[13px] text-muted-foreground">
            {isOwner
              ? "Drivee features are paused until your subscription is restored. Add a payment method to continue."
              : "Drivee features are paused. Contact your dealership owner to restore access."}
          </p>
          {isOwner && (
            <Button
              className="mt-6 w-full"
              onClick={() => navigate({ to: "/settings", search: { section: "billing" } })}
            >
              Restore access
            </Button>
          )}
          <button
            onClick={() => navigate({ to: "/support" })}
            className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground hover:text-foreground"
          >
            <LifeBuoy className="h-3.5 w-3.5" />
            Need help? Contact support →
          </button>
        </div>
      </div>
    </div>
  );
}
