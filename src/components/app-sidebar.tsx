import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Sun,
  Users,
  MessageSquare,
  CheckSquare,
  Calendar,
  UsersRound,
  Workflow,
  BarChart3,
  Star,
  Car,
  Search,
  ChevronsLeft,
  PanelLeftOpen,
  Sparkles,
  Settings,
  HelpCircle,
  Zap,
  Target,
  Brain,
  X,
  GraduationCap,
  BookOpen,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useTasks } from "./tasks/tasks-context";
import { useWalkthrough, TOPICS } from "./walkthrough/walkthrough";

type NavItem = {
  label: string;
  to: string;
  icon: typeof Sun;
  shortcut?: string;
  badge?: number;
};

const SEARCH_INDEX: { label: string; to: string; icon: typeof Sun; group: string }[] = [
  { label: "Today", to: "/today3", icon: Sun, group: "Pinned" },
  { label: "Leads", to: "/leads", icon: Users, group: "Pinned" },
  { label: "Conversations", to: "/conversations2", icon: MessageSquare, group: "Pinned" },
  { label: "Tasks", to: "/tasks", icon: CheckSquare, group: "Pinned" },
  { label: "Appointments", to: "/appointments", icon: Calendar, group: "Pinned" },
  { label: "Teams", to: "/teams", icon: UsersRound, group: "Workspace" },
  { label: "Workflows", to: "/workflows", icon: Workflow, group: "Workspace" },
  { label: "Insights", to: "/insights", icon: BarChart3, group: "Intelligence" },
  { label: "Review Max", to: "/review-max2", icon: Star, group: "Intelligence" },
  { label: "Cartelligent", to: "/cartelligent", icon: Car, group: "Intelligence" },
  { label: "Auto Marketing", to: "/auto-marketing", icon: Zap, group: "Grow" },
  { label: "Campaign", to: "/campaign", icon: Target, group: "Grow" },
  { label: "Knowledge Base", to: "/knowledge-base", icon: Brain, group: "Admin" },
  { label: "Settings", to: "/settings", icon: Settings, group: "Admin" },
  { label: "Support", to: "/support", icon: HelpCircle, group: "Admin" },
];

