import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  X,
  Sparkles,
  MessageSquare,
  Mail,
  Phone,
  ListTodo,
  Bot,
  Plus,
  GripVertical,
  Zap,
  Clock,
} from "lucide-react";
import { PanelCard } from "@/components/ui/panel";
import { StatusBadge } from "@/components/ui/status-badge";
import type { CadenceStep, StepChannel, Workflow } from "@/lib/workflows-data";

const channelIcon: Record<StepChannel, React.ComponentType<{ className?: string }>> = {
  SMS: MessageSquare,
  Email: Mail,
  Call: Phone,
  Task: ListTodo,
  AI: Bot,
};

const channelTone: Record<StepChannel, string> = {
  SMS: "bg-foreground text-background",
  Email: "bg-muted text-foreground ring-1 ring-inset ring-border",
  Call: "bg-success/15 text-success ring-1 ring-inset ring-success/30",
  Task: "bg-warning/15 text-warning ring-1 ring-inset ring-warning/30",
  AI: "bg-ai text-ai-foreground",
};

export function CadenceEditor({
  workflow,
  onClose,
}: {
  workflow: Workflow | null;
  onClose: () => void;
}) {
  const [activeStep, setActiveStep] = useState<string | null>(null);

  useEffect(() => {
    if (workflow?.steps?.[0]) setActiveStep(workflow.steps[0].id);
  }, [workflow?.id]);

  useEffect(() => {
    if (!workflow) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [workflow, onClose]);

  const step = workflow?.steps?.find((s) => s.id === activeStep) ?? workflow?.steps?.[0] ?? null;

  return (
    <AnimatePresence>
      {workflow && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-foreground/40"
          />
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="fixed right-0 top-0 z-50 flex h-full w-[min(960px,calc(100vw-2rem))] flex-col border-l border-border bg-background shadow-elevated"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-border px-6 pt-5 pb-4">
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {workflow.kind === "trigger" ? "Trigger" : "Cadence"} · {workflow.category}
                </div>
                <h2 className="mt-1 text-[18px] font-semibold tracking-tight text-foreground">
                  {workflow.name}
                </h2>
                <p className="mt-0.5 text-[12px] text-muted-foreground">{workflow.description}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    toast.success("Workflow saved");
                    onClose();
                  }}
                  className="rounded-md bg-foreground px-3 py-1.5 text-[12px] font-semibold text-background transition-opacity hover:opacity-90"
                >
                  Save changes
                </button>
                <button
                  onClick={onClose}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {workflow.kind === "cadence" && workflow.steps ? (
              <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[1fr_1.1fr]">
                {/* Left: step flow */}
                <div className="min-h-0 overflow-y-auto border-b border-panel-border lg:border-b-0 lg:border-r">
                  <div className="px-6 py-4">
                    {/* Trigger block */}
                    <div className="mb-3 rounded-lg border border-ai/30 bg-ai-soft/40 p-3">
                      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ai">
                        <Zap className="h-3 w-3" /> Trigger
                      </div>
                      <div className="mt-1 text-[12.5px] font-medium text-foreground">
                        When a lead enters{" "}
                        <span className="font-semibold">{workflow.category}</span>
                      </div>
                      <div className="mt-0.5 text-[10.5px] text-muted-foreground">
                        Auto-enroll matching leads · skip if already in another active cadence
                      </div>
                    </div>

                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                        Step flow
                      </span>
                      <button className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-[11px] font-medium text-foreground hover:bg-muted">
                        <Plus className="h-3 w-3" /> Add step
                      </button>
                    </div>
                    <ol className="space-y-2">
                      {workflow.steps.map((s, i) => {
                        const Icon = channelIcon[s.channel];
                        const isActive = step?.id === s.id;
                        return (
                          <li key={s.id}>
                            {i > 0 && (
                              <div className="flex items-center gap-2 px-2 py-1 text-[10.5px] text-muted-foreground">
                                <Clock className="h-2.5 w-2.5" />
                                <span>Wait · {s.delay}</span>
                                <div className="ml-1 h-px flex-1 bg-border" />
                              </div>
                            )}
                            <button
                              onClick={() => setActiveStep(s.id)}
                              className={`flex w-full items-start gap-2.5 rounded-lg border p-3 text-left transition-all ${
                                isActive
                                  ? "border-foreground/70 bg-card ring-1 ring-foreground/40"
                                  : "border-border bg-card hover:border-foreground/20"
                              }`}
                            >
                              <GripVertical className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
                              <div
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${channelTone[s.channel]}`}
                              >
                                <Icon className="h-3.5 w-3.5" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="num text-[10px] font-semibold text-muted-foreground">
                                    {String(i + 1).padStart(2, "0")}
                                  </span>
                                  <span className="text-[12.5px] font-semibold text-foreground">
                                    {s.title}
                                  </span>
                                  {s.ai && (
                                    <StatusBadge tone="ai" className="px-1.5 py-px text-[9px]">
                                      AI
                                    </StatusBadge>
                                  )}
                                </div>
                                <div className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
                                  <span>{s.channel}</span>
                                  <span>·</span>
                                  <span>{s.delay}</span>
                                </div>
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                </div>

                {/* Right: live preview */}
                <div className="min-h-0 overflow-y-auto bg-panel">
                  <div className="px-6 py-4">
                    <div className="mb-3 flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                      <Sparkles className="h-3 w-3" /> Live preview
                    </div>
                    {step && <StepPreview step={step} />}
                  </div>
                </div>
              </div>
            ) : workflow.kind === "trigger" ? (
              <div className="flex-1 overflow-y-auto px-6 py-5">
                <PanelCard>
                  <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    When
                  </div>
                  <p className="mt-1 text-[13px] font-medium text-foreground">
                    {workflow.triggerWhen}
                  </p>
                </PanelCard>
                <PanelCard className="mt-3">
                  <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Then
                  </div>
                  <ul className="mt-2 space-y-1.5">
                    {workflow.triggerThen?.map((t, i) => (
                      <li key={i} className="flex items-start gap-2 text-[12.5px] text-foreground">
                        <span className="num mt-0.5 text-[10px] font-semibold text-muted-foreground">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {t}
                      </li>
                    ))}
                  </ul>
                </PanelCard>
              </div>
            ) : null}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function StepPreview({ step }: { step: CadenceStep }) {
  if (step.channel === "SMS") {
    return (
      <div>
        <div className="text-[10.5px] text-muted-foreground">SMS · sent from dealership line</div>
        <div className="mt-2 max-w-[80%] rounded-2xl rounded-bl-sm bg-card border border-border px-3 py-2 text-[12.5px] leading-relaxed text-foreground shadow-soft">
          {step.preview}
        </div>
        <div className="mt-1.5 text-[10px] text-muted-foreground">{step.delay}</div>
      </div>
    );
  }
  if (step.channel === "Email") {
    return (
      <PanelCard>
        <div className="text-[10.5px] text-muted-foreground">Email preview</div>
        <div className="mt-2 border-b border-border pb-2 text-[13px] font-semibold text-foreground">
          {step.title}
        </div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/90">{step.preview}</p>
      </PanelCard>
    );
  }
  if (step.channel === "AI") {
    return (
      <div className="ai-surface ai-rail rounded-xl p-4">
        <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-ai">
          <Bot className="h-3 w-3" /> AI-generated message
        </div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-foreground">{step.preview}</p>
        <div className="mt-2 text-[10px] text-muted-foreground">
          Drivee will personalize using lead context, vehicle, and last interaction.
        </div>
      </div>
    );
  }
  if (step.channel === "Call") {
    return (
      <PanelCard>
        <div className="text-[10.5px] text-muted-foreground">Call task</div>
        <p className="mt-2 text-[13px] font-semibold text-foreground">{step.title}</p>
        <p className="mt-1 text-[12px] text-muted-foreground">{step.preview}</p>
      </PanelCard>
    );
  }
  return (
    <PanelCard>
      <div className="text-[10.5px] text-muted-foreground">Internal task</div>
      <p className="mt-2 text-[13px] font-semibold text-foreground">{step.title}</p>
      <p className="mt-1 text-[12px] text-muted-foreground">{step.preview}</p>
    </PanelCard>
  );
}
