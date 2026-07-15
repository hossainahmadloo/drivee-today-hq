import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowRight, ChevronDown, Sparkles, TrendingUp, X } from "lucide-react";
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { anomalies, type Anomaly, type AnomalyType } from "@/lib/insights-data";

const MotionPanelCard = motion.create(PanelCard);

const tone: Record<
  AnomalyType,
  { badge: StatusTone; icon: React.ElementType; label: string; deltaTone: string }
> = {
  warning: {
    badge: "warning",
    icon: AlertTriangle,
    label: "Needs attention",
    deltaTone: "text-warning",
  },
  info: {
    badge: "neutral",
    icon: Sparkles,
    label: "Signal",
    deltaTone: "text-foreground",
  },
  win: {
    badge: "positive",
    icon: TrendingUp,
    label: "Outperforming",
    deltaTone: "text-success",
  },
};

function AlertCard({
  a,
  onDismiss,
  index,
}: {
  a: Anomaly;
  onDismiss: (id: string) => void;
  index: number;
}) {
  const t = tone[a.severity];
  const Icon = t.icon;
  return (
    <MotionPanelCard
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
      transition={{ duration: 0.32, delay: index * 0.04, ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col gap-3"
    >
      <div className="flex items-center justify-between">
        <StatusBadge tone={t.badge}>
          <Icon className="h-3 w-3" /> {t.label}
        </StatusBadge>
        <div className="flex items-center gap-1.5">
          {a.delta && (
            <span
              className={`font-mono rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-semibold ${t.deltaTone}`}
            >
              {a.delta}
            </span>
          )}
          <button
            onClick={() => onDismiss(a.id)}
            aria-label="Dismiss"
            className="rounded-md p-1 text-muted-foreground/60 opacity-0 transition-opacity hover:bg-muted hover:text-foreground group-hover:opacity-100"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      </div>

      <div>
        <div className="text-[13.5px] font-semibold leading-snug text-foreground">{a.title}</div>
        {a.metric && (
          <div className="mt-0.5 text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted-foreground/80">
            {a.metric}
          </div>
        )}
        <p className="mt-1.5 text-[12px] leading-snug text-muted-foreground">{a.detail}</p>
      </div>

      <div className="mt-auto rounded-lg border border-border/60 bg-muted/40 p-2.5 pl-3 text-[11.5px] leading-snug">
        <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ai">
          <Sparkles className="h-2.5 w-2.5" /> Recommended next step
        </div>
        <div className="mt-0.5 text-foreground/90">{a.recommendation}</div>
        <button className="mt-1.5 inline-flex items-center gap-0.5 text-[11.5px] font-medium text-foreground/80 transition-colors hover:text-foreground">
          Take action <ArrowRight className="h-3 w-3" />
        </button>
      </div>
    </MotionPanelCard>
  );
}

export function AnomalyAlerts() {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [expanded, setExpanded] = useState(false);

  const visible = useMemo(() => anomalies.filter((a) => !dismissed.has(a.id)), [dismissed]);
  const shown = expanded ? visible : visible.slice(0, 3);
  const hiddenCount = visible.length - shown.length;

  const counts = useMemo(() => {
    return visible.reduce(
      (acc, a) => {
        acc[a.severity]++;
        return acc;
      },
      { warning: 0, info: 0, win: 0 } as Record<AnomalyType, number>,
    );
  }, [visible]);

  return (
    <Panel
      title="Anomalies & signals"
      count={visible.length}
      icon={<Sparkles className="h-3 w-3 text-ai" />}
      action={
        <span className="hidden items-center gap-2 text-[11px] text-muted-foreground md:flex">
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-warning" /> {counts.warning} need attention
          </span>
          <span className="text-muted-foreground/40">·</span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-success" /> {counts.win} outperforming
          </span>
          <span className="text-muted-foreground/40">·</span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40" /> {counts.info}{" "}
            signals
          </span>
        </span>
      }
    >
      <h3 className="px-1 text-[16px] font-semibold tracking-tight text-foreground">
        What changed this week
      </h3>

      {visible.length === 0 ? (
        <PanelCard className="flex flex-col items-center justify-center gap-2 border-dashed p-10 text-center">
          <Sparkles className="h-5 w-5 text-ai" />
          <div className="text-[13px] font-medium text-foreground">All clear for this week</div>
          <p className="max-w-xs text-[12px] text-muted-foreground">
            Drivee found no anomalies above your alerting threshold.
          </p>
          <button
            onClick={() => setDismissed(new Set())}
            className="mt-1 text-[11.5px] font-medium text-ai hover:underline"
          >
            Restore dismissed
          </button>
        </PanelCard>
      ) : (
        <>
          <motion.div layout className="grid gap-3 md:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {shown.map((a, i) => (
                <AlertCard
                  key={a.id}
                  a={a}
                  index={i}
                  onDismiss={(id) => setDismissed((prev) => new Set(prev).add(id))}
                />
              ))}
            </AnimatePresence>
          </motion.div>

          {(hiddenCount > 0 || expanded) && (
            <div className="mt-3 flex items-center justify-center">
              <button
                onClick={() => setExpanded((e) => !e)}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[12px] font-medium text-foreground shadow-soft transition-colors hover:bg-muted"
              >
                {expanded ? (
                  <>
                    Show fewer <ChevronDown className="h-3 w-3 rotate-180" />
                  </>
                ) : (
                  <>
                    Show all {visible.length} signals <ChevronDown className="h-3 w-3" />
                  </>
                )}
              </button>
            </div>
          )}

          {dismissed.size > 0 && (
            <div className="mt-2 text-center text-[11px] text-muted-foreground">
              {dismissed.size} dismissed ·{" "}
              <button
                onClick={() => setDismissed(new Set())}
                className="font-medium text-foreground/80 hover:underline"
              >
                Restore
              </button>
            </div>
          )}
        </>
      )}
    </Panel>
  );
}
