import {
  Pause,
  Play,
  Activity,
  Users,
  Clock,
  MoreHorizontal,
  Copy,
  BarChart3,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { PanelCard } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import type { Workflow } from "@/lib/workflows-data";

const MotionPanelCard = motion.create(PanelCard);

const statusStyle: Record<Workflow["status"], { tone: StatusTone; label: string }> = {
  active: { tone: "positive", label: "Active" },
  paused: { tone: "warning", label: "Paused" },
  draft: { tone: "neutral", label: "Inactive" },
};

export function ActiveWorkflowsGrid({
  workflows,
  onSelect,
  onToggle,
  horizontal = false,
  view = "grid",
}: {
  workflows: Workflow[];
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
  horizontal?: boolean;
  view?: "grid" | "list";
}) {
  if (workflows.length === 0) {
    return (
      <PanelCard className="flex flex-col items-center justify-center p-8 text-center">
        <Activity className="mx-auto h-5 w-5 text-muted-foreground" />
        <p className="mt-2 text-[13px] font-semibold text-foreground">No workflows yet</p>
        <p className="mt-1 text-[12px] text-muted-foreground">
          Activate a recommended template above to get started.
        </p>
      </PanelCard>
    );
  }
  if (view === "list") {
    return (
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="grid grid-cols-[110px_minmax(0,1fr)_140px_180px] items-center gap-3 border-b border-border bg-muted/40 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          <span>Status</span>
          <span>Workflow</span>
          <span>Metrics</span>
          <span className="text-right">Actions</span>
        </div>
        <ul className="divide-y divide-border">
          {workflows.map((w) => {
            const s = statusStyle[w.status];
            return (
              <li
                key={w.id}
                onClick={() => onSelect(w.id)}
                className="grid cursor-pointer grid-cols-[110px_minmax(0,1fr)_140px_180px] items-center gap-3 px-3 py-2.5 transition-colors hover:bg-muted/40"
              >
                <StatusBadge tone={s.tone}>{s.label}</StatusBadge>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[13px] font-semibold text-foreground">
                      {w.name}
                    </span>
                    <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                      · {w.category}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11.5px] text-muted-foreground">
                    {w.description}
                  </p>
                </div>
                <div className="flex flex-col text-[11px] text-muted-foreground">
                  <span>
                    <span className="num font-semibold text-foreground">
                      {w.enrolled.toLocaleString()}
                    </span>{" "}
                    enrolled
                  </span>
                  {w.replyLift !== undefined && (
                    <span className="text-success">+{w.replyLift}% reply lift</span>
                  )}
                </div>
                <div
                  className="flex items-center justify-end gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => onSelect(w.id)}
                    className="rounded-md border border-border bg-background px-2.5 py-1 text-[11.5px] font-semibold text-foreground hover:bg-muted"
                  >
                    Preview
                  </button>
                  {w.status === "active" ? (
                    <button
                      onClick={() => onToggle(w.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/60 px-2.5 py-1 text-[11.5px] font-semibold text-foreground hover:bg-muted"
                    >
                      <Pause className="h-3 w-3" /> Deactivate
                    </button>
                  ) : (
                    <button
                      onClick={() => onToggle(w.id)}
                      className="inline-flex items-center gap-1 rounded-md bg-foreground px-2.5 py-1 text-[11.5px] font-semibold text-background hover:opacity-90"
                    >
                      <Play className="h-3 w-3" /> Activate
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }
  return (
    <motion.div
      layout
      className={
        horizontal
          ? "flex gap-3 overflow-x-auto pb-2 -mx-1 px-1 snap-x snap-mandatory"
          : "grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3"
      }
    >
      <AnimatePresence initial={false}>
        {workflows.map((w) => {
          const s = statusStyle[w.status];
          return (
            <MotionPanelCard
              key={w.id}
              layout
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => onSelect(w.id)}
              interactive
              className={
                horizontal
                  ? "group w-[320px] shrink-0 snap-start"
                  : "group"
              }
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <StatusBadge tone={s.tone}>{s.label}</StatusBadge>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      · {w.category}
                    </span>
                  </div>
                  <h3 className="mt-1 truncate text-[14px] font-semibold text-foreground">
                    {w.name}
                  </h3>
                  <p className="mt-0.5 line-clamp-2 text-[11.5px] text-muted-foreground">
                    {w.description}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <MoreMenu workflowName={w.name} />
                </div>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg border border-border/60 bg-muted/30 p-2 text-[10.5px]">
                <Metric icon={Users} label="Enrolled" value={w.enrolled.toLocaleString()} />
                {w.replyLift !== undefined ? (
                  <Metric label="Reply lift" value={`+${w.replyLift}%`} tone="success" />
                ) : (
                  <Metric label="Type" value="Trigger" />
                )}
                <Metric icon={Clock} label="Saved" value={`${w.timeSavedHrs}h`} tone="ai" />
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2 text-[10.5px] text-muted-foreground">
                <span>Last: {w.lastRun}</span>
                {w.steps && w.steps.length > 0 && (
                  <span>
                    <span className="num font-semibold text-foreground">{w.steps.length}</span>{" "}
                    steps
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(w.id);
                  }}
                  className="flex-1 rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  Preview
                </button>
                {w.status === "active" ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggle(w.id);
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-border bg-muted/60 px-2.5 py-1.5 text-[12px] font-semibold text-foreground transition-colors hover:bg-muted"
                  >
                    <Pause className="h-3 w-3" /> Deactivate
                  </button>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggle(w.id);
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-md bg-foreground px-2.5 py-1.5 text-[12px] font-semibold text-background transition-opacity hover:opacity-90"
                  >
                    <Play className="h-3 w-3" /> Activate
                  </button>
                )}
              </div>
            </MotionPanelCard>
          );
        })}
      </AnimatePresence>
    </motion.div>
  );
}

function MoreMenu({ workflowName }: { workflowName: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);
  return (
    <div ref={ref} className="relative" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        aria-label="More"
      >
        <MoreHorizontal className="h-3 w-3" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 w-44 overflow-hidden rounded-lg border border-border bg-popover shadow-elevated">
          <button
            onClick={() => {
              toast.success(`Duplicated "${workflowName}"`);
              setOpen(false);
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] text-foreground hover:bg-muted"
          >
            <Copy className="h-3 w-3" /> Duplicate
          </button>
          <button
            onClick={() => {
              toast("Analytics opening soon", {
                description: "Per-step reply, conversion, and drop-off.",
              });
              setOpen(false);
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] text-foreground hover:bg-muted"
          >
            <BarChart3 className="h-3 w-3" /> View analytics
          </button>
        </div>
      )}
    </div>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  tone?: "success" | "ai";
}) {
  const toneCls =
    tone === "success" ? "text-success" : tone === "ai" ? "text-ai" : "text-foreground";
  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-1 text-[9.5px] font-semibold uppercase tracking-wider text-muted-foreground">
        {Icon && <Icon className="h-2.5 w-2.5" />} {label}
      </div>
      <div className={`num mt-0.5 text-[12.5px] font-semibold ${toneCls}`}>{value}</div>
    </div>
  );
}
