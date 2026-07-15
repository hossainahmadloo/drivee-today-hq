import { motion } from "framer-motion";
import { ArrowRight, TrendingUp, Sparkles } from "lucide-react";

export function HighestValueMove() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="ai-surface ai-rail relative overflow-hidden rounded-2xl p-5 shadow-soft"
    >
      {/* soft glow */}
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-ai/15 blur-3xl"
        aria-hidden
      />

      <div className="relative flex items-start gap-5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-ai">
            <Sparkles className="h-3 w-3" />
            <span>Highest-value move right now</span>
          </div>
          <h3 className="mt-1.5 text-[17px] font-semibold tracking-tight text-foreground">
            Re-engage 12 leads who went cold this week
          </h3>
          <p className="mt-1 max-w-[64ch] text-[12.5px] leading-relaxed text-muted-foreground">
            Drivee found leads with recent activity, matching inventory, and a high chance of
            re-opening the conversation.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-background/70 px-2 py-1 ring-1 ring-inset ring-border">
              <span className="num font-semibold text-foreground">12</span>
              <span className="text-muted-foreground">drafts ready</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-background/70 px-2 py-1 ring-1 ring-inset ring-border">
              <TrendingUp className="h-3 w-3 text-success" />
              <span className="text-muted-foreground">Est.</span>
              <span className="num font-semibold text-foreground">2–3</span>
              <span className="text-muted-foreground">appointments</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-background/70 px-2 py-1 ring-1 ring-inset ring-border">
              <span className="text-muted-foreground">~</span>
              <span className="num font-semibold text-foreground">4</span>
              <span className="text-muted-foreground">min to review</span>
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-1.5 rounded-md bg-ai px-3.5 py-2 text-[12px] font-semibold text-ai-foreground shadow-soft transition-opacity hover:opacity-95"
          >
            Review & send
            <ArrowRight className="h-3.5 w-3.5" />
          </motion.button>
          <button className="text-[11px] font-medium text-muted-foreground hover:text-foreground">
            Not now
          </button>
        </div>
      </div>
    </motion.section>
  );
}
