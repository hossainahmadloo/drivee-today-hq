import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ArrowRight, ArrowUp, ListTodo } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useRole } from "@/components/role-context";
import { roleBriefs } from "@/lib/today2-data";

const pillTone: Record<string, string> = {
  purple: "bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300",
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
  indigo: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300",
  emerald: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
  slate: "bg-slate-100 text-slate-700 dark:bg-slate-800/60 dark:text-slate-300",
};

export type ChatCommand =
  | { type: "filter-hot" }
  | { type: "drafts" }
  | { type: "explain-top" }
  | { type: "plan" }
  | { type: "fallback"; text: string };

export function ChatSurface({ onCommand }: { onCommand: (cmd: ChatCommand) => void }) {
  const { role, name } = useRole();
  const brief = roleBriefs[role];
  const [stuck, setStuck] = useState(false);
  const [value, setValue] = useState("");
  const [thread, setThread] = useState<{ from: "user" | "ai"; text: string }[]>([]);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const stamp = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting), {
      rootMargin: "-56px 0px 0px 0px",
      threshold: 0,
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const interpret = (raw: string): ChatCommand => {
    const t = raw.toLowerCase();
    if (t.includes("hot")) return { type: "filter-hot" };
    if (t.includes("draft") || t.includes("follow")) return { type: "drafts" };
    if (t.includes("who needs") || t.includes("most")) return { type: "explain-top" };
    if (t.includes("plan") || t.includes("afternoon") || t.includes("schedule"))
      return { type: "plan" };
    if (t.includes("highest") || t.includes("value move")) return { type: "explain-top" };
    return { type: "fallback", text: raw };
  };

  const submit = (text: string) => {
    if (!text.trim()) return;
    setThread((t) => [...t, { from: "user", text }]);
    onCommand(interpret(text));
    setValue("");
  };

  return (
    <section className="pb-8">
      {/* Header strip */}
      <div className="flex items-center justify-between pb-3">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          <span className="relative inline-flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-purple-500/60" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-purple-600" />
          </span>
          <span>Drivee</span>
        </div>
        <span className="text-xs text-muted-foreground">Updated {stamp}</span>
      </div>

      {/* Opening message */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      >
        <h1 className="text-4xl font-semibold tracking-tight text-foreground">
          {greet()}, {name}.
        </h1>
        <p className="mt-1 text-xl text-foreground/80">{brief.headline}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {brief.pills.map((p) => (
            <span
              key={p.label}
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${pillTone[p.tone]}`}
            >
              {p.label}
            </span>
          ))}
        </div>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-foreground/70">{brief.body}</p>

        <Link
          to="/tasks"
          className="group mt-3 inline-flex items-center gap-1 text-sm text-purple-600 hover:text-purple-700"
        >
          <ListTodo className="h-3.5 w-3.5" />
          → 3 tasks need your attention
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>

        <div className="mt-5 flex flex-col items-start gap-2 sm:flex-row sm:items-center">
          <button className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95">
            <Sparkles className="h-3.5 w-3.5" />
            Start my day
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button className="text-xs text-muted-foreground hover:text-foreground">
            Clear priority queue
          </button>
        </div>
      </motion.div>

      {/* Highest-value move chat card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.32, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="mt-6 max-w-3xl rounded-2xl border border-purple-200/60 bg-gradient-to-br from-purple-50 to-purple-100/40 p-5 dark:border-purple-900/40 dark:from-purple-950/40 dark:to-purple-900/20"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-purple-700 dark:text-purple-300">
            <Sparkles className="h-3.5 w-3.5" />
            Highest-value move
          </div>
          <button className="text-xs text-muted-foreground hover:text-foreground">Not now</button>
        </div>
        <h2 className="mt-2 text-lg font-semibold text-foreground">
          Re-engage 12 leads who went cold this week
        </h2>
        <p className="mt-1 text-sm text-foreground/70">
          Drivee found leads with recent activity, matching inventory, and a high chance of
          re-opening the conversation.
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5 text-[11px] text-foreground/70">
            <span className="rounded-md bg-white/60 px-2 py-0.5 dark:bg-white/10">
              12 drafts ready
            </span>
            <span className="rounded-md bg-white/60 px-2 py-0.5 dark:bg-white/10">
              Est. 2–3 appointments
            </span>
            <span className="rounded-md bg-white/60 px-2 py-0.5 dark:bg-white/10">
              ~ 4 min to review
            </span>
          </div>
          <button className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-purple-600 px-4 text-sm font-semibold text-white hover:bg-purple-700">
            Review & send
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>

      {/* User chat thread bubbles */}
      <AnimatePresence>
        {thread.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className={`mt-3 flex ${m.from === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-md rounded-2xl px-4 py-2 text-sm ${
                m.from === "user"
                  ? "bg-purple-100 text-purple-900 dark:bg-purple-950/40 dark:text-purple-100"
                  : "bg-muted text-foreground"
              }`}
            >
              {m.text}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Sentinel for sticky detection */}
      <div ref={sentinel} className="h-px" />

      {/* Sticky chips + input */}
      <div
        className={`sticky top-14 z-30 mt-6 -mx-2 px-2 py-3 transition-all ${
          stuck
            ? "border-b border-border/40 bg-background/80 backdrop-blur-md dark:bg-background/60"
            : ""
        }`}
      >
        <div className="flex flex-wrap gap-2 pb-3">
          {brief.chips.map((c) => (
            <button
              key={c.label}
              onClick={() => submit(c.label)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background px-4 py-2 text-sm transition-all hover:bg-accent active:scale-95"
            >
              <span>{c.icon}</span>
              <span>{c.label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-end gap-2 rounded-2xl border border-border/80 bg-background px-4 py-3 shadow-soft transition-colors focus-within:border-purple-500/60 focus-within:ring-2 focus-within:ring-purple-500/20 dark:focus-within:border-purple-400/40 dark:focus-within:ring-purple-400/20">
          <Sparkles className="mt-1 h-4 w-4 shrink-0 text-purple-400" />
          <textarea
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit(value);
              }
            }}
            rows={1}
            placeholder="Ask Drivee anything…"
            className="min-h-[24px] max-h-[120px] flex-1 resize-none bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            onClick={() => submit(value)}
            disabled={!value.trim()}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-600 text-white transition-opacity hover:bg-purple-700 disabled:opacity-40"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

function greet() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}