function SidebarSearch({ collapsed }: { collapsed: boolean }) {
  const { toggleSidebar, setOpenMobile } = useSidebar();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef(false);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [] as typeof SEARCH_INDEX;
    return SEARCH_INDEX.filter((i) => i.label.toLowerCase().includes(q)).slice(0, 8);
  }, [query]);

  useEffect(() => setActiveIdx(0), [query]);

  useEffect(() => {
    if (!collapsed && pendingFocus.current) {
      pendingFocus.current = false;
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [collapsed]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (collapsed) {
          pendingFocus.current = true;
          toggleSidebar();
        } else {
          inputRef.current?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [collapsed, toggleSidebar]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const go = (to: string) => {
    setOpen(false);
    setQuery("");
    setOpenMobile(false);
    navigate({ to });
  };

  if (collapsed) {
    return (
      <button
        onClick={() => {
          pendingFocus.current = true;
          toggleSidebar();
        }}
        className="group mb-2 flex h-8 w-8 items-center justify-center rounded-lg border border-border/60 bg-muted/30 text-muted-foreground transition-all hover:border-ai/40 hover:bg-muted/60 hover:text-foreground"
        aria-label="Open search"
      >
        <Search className="h-3.5 w-3.5" />
      </button>
    );
  }

  return (
    <div ref={wrapRef} className="relative mb-2">
      <div className="flex h-8 w-full items-center gap-2 rounded-lg border border-border/60 bg-muted/30 px-2.5 text-xs text-muted-foreground transition-all focus-within:border-ai/40 focus-within:bg-muted/60 focus-within:text-foreground">
        <Search className="h-3.5 w-3.5 shrink-0" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => query && setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActiveIdx((i) => Math.min(i + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIdx((i) => Math.max(i - 1, 0));
            } else if (e.key === "Enter" && results[activeIdx]) {
              e.preventDefault();
              go(results[activeIdx].to);
            } else if (e.key === "Escape") {
              setOpen(false);
              setQuery("");
            }
          }}
          placeholder="Search…"
          className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        {!query && (
          <kbd className="rounded border border-border bg-background px-1 py-0 font-mono text-2xs font-medium">
            ⌘K
          </kbd>
        )}
      </div>
      {open && query && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-lg border border-border/60 bg-popover shadow-lg">
          {results.length === 0 ? (
            <div className="px-3 py-2 text-xs text-muted-foreground">No results</div>
          ) : (
            <ul className="max-h-72 overflow-y-auto py-1">
              {results.map((r, i) => (
                <li key={r.to}>
                  <button
                    onMouseEnter={() => setActiveIdx(i)}
                    onClick={() => go(r.to)}
                    className={`flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs ${
                      i === activeIdx
                        ? "bg-ai-soft/60 text-ai"
                        : "text-foreground hover:bg-muted/60"
                    }`}
                  >
                    <r.icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="flex-1 truncate">{r.label}</span>
                    <span className="text-2xs uppercase tracking-wider text-muted-foreground/70">
                      {r.group}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export function AppSidebar() {
  const { state, toggleSidebar, isMobile, setOpenMobile } = useSidebar();
  const collapsed = !isMobile && state === "collapsed";
  const closeMobile = () => {
    if (isMobile) setOpenMobile(false);
  };
  const currentPath = useRouterState({ select: (r) => r.location.pathname });
  const { tasks } = useTasks();

  const overdueCount = tasks.filter(
    (t) => t.status === "open" && t.dueAt && new Date(t.dueAt) < new Date(),
  ).length;

  const pinned: NavItem[] = [
    { label: "Today", to: "/today3", icon: Sun, shortcut: "G T" },
    { label: "Leads", to: "/leads", icon: Users, shortcut: "G L" },
    { label: "Conversations", to: "/conversations2", icon: MessageSquare, shortcut: "G C" },
    { label: "Tasks", to: "/tasks", icon: CheckSquare, shortcut: "G K", badge: overdueCount },
    { label: "Appointments", to: "/appointments", icon: Calendar, shortcut: "G A" },
  ];

  const workspace: NavItem[] = [
    { label: "Teams", to: "/teams", icon: UsersRound },
    { label: "Workflows", to: "/workflows", icon: Workflow },
  ];

  const intelligence: NavItem[] = [
    { label: "Insights", to: "/insights", icon: BarChart3 },
    { label: "Review Max", to: "/review-max2", icon: Star },
    { label: "Cartelligent", to: "/cartelligent", icon: Car },
  ];

  const grow: NavItem[] = [
    { label: "Auto Marketing", to: "/auto-marketing", icon: Zap },
    { label: "Campaign", to: "/campaign", icon: Target },
  ];

  const admin: NavItem[] = [
    { label: "Knowledge Base", to: "/knowledge-base", icon: Brain },
    { label: "Settings", to: "/settings", icon: Settings },
    { label: "Support", to: "/support", icon: HelpCircle },
  ];

  const { openPicker, start } = useWalkthrough();

  const isActive = (path: string) => currentPath === path;

  const renderItem = (item: NavItem) => {
    const active = isActive(item.to);
    return (
      <SidebarMenuItem key={item.to}>
        <SidebarMenuButton
          asChild
          isActive={active}
          tooltip={collapsed ? item.label : undefined}
          className={`group/item h-9 transition-all duration-300 ease-out group-data-[collapsible=icon]:[&>svg]:size-5 data-[active=true]:bg-gradient-to-r data-[active=true]:from-ai-soft data-[active=true]:to-ai-soft/40 data-[active=true]:text-ai data-[active=true]:font-semibold data-[active=true]:shadow-sm ${
            collapsed
              ? "hover:bg-ai-soft/80 hover:text-ai hover:shadow-[0_0_22px_-4px_hsl(var(--ai)/0.55)] data-[active=true]:shadow-[0_0_18px_-4px_hsl(var(--ai)/0.45)]"
              : ""
          }`}
        >
          <Link to={item.to} onClick={closeMobile} className="relative flex items-center gap-2.5">
            <item.icon
              className={`h-5 w-5 shrink-0 transition-transform duration-300 ${
                collapsed ? "group-hover/item:scale-110" : ""
              } ${collapsed && !active ? "text-muted-foreground/50" : ""}`}
              strokeWidth={active ? 2.25 : 1.75}
            />
            <span className="flex-1 truncate text-sm">{item.label}</span>
            {!collapsed && item.badge != null && item.badge > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-2xs font-bold text-destructive-foreground">
                {item.badge > 99 ? "99+" : item.badge}
              </span>
            )}
            {!collapsed && item.shortcut && item.badge == null && (
              <kbd className="hidden rounded border border-border bg-muted/60 px-1 py-0 font-mono text-2xs font-medium text-muted-foreground opacity-0 transition-opacity group-hover/item:opacity-100 group-data-[active=true]/item:opacity-100 sm:inline-block">
                {item.shortcut}
              </kbd>
            )}
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-border/60">
      <SidebarHeader className="relative border-b border-border/60 px-3 py-3">
        {isMobile && (
          <button
            onClick={() => setOpenMobile(false)}
            aria-label="Close menu"
            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {collapsed ? (
          <div className="flex flex-col items-center gap-2">
            <button
              onClick={toggleSidebar}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-ai/30 bg-ai-soft/40 text-ai transition-all hover:border-ai/60 hover:bg-ai-soft"
              aria-label="Expand sidebar"
              title="Expand menu"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
            <Link
              to="/"
              className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-ai via-primary to-ai"
              aria-label="Drive Command home"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 text-ai-foreground"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path d="M5 12c0-3.866 3.134-7 7-7s7 3.134 7 7" strokeLinecap="round" />
                <circle cx="12" cy="14" r="2" fill="currentColor" />
              </svg>
              <div className="absolute -inset-px rounded-lg bg-gradient-to-br from-white/20 to-transparent" />
            </Link>
          </div>
        ) : (
          <Link to="/" onClick={closeMobile} className="flex items-center gap-2.5 px-1">
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-ai via-primary to-ai">
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 text-ai-foreground"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path d="M5 12c0-3.866 3.134-7 7-7s7 3.134 7 7" strokeLinecap="round" />
                <circle cx="12" cy="14" r="2" fill="currentColor" />
              </svg>
              <div className="absolute -inset-px rounded-lg bg-gradient-to-br from-white/20 to-transparent" />
            </div>
            <div className="flex min-w-0 flex-1 items-center gap-1.5">
              <span className="text-base font-semibold tracking-tight">Drive</span>
              <span className="rounded-md bg-ai-soft px-1.5 py-0.5 text-2xs font-bold uppercase tracking-wider text-ai">
                CMD
              </span>
            </div>
          </Link>
        )}
      </SidebarHeader>

      <SidebarContent className="px-2 py-2">
        <SidebarSearch collapsed={collapsed} />

        <SidebarGroup className="pt-1">
          {!collapsed && (
            <SidebarGroupLabel className="px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
              Pinned
            </SidebarGroupLabel>
          )}
          <SidebarGroupContent>
            <SidebarMenu>{pinned.map(renderItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="pt-1">
          {!collapsed && (
            <SidebarGroupLabel className="px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
              Workspace
            </SidebarGroupLabel>
          )}
          <SidebarGroupContent>
            <SidebarMenu>{workspace.map(renderItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="pt-1">
          {!collapsed && (
            <SidebarGroupLabel className="px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
              Intelligence
            </SidebarGroupLabel>
          )}
          <SidebarGroupContent>
            <SidebarMenu>{intelligence.map(renderItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="pt-1">
          {!collapsed && (
            <SidebarGroupLabel className="px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
              Grow
            </SidebarGroupLabel>
          )}
          <SidebarGroupContent>
            <SidebarMenu>{grow.map(renderItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="pt-1">
          {!collapsed && (
            <SidebarGroupLabel className="px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
              Admin
            </SidebarGroupLabel>
          )}
          <SidebarGroupContent>
            <SidebarMenu>{admin.map(renderItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="pt-1">
          {!collapsed && (
            <SidebarGroupLabel className="px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
              Learn
            </SidebarGroupLabel>
          )}
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip={collapsed ? "Walkthroughs" : undefined}
                  onClick={() => {
                    closeMobile();
                    openPicker();
                  }}
                  className="group/item h-9 transition-all duration-300 ease-out group-data-[collapsible=icon]:[&>svg]:size-5"
                >
                  <GraduationCap
                    className={`h-5 w-5 shrink-0 ${collapsed ? "text-muted-foreground/50 group-hover/item:scale-110" : ""}`}
                    strokeWidth={1.75}
                  />
                  <span className="flex-1 truncate text-sm">Walkthroughs</span>
                  {!collapsed && (
                    <span className="rounded-md bg-ai-soft px-1.5 py-0.5 text-2xs font-bold uppercase tracking-wider text-ai">
                      New
                    </span>
                  )}
                </SidebarMenuButton>
              </SidebarMenuItem>
              {!collapsed &&
                TOPICS.map((t) => (
                  <SidebarMenuItem key={t.id}>
                    <SidebarMenuButton
                      onClick={() => {
                        closeMobile();
                        start(t.id);
                      }}
                      className="group/item h-8 pl-8 text-muted-foreground hover:text-foreground"
                    >
                      <BookOpen className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                      <span className="flex-1 truncate text-[13px]">{t.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-border/60 p-2">
        {!collapsed ? (
          <div className="space-y-2">
            <div className="rounded-lg border border-ai/20 bg-gradient-to-br from-ai-soft/60 to-transparent p-2.5">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 text-ai" />
                <span className="text-2xs font-bold uppercase tracking-wider text-ai">
                  AI Active
                </span>
              </div>
              <p className="mt-1 text-xs leading-snug text-muted-foreground">
                AI is active · monitoring leads
              </p>
            </div>
            <button
              onClick={() => (isMobile ? setOpenMobile(false) : toggleSidebar())}
              className="flex w-full items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {isMobile ? (
                <>
                  <X className="h-3 w-3" />
                  Close
                </>
              ) : (
                <>
                  <ChevronsLeft className="h-3 w-3" />
                  Collapse
                </>
              )}
            </button>
          </div>
        ) : (
          <button
            onClick={toggleSidebar}
            className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Expand sidebar"
          >
            <ChevronsLeft className="h-3.5 w-3.5 rotate-180" />
          </button>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
