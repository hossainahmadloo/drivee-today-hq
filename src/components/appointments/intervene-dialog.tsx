import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { toast } from "sonner";
import confetti from "canvas-confetti";
import {
  X,
  Sparkles,
  ShieldAlert,
  ArrowRight,
  Phone,
  MessageSquare,
  Mail,
  Check,
} from "lucide-react";
import type { Appointment, Intervention } from "@/lib/appointments-data";
import { ShowProbability } from "./show-probability";

const channelIcon = { SMS: MessageSquare, Email: Mail, Call: Phone } as const;

export function InterveneDialog({
  appt,
  onClose,
  onSaved,
}: {
  appt: Appointment | null;
  onClose: () => void;
  onSaved: (apptId: string, lift: number) => void;
}) {
  const recommended =
    appt?.interventions?.find((i) => i.recommended) ?? appt?.interventions?.[0] ?? null;
  const [selected, setSelected] = useState<Intervention | null>(recommended);

  // Reset selection when dialog opens for a new appt
  if (appt && selected && !appt.interventions?.some((i) => i.id === selected.id)) {
    setSelected(recommended);
  }

  return (
    <AnimatePresence>
      {appt && (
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
            className="fixed left-1/2 top-1/2 z-50 w-[min(580px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2"
          >
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-elevated">
              {/* Header */}
              <div className="flex items-start justify-between gap-3 border-b border-border bg-card px-5 pt-5 pb-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ai">
                    <span className="ai-dot" aria-hidden /> Drivee · Save appointment
                  </div>
                  <h2 className="mt-1 text-[17px] font-semibold tracking-tight text-foreground">
                    Intervene with {appt.customer.split(" ")[0]}
                  </h2>
                  <p className="mt-0.5 text-[12px] text-muted-foreground">
                    {appt.time} · {appt.purpose} · {appt.vehicle}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Why at risk */}
              <div className="px-5 pt-4">
                <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/40 p-3.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-destructive/15 ring-1 ring-inset ring-destructive/30">
                    <ShieldAlert className="h-4 w-4 text-destructive" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-destructive">
                      Why this is at risk
                    </div>
                    <p className="mt-1 text-[13px] font-medium leading-relaxed text-foreground">
                      {appt.riskReason}
                    </p>
                  </div>
                  <div className="ml-auto shrink-0 text-center">
                    <ShowProbability value={appt.showProbability} size="lg" />
                  </div>
                </div>
              </div>

              {/* Interventions */}
              <div className="px-5 pt-5 pb-2">
                <div className="mb-2 flex items-center justify-between">
                  <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Recommended actions
                  </div>
                  <div className="text-[10.5px] text-muted-foreground">Ranked by expected lift</div>
                </div>
                <div className="space-y-1.5">
                  {appt.interventions?.map((i) => {
                    const Icon = channelIcon[i.channel];
                    const isSelected = selected?.id === i.id;
                    const projected = Math.min(99, appt.showProbability + i.expectedLift);
                    return (
                      <button
                        key={i.id}
                        onClick={() => setSelected(i)}
                        className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-all ${
                          isSelected
                            ? "border-foreground/80 bg-background ring-1 ring-foreground/70"
                            : "border-border bg-background hover:border-foreground/30 hover:bg-muted/40"
                        }`}
                      >
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${
                            isSelected
                              ? "bg-foreground text-background"
                              : "bg-muted text-foreground"
                          }`}
                        >
                          {isSelected ? (
                            <Check className="h-4 w-4" />
                          ) : (
                            <Icon className="h-4 w-4" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[13.5px] font-semibold text-foreground">
                              {i.label}
                            </span>
                            {i.recommended && (
                              <span className="rounded-md bg-foreground px-1.5 py-px text-[9.5px] font-semibold uppercase tracking-[0.08em] text-background">
                                Top pick
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">
                            {i.description}
                          </p>
                        </div>
                        <div className="shrink-0 rounded-md border border-border bg-card px-2 py-1 text-right">
                          <div className="num text-[15px] font-semibold leading-none text-success">
                            +{i.expectedLift}
                          </div>
                          <div className="num mt-1 text-[10px] font-medium text-muted-foreground">
                            → {projected}%
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action footer */}
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-border bg-muted/30 px-5 py-3.5">
                <div className="flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
                  <Sparkles className="h-3 w-3 text-ai" />
                  Drivee will track outcome and follow up automatically.
                </div>
                <button
                  disabled={!selected}
                  onClick={() => {
                    if (!appt || !selected) return;
                    const projected = Math.min(99, appt.showProbability + selected.expectedLift);
                    toast.success(`${selected.label} sent`, {
                      description: `${appt.customer} · projected show probability ${projected}%`,
                    });
                    if (projected >= 70) {
                      confetti({
                        particleCount: 60,
                        spread: 65,
                        origin: { y: 0.6 },
                        scalar: 0.8,
                      });
                    }
                    onSaved(appt.id, selected.expectedLift);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3.5 py-2 text-[12.5px] font-semibold text-background shadow-soft transition-all hover:opacity-90 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Run intervention <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
