import { Bell, Moon, Sun, Check, PanelLeft, Sparkles } from "lucide-react";
import { useTheme } from "./theme-provider";
import { useRole } from "./role-context";
import type { Role } from "@/lib/mock-data";
import { useState, useRef, useEffect } from "react";
import { HandoffsTopBarButton } from "./today3/CustomerWaiting";
import { useSidebar } from "@/components/ui/sidebar";
import { useRouterState, useNavigate } from "@tanstack/react-router";
import { useSubscription } from "./subscription-context";

const roleLabels: Record<Role, string> = {
  bdc: "BDC Agent",
  manager: "Sales Manager",
  owner: "GM / Owner",
};

const PAGE_TITLES: Record<string, string> = {
  "/": "Today",
  "/today3": "Today",
  "/leads": "Leads",
  "/leads2": "Leads",
  "/conversations2": "Conversations",
  "/tasks": "Tasks",
  "/appointments": "Appointments",
  "/teams": "Teams",
  "/workflows": "Workflows",
  "/insights": "Insights",
  "/review-max2": "Review Max",
  "/cartelligent": "Cartelligent",
  "/auto-marketing": "Auto Marketing",
  "/campaign": "Campaign",
  "/knowledge-base": "Knowledge Base",
  "/settings": "Settings",
  "/support": "Support",
};

export function AppHeader() {
  const { theme, toggle } = useTheme();
  const { role, setRole } = useRole();
  const { toggleSidebar } = useSidebar();
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const pageTitle = PAGE_TITLES[pathname];
  const navigate = useNavigate();
  const { state: subState, daysRemaining } = useSubscription();
  const trialDays = daysRemaining();
  const showTrialChip = subState.status === "trial";
  const trialUrgent = showTrialChip && trialDays <= 3;

  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <header className="glass sticky top-0 z-30 border-b border-border/60">
      <div className="flex h-12 items-center gap-2 px-4">
        <button
          onClick={toggleSidebar}
          className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
          aria-label="Toggle sidebar"
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        {pageTitle && (
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground/60">›</span>
            <span className="text-sm font-semibold text-foreground">{pageTitle}</span>
          </div>
        )}

        <div className="ml-auto flex items-center gap-1.5">
          {showTrialChip && (
            <button
              onClick={() => navigate({ to: "/settings", search: { section: "billing" } })}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                trialUrgent
                  ? "border-warning/30 bg-warning/15 text-warning hover:bg-warning/25"
                  : "border-ai/25 bg-ai-soft text-ai hover:bg-ai-soft/80"
              }`}
            >
              <Sparkles className="h-3 w-3" />
              Trial · {trialDays}d left
            </button>
          )}
          <HandoffsTopBarButton />

          <button className="relative flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <Bell className="h-4 w-4" />
            <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-ai ring-2 ring-background" />
          </button>

          <div ref={ref} className="relative ml-1">
            <button
              onClick={() => setOpen((o) => !o)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-ai to-primary text-xs font-semibold text-ai-foreground ring-offset-background transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              aria-label="Account settings"
            >
              SA
            </button>
            {open && (
              <div className="absolute right-0 top-full mt-1.5 w-60 overflow-hidden rounded-lg border border-border bg-popover shadow-elevated">
                <div className="border-b border-border/60 px-3 py-2.5">
                  <div className="text-sm font-semibold text-foreground">Sarah Anderson</div>
                  <div className="text-xs text-muted-foreground">{roleLabels[role]}</div>
                </div>

                <div className="px-3 pt-2 pb-1 text-2xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Role
                </div>
                {(Object.keys(roleLabels) as Role[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => {
                      setRole(r);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-sm transition-colors hover:bg-muted ${
                      r === role ? "font-semibold text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {roleLabels[r]}
                    {r === role && <Check className="h-3.5 w-3.5 text-ai" />}
                  </button>
                ))}

                <div className="mt-1 border-t border-border/60">
                  <button
                    onClick={() => toggle()}
                    className="flex w-full items-center justify-between px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-muted"
                  >
                    <span className="inline-flex items-center gap-2">
                      {theme === "dark" ? (
                        <Sun className="h-3.5 w-3.5" />
                      ) : (
                        <Moon className="h-3.5 w-3.5" />
                      )}
                      Dark mode
                    </span>
                    <span
                      className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                        theme === "dark" ? "bg-ai" : "bg-muted"
                      }`}
                    >
                      <span
                        className={`inline-block h-3 w-3 transform rounded-full bg-background shadow transition-transform ${
                          theme === "dark" ? "translate-x-3.5" : "translate-x-0.5"
                        }`}
                      />
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
