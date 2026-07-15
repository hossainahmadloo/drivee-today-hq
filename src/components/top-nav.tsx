import { Link } from "@tanstack/react-router";
import { Bell, Moon, Sun, Check } from "lucide-react";
import { useTheme } from "./theme-provider";
import { useRole } from "./role-context";
import type { Role } from "@/lib/mock-data";
import { useState, useRef, useEffect } from "react";
import { HandoffsTopBarButton } from "./today3/CustomerWaiting";

const tabs = [
  { label: "Today", to: "/today3" },
  { label: "Leads", to: "/leads" },
  { label: "Conversations", to: "/conversations2" },
  { label: "Teams", to: "/teams" },
  { label: "Tasks", to: "/tasks" },
  { label: "Appointments", to: "/appointments" },
  { label: "Workflows", to: "/workflows" },
  { label: "Insights", to: "/insights" },
  { label: "Review Max", to: "/review-max2" },
  { label: "Cartelligent", to: "/cartelligent" },
] as const;

const roleLabels: Record<Role, string> = {
  bdc: "BDC Agent",
  manager: "Sales Manager",
  owner: "GM / Owner",
};

export function TopNav() {
  const { theme, toggle } = useTheme();
  const { role, setRole } = useRole();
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
    <header className="glass sticky top-0 z-50 border-b border-border">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-6 px-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path d="M5 12c0-3.866 3.134-7 7-7s7 3.134 7 7" strokeLinecap="round" />
              <circle cx="12" cy="14" r="2" fill="currentColor" />
            </svg>
          </div>
          <span className="text-[15px] font-semibold tracking-tight">Drivee</span>
          <span className="rounded-md bg-ai-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ai">
            AI
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 md:flex">
          {tabs.map((t) => (
            <Link
              key={t.to}
              to={t.to}
              className="rounded-md px-2.5 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              activeProps={{
                className:
                  "rounded-md px-2.5 py-1.5 text-[13px] font-semibold text-foreground bg-muted",
              }}
            >
              {t.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <HandoffsTopBarButton />

          <button className="relative flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <Bell className="h-4 w-4" />
            <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-ai ring-2 ring-background" />
          </button>

          <div ref={ref} className="relative ml-1">
            <button
              onClick={() => setOpen((o) => !o)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-ai to-primary text-[11px] font-semibold text-ai-foreground ring-offset-background transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              aria-label="Account settings"
            >
              SA
            </button>
            {open && (
              <div className="absolute right-0 top-full mt-1.5 w-60 overflow-hidden rounded-lg border border-border bg-popover shadow-elevated">
                <div className="px-3 py-2.5 border-b border-border/60">
                  <div className="text-[13px] font-semibold text-foreground">Sarah Anderson</div>
                  <div className="text-[11px] text-muted-foreground">{roleLabels[role]}</div>
                </div>

                <div className="px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Role
                </div>
                {(Object.keys(roleLabels) as Role[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => {
                      setRole(r);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-[13px] transition-colors hover:bg-muted ${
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
                    className="flex w-full items-center justify-between px-3 py-2 text-left text-[13px] text-foreground transition-colors hover:bg-muted"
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
