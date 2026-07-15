import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Sparkles, X, ArrowRight } from "lucide-react";
import { useAskDriveeEntry } from "./use-ask-drivee-entry";

export function AskDriveeBanner({ draftCount = 6 }: { draftCount?: number }) {
  const { state, setState } = useAskDriveeEntry();
  if (state !== "banner") return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="mb-4 flex items-center justify-between gap-4 rounded-xl border border-purple-200/60 bg-gradient-to-r from-purple-50 via-purple-50/80 to-purple-100/60 px-5 py-3.5 dark:border-purple-800/40 dark:from-purple-950/30 dark:via-purple-950/20 dark:to-purple-900/15"
    >
      <div className="flex flex-1 items-center gap-3">
        <Sparkles
          size={18}
          className="shrink-0 text-purple-600 dark:text-purple-400"
          style={{ animation: "askDriveePulse 2.4s ease-in-out infinite" }}
        />
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold text-foreground">Try Ask Drivee</span>
          <span className="text-xs text-muted-foreground">
            Talk to your AI assistant. Drivee already drafted {draftCount} replies overnight.
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Link
          to="/today3"
          className="inline-flex items-center gap-1 rounded-md bg-purple-600 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-purple-700"
        >
          Open Ask Drivee
          <ArrowRight className="h-3 w-3" />
        </Link>
        <button
          aria-label="Dismiss banner"
          onClick={() => setState("pill")}
          className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-purple-100/70 hover:text-foreground dark:hover:bg-purple-900/30"
        >
          <X size={16} />
        </button>
      </div>
      <style>{`@keyframes askDriveePulse { 0%,100% { opacity: 0.7 } 50% { opacity: 1 } }`}</style>
    </motion.div>
  );
}
