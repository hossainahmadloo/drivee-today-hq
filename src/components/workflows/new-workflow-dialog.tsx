import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { toast } from "sonner";
import confetti from "canvas-confetti";
import { X, Sparkles, Repeat, Zap, Shield, ArrowRight } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";

const options: {
  id: string;
  icon: typeof Sparkles;
  title: string;
  description: string;
  badge?: string;
}[] = [
  {
    id: "template",
    icon: Sparkles,
    title: "Start from a template",
    description: "Recommended — proven dealership playbooks ready in seconds.",
    badge: "Fastest",
  },
  {
    id: "cadence",
    icon: Repeat,
    title: "New cadence",
    description: "Multi-step follow-up across SMS, email, AI, and tasks.",
  },
  {
    id: "trigger",
    icon: Zap,
    title: "New trigger",
    description: "Event-driven automation: alerts, escalations, and safeguards.",
  },
  {
    id: "policy",
    icon: Shield,
    title: "New AI policy",
    description: "Define how Drivee behaves, hands off, and what it can do.",
  },
];

export function NewWorkflowDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [selected, setSelected] = useState<string>("template");
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-foreground/55"
          />
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="fixed left-1/2 top-1/2 z-50 w-[min(560px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2"
          >
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-elevated">
              <div className="flex items-start justify-between gap-3 border-b border-border px-5 pt-5 pb-4">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Create
                  </div>
                  <h2 className="mt-1 text-[17px] font-semibold tracking-tight text-foreground">
                    New workflow
                  </h2>
                  <p className="mt-0.5 text-[12px] text-muted-foreground">
                    Pick a starting point. You can always change it later.
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-1.5 px-5 py-4">
                {options.map((o) => {
                  const isSelected = selected === o.id;
                  return (
                    <button
                      key={o.id}
                      onClick={() => setSelected(o.id)}
                      className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-all ${
                        isSelected
                          ? "border-foreground/80 bg-background ring-1 ring-foreground/60"
                          : "border-border bg-background hover:border-foreground/30 hover:bg-muted/40"
                      }`}
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${
                          isSelected ? "bg-foreground text-background" : "bg-muted text-foreground"
                        }`}
                      >
                        <o.icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13.5px] font-semibold text-foreground">
                            {o.title}
                          </span>
                          {o.badge && (
                            <StatusBadge tone="ai" className="px-1.5 py-px text-[9.5px]">
                              {o.badge}
                            </StatusBadge>
                          )}
                        </div>
                        <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                          {o.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-border bg-muted/30 px-5 py-3.5">
                <div className="text-[11.5px] text-muted-foreground">
                  Most teams start with a template — it's faster.
                </div>
                <button
                  onClick={() => {
                    toast.success("Workflow draft created", {
                      description: "Open it from the active workflows grid.",
                    });
                    confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 }, scalar: 0.8 });
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3.5 py-2 text-[12.5px] font-semibold text-background shadow-soft transition-opacity hover:opacity-90"
                >
                  Continue <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
