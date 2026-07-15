import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { Inbox, FileText, Calculator, Landmark, FileOutput, Sparkles } from "lucide-react";
import { useMemo } from "react";

export const Route = createFileRoute("/desk")({
  head: () => ({
    meta: [
      { title: "Drivee Deal Desk" },
      {
        name: "description",
        content:
          "Drivee Deal Desk — AI-assisted desking for independent auto dealers. Live deals, scenario builder, lender match, and customer-ready output in one workspace.",
      },
      { property: "og:title", content: "Drivee Deal Desk" },
      {
        property: "og:description",
        content:
          "Modern AI desking system for dealerships. Salesperson and manager work the same live deal in real time.",
      },
    ],
  }),
  component: DeskLayout,
});

const sections = [
  { to: "/desk", label: "Deal Inbox", icon: Inbox, end: true, hint: "Today" },
  { to: "/desk/brief", label: "Pre-Desk Brief", icon: FileText, end: false, hint: "AI" },
  { to: "/desk/scenario", label: "Scenario Builder", icon: Calculator, end: false, hint: "Live" },
  { to: "/desk/lender", label: "Lender Match", icon: Landmark, end: false, hint: "Match" },
  { to: "/desk/output", label: "Deal Output", icon: FileOutput, end: false, hint: "Share" },
] as const;

function DeskLayout() {
  const loc = useLocation();
  const activePath = loc.pathname;
  const crumb = useMemo(() => {
    const found = sections.find((s) => (s.end ? activePath === s.to : activePath.startsWith(s.to)));
    return found?.label ?? "Deal Desk";
  }, [activePath]);

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] w-full overflow-hidden bg-background">
      {/* Inner left chrome */}
      <aside className="hidden w-[232px] shrink-0 flex-col border-r border-panel-border bg-panel md:flex">
        <div className="flex items-center gap-2 px-4 pb-3 pt-4">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-foreground text-background">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-[13px] font-semibold tracking-tight">Deal Desk</span>
            <span className="text-[10.5px] uppercase tracking-wide text-muted-foreground">
              AI-assisted desking
            </span>
          </div>
        </div>

        <div className="px-2 pt-3">
          <div className="px-2 pb-1 text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            Workspace
          </div>
          <nav className="flex flex-col gap-0.5">
            {sections.map((s) => {
              const Icon = s.icon;
              const isActive = s.end ? activePath === s.to : activePath.startsWith(s.to);
              return (
                <Link
                  key={s.to}
                  to={s.to}
                  activeOptions={{ exact: s.end }}
                  className={`group flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors ${
                    isActive
                      ? "bg-card font-semibold text-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4 opacity-80" />
                  <span className="flex-1 truncate">{s.label}</span>
                  <span
                    className={`text-[9.5px] uppercase tracking-wide ${
                      isActive ? "text-foreground/60" : "text-muted-foreground/70"
                    }`}
                  >
                    {s.hint}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-3">
          <div className="ai-surface rounded-lg p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
              <span className="ai-dot" />
              Drivee AI · live
            </div>
            <p className="mt-1 text-[11.5px] leading-snug text-muted-foreground">
              Watching 6 live deals. 3 need your attention now.
            </p>
          </div>
        </div>
      </aside>

      {/* Right pane */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-background/80 px-5 text-[12px]">
          <span className="text-muted-foreground">Deal Desk</span>
          <span className="text-muted-foreground/60">/</span>
          <span className="font-semibold text-foreground">{crumb}</span>
          <span className="ml-auto flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span className="ai-dot" />
            Real-time sync · Manager mode · Diane Foster
          </span>
        </div>
        <div className="min-h-0 flex-1 overflow-hidden">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
