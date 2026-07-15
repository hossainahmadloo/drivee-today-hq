import { motion } from "framer-motion";
import { ArrowRight, Target, Sparkles } from "lucide-react";
import { Panel, PanelCard } from "@/components/ui/panel";
import { actionsThisWeek } from "@/lib/insights-data";

const MotionPanelCard = motion.create(PanelCard);

export function ActionsStrip() {
  return (
    <Panel
      title="Actions this week"
      count={actionsThisWeek.length}
      icon={<Sparkles className="h-3 w-3 text-ai" />}
      action={
        <span className="hidden items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] text-muted-foreground md:inline-flex">
          <Target className="h-3 w-3" /> Ranked by revenue impact
        </span>
      }
    >
      <h3 className="px-1 text-[16px] font-semibold tracking-tight text-foreground">
        What Drivee recommends you do next
      </h3>

      <div className="grid gap-2.5 md:grid-cols-3">
        {actionsThisWeek.map((a, i) => (
          <MotionPanelCard
            key={a.id}
            interactive
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="group flex flex-col gap-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10.5px] font-semibold text-muted-foreground/70">
                  0{i + 1}
                </span>
                <div className="text-[13.5px] font-semibold leading-tight text-foreground">
                  {a.title}
                </div>
              </div>
              <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                {a.owner}
              </span>
            </div>
            <p className="text-[12px] leading-snug text-muted-foreground">{a.why}</p>
            <div className="mt-auto flex items-center justify-between border-t border-border/60 pt-2.5 text-[11.5px]">
              <span className="font-mono font-semibold text-ai">{a.impact}</span>
              <button className="flex items-center gap-0.5 text-[11.5px] font-medium text-foreground/70 transition-all group-hover:translate-x-0.5 group-hover:text-foreground">
                Take action <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </MotionPanelCard>
        ))}
      </div>
    </Panel>
  );
}
