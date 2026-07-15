import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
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
  Plus,
  Moon,
  Sparkles,
  Settings,
  HelpCircle,
  Zap,
  Target,
} from "lucide-react";
import { useTheme } from "./theme-provider";

type Ctx = { open: () => void; close: () => void };
const PaletteCtx = createContext<Ctx | null>(null);

export function useCommandPalette() {
  const ctx = useContext(PaletteCtx);
  if (!ctx) return { open: () => {}, close: () => {} };
  return ctx;
}

export function CommandPaletteProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { toggle: toggleTheme } = useTheme();

  const openPalette = useCallback(() => setOpen(true), []);
  const closePalette = useCallback(() => setOpen(false), []);

  // ⌘K is handled by the sidebar search input

  // "g X" leader-key shortcuts (top 5)
  useEffect(() => {
    let leader = false;
    let leaderTimer: ReturnType<typeof setTimeout> | null = null;
    const isTyping = (el: EventTarget | null) => {
      const t = el as HTMLElement | null;
      if (!t) return false;
      const tag = t.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t.isContentEditable;
    };
    const handler = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTyping(e.target)) return;
      if (!leader) {
        if (e.key.toLowerCase() === "g") {
          leader = true;
          leaderTimer = setTimeout(() => (leader = false), 800);
        }
        return;
      }
      // leader active
      const map: Record<string, string> = {
        t: "/today3",
        l: "/leads",
        c: "/conversations2",
        k: "/tasks",
        a: "/appointments",
      };
      const path = map[e.key.toLowerCase()];
      if (path) {
        e.preventDefault();
        navigate({ to: path });
      }
      leader = false;
      if (leaderTimer) clearTimeout(leaderTimer);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [navigate]);

  const go = (path: string) => {
    setOpen(false);
    navigate({ to: path });
  };

  return (
    <PaletteCtx.Provider value={{ open: openPalette, close: closePalette }}>
      {children}
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search pages, actions, leads…" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>

          <CommandGroup heading="Pinned">
            <CommandItem onSelect={() => go("/today3")}>
              <Sun className="mr-2 h-4 w-4" />
              <span>Today</span>
              <CommandShortcut>G T</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => go("/leads")}>
              <Users className="mr-2 h-4 w-4" />
              <span>Leads</span>
              <CommandShortcut>G L</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => go("/conversations2")}>
              <MessageSquare className="mr-2 h-4 w-4" />
              <span>Conversations</span>
              <CommandShortcut>G C</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => go("/tasks")}>
              <CheckSquare className="mr-2 h-4 w-4" />
              <span>Tasks</span>
              <CommandShortcut>G K</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => go("/appointments")}>
              <Calendar className="mr-2 h-4 w-4" />
              <span>Appointments</span>
              <CommandShortcut>G A</CommandShortcut>
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Workspace">
            <CommandItem onSelect={() => go("/teams")}>
              <UsersRound className="mr-2 h-4 w-4" />
              <span>Teams</span>
            </CommandItem>
            <CommandItem onSelect={() => go("/workflows")}>
              <Workflow className="mr-2 h-4 w-4" />
              <span>Workflows</span>
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Intelligence">
            <CommandItem onSelect={() => go("/insights")}>
              <BarChart3 className="mr-2 h-4 w-4" />
              <span>Insights</span>
            </CommandItem>
            <CommandItem onSelect={() => go("/review-max")}>
              <Star className="mr-2 h-4 w-4" />
              <span>Review Max</span>
            </CommandItem>
            <CommandItem onSelect={() => go("/cartelligent")}>
              <Car className="mr-2 h-4 w-4" />
              <span>Cartelligent</span>
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Management">
            <CommandItem onSelect={() => go("/settings")}>
              <Settings className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </CommandItem>
            <CommandItem onSelect={() => go("/support")}>
              <HelpCircle className="mr-2 h-4 w-4" />
              <span>Support</span>
            </CommandItem>
            <CommandItem onSelect={() => go("/auto-marketing")}>
              <Zap className="mr-2 h-4 w-4" />
              <span>Auto Marketing</span>
            </CommandItem>
            <CommandItem onSelect={() => go("/campaign")}>
              <Target className="mr-2 h-4 w-4" />
              <span>Campaign</span>
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Quick actions">
            <CommandItem onSelect={() => go("/tasks")}>
              <Plus className="mr-2 h-4 w-4" />
              <span>Create new task</span>
            </CommandItem>
            <CommandItem onSelect={() => go("/leads")}>
              <Sparkles className="mr-2 h-4 w-4" />
              <span>Ask Drivee AI</span>
            </CommandItem>
            <CommandItem
              onSelect={() => {
                toggleTheme();
                setOpen(false);
              }}
            >
              <Moon className="mr-2 h-4 w-4" />
              <span>Toggle theme</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </PaletteCtx.Provider>
  );
}
