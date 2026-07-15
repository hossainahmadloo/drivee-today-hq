import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  Repeat,
  Banknote,
  Sparkles,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  Loader2,
  Target,
  Layers,
  Wand2,
  ArrowRightCircle,
  UserRound,
  Flame,
  type LucideIcon,
} from "lucide-react";
import { v2LaunchConfig, type DemoScenario, type DemoStep } from "@/lib/v2-launch-config";

const iconMap: Record<string, LucideIcon> = { CalendarDays, Repeat, Banknote };

type Phase = "idle" | "thinking" | "answered";

const tempStyles: Record<DemoStep["temperature"], string> = {
  Cold: "border-border bg-muted text-muted-foreground",
  Warm: "border-warning/40 bg-warning/15 text-warning-foreground",
  Hot: "border-destructive/40 bg-destructive/12 text-destructive",
};

export function InteractiveDemo() {
  const scenarios = v2LaunchConfig.demoScenarios;
  const [activeId, setActiveId] = useState<string>(scenarios[0].id);
  const active = useMemo(() => scenarios.find((s) => s.id === activeId)!, [scenarios, activeId]);

  // -1 = not started; 0..steps.length-1 = which step is being shown
  const [stepIndex, setStepIndex] = useState(-1);
  const [phase, setPhase] = useState<Phase>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  function clearTimer() {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }

  // Reset when switching scenarios
  function switchScenario(id: string) {
    clearTimer();
    setActiveId(id);
    setStepIndex(-1);
    setPhase("idle");
  }

  function startDemo() {
    clearTimer();
    setStepIndex(0);
    setPhase("thinking");
    timer.current = setTimeout(() => setPhase("answered"), 1100);
  }

  function nextStep() {
    if (phase === "thinking") return;
    if (stepIndex < active.steps.length - 1) {
      const ni = stepIndex + 1;
      setStepIndex(ni);
      setPhase("thinking");
      clearTimer();
      timer.current = setTimeout(() => setPhase("answered"), 1100);
    }
  }

  function restart() {
    clearTimer();
    setStepIndex(-1);
    setPhase("idle");
  }

  useEffect(() => () => clearTimer(), []);

  // Auto-scroll chat
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [stepIndex, phase]);

  const totalSteps = active.steps.length;
  const stepsShown = stepIndex < 0 ? 0 : stepIndex + 1;
  const progressPct = (stepsShown / totalSteps) * 100;
  const currentStep = stepIndex >= 0 ? active.steps[stepIndex] : null;
  const finished = stepIndex === totalSteps - 1 && phase === "answered";
  const canNext = stepIndex >= 0 && phase === "answered" && stepIndex < totalSteps - 1;

  // Engine cards reflect the latest "answered" step (or current thinking step's mid-state)
  const engineStep: DemoStep | null =
    phase === "answered" && currentStep
      ? currentStep
      : currentStep
        ? { ...currentStep, action: "Thinking…", nextStep: "Determining…" }
        : null;

  return (
    <div>
      {/* Section heading */}
      <div className="text-center">
        <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-ai">
          Live product simulation
        </span>
        <h2 className="mt-3 text-[32px] font-semibold tracking-[-0.015em] text-foreground md:text-[44px]">
          See Drivee AI V2 in Action
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
          Choose a real dealership scenario and watch how Drivee AI thinks, responds, and moves the
          customer forward.
        </p>
      </div>

      {/* Scenario tabs */}
      <div className="mt-10 grid grid-cols-1 gap-3 md:grid-cols-3">
        {scenarios.map((s) => {
          const Icon = iconMap[s.icon] ?? Sparkles;
          const isActive = s.id === activeId;
          return (
            <button
              key={s.id}
              onClick={() => switchScenario(s.id)}
              className={`group relative overflow-hidden rounded-2xl border p-5 text-left transition ${
                isActive
                  ? "border-ai/45 bg-card shadow-elevated"
                  : "border-border bg-card/70 hover:-translate-y-0.5 hover:border-ai/30 hover:shadow-card"
              }`}
            >
              {isActive && (
                <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ai/70 to-transparent" />
              )}
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    isActive ? "bg-ai text-ai-foreground shadow-glow" : "bg-ai-soft text-ai"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                {isActive && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-ai/30 bg-ai-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ai">
                    <span className="ai-dot" />
                    Selected
                  </span>
                )}
              </div>
              <div className="mt-4 text-[15px] font-semibold tracking-tight text-foreground">
                {s.title}
              </div>
              <div className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                {s.scenario}
              </div>
            </button>
          );
        })}
      </div>

      {/* Demo panel */}
      <div className="v2-glow-border mt-8 overflow-hidden rounded-3xl border border-border bg-card shadow-elevated">
        {/* Top bar — progress + controls */}
        <div className="flex flex-col gap-4 border-b border-border bg-background/60 p-5 backdrop-blur md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ai/30 bg-ai-soft px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-ai">
              <Sparkles className="h-3 w-3" />
              {active.title}
            </span>
            <span className="font-mono text-[11.5px] tabular-nums text-muted-foreground">
              {stepIndex < 0
                ? `Ready · ${totalSteps} steps`
                : `Step ${stepsShown} of ${totalSteps}`}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden h-1.5 w-44 overflow-hidden rounded-full bg-muted md:block">
              <div
                className="h-full rounded-full bg-gradient-to-r from-ai to-bot transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            {stepIndex < 0 ? (
              <button
                onClick={startDemo}
                className="v2-cta-glow group inline-flex items-center gap-2 rounded-md bg-foreground px-4 py-2 text-[12.5px] font-semibold text-background"
              >
                Start Demo
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </button>
            ) : finished ? (
              <button
                onClick={restart}
                className="v2-cta-glow inline-flex items-center gap-2 rounded-md border border-border bg-card px-4 py-2 text-[12.5px] font-semibold text-foreground"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restart Demo
              </button>
            ) : (
              <button
                onClick={nextStep}
                disabled={!canNext}
                className="v2-cta-glow group inline-flex items-center gap-2 rounded-md bg-foreground px-4 py-2 text-[12.5px] font-semibold text-background disabled:cursor-not-allowed disabled:opacity-50"
              >
                {phase === "thinking" ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    AI is thinking…
                  </>
                ) : (
                  <>
                    Next
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-5 p-5 md:p-6 lg:grid-cols-[1.15fr_1fr]">
          {/* LEFT — chat */}
          <div className="rounded-2xl border border-border bg-background/60 p-4 backdrop-blur md:p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-[11px] font-semibold text-foreground">
                  C
                </div>
                <div>
                  <div className="text-[12.5px] font-semibold text-foreground">Customer</div>
                  <div className="text-[10.5px] text-muted-foreground">SMS · live demo</div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-ai">
                <span className="ai-dot" />
                {phase === "thinking" ? "AI thinking" : "Live"}
              </span>
            </div>

            <div ref={scrollRef} className="flex h-[360px] flex-col gap-2.5 overflow-y-auto pr-1">
              {stepIndex < 0 && (
                <div className="m-auto max-w-xs text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-ai-soft text-ai">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div className="mt-3 text-[13px] font-semibold text-foreground">
                    Ready when you are
                  </div>
                  <div className="mt-1 text-[12px] text-muted-foreground">
                    Press <span className="font-semibold text-foreground">Start Demo</span> to watch
                    Drivee AI handle this conversation step by step.
                  </div>
                </div>
              )}

              {active.steps.slice(0, Math.max(0, stepIndex + 1)).map((s, i) => {
                const isCurrent = i === stepIndex;
                const showAi = !isCurrent || phase === "answered";
                return (
                  <div key={`${active.id}-${i}`} className="flex flex-col gap-2.5">
                    {/* Customer */}
                    <div className="v2-bubble-in flex justify-end">
                      <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-foreground px-3 py-2 text-[13px] leading-relaxed text-background shadow-soft">
                        {s.customer}
                      </div>
                    </div>

                    {/* AI typing or response */}
                    {isCurrent && phase === "thinking" && (
                      <div className="flex justify-start">
                        <div className="rounded-2xl rounded-bl-sm border border-ai/20 bg-ai-soft px-3 py-2.5">
                          <div className="v2-typing">
                            <span />
                            <span />
                            <span />
                          </div>
                        </div>
                      </div>
                    )}
                    {showAi && (
                      <div className="v2-bubble-in flex justify-start">
                        <div className="max-w-[80%] rounded-2xl rounded-bl-sm border border-ai/20 bg-ai-soft px-3 py-2 text-[13px] leading-relaxed text-foreground shadow-soft">
                          <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-ai">
                            <Sparkles className="h-3 w-3" />
                            Drivee AI
                          </div>
                          {s.ai}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT — AI Action Engine */}
          <div className="rounded-2xl border border-ai/20 bg-background/60 p-4 backdrop-blur md:p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="ai-dot" />
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-ai">
                  AI Action Engine
                </span>
              </div>
              {engineStep && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${tempStyles[engineStep.temperature]}`}
                >
                  <Flame className="h-3 w-3" />
                  {engineStep.temperature}
                </span>
              )}
            </div>

            <div className="space-y-2">
              <EngineRow
                icon={Target}
                label="Intent detected"
                value={engineStep?.intent}
                thinking={phase === "thinking"}
              />
              <EngineRow icon={Layers} label="Customer stage" value={engineStep?.stage} />
              <EngineRow
                icon={Wand2}
                label="AI action"
                value={engineStep?.action}
                thinking={phase === "thinking"}
                highlight
              />
              <EngineRow
                icon={ArrowRightCircle}
                label="Next best step"
                value={engineStep?.nextStep}
              />
              <EngineRow icon={UserRound} label="Human handoff" value={engineStep?.handoff} />
            </div>

            {finished && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-[12.5px] font-semibold text-foreground">
                <CheckCircle2 className="h-4 w-4 text-success" />
                Conversation moved forward — ready for your team.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function EngineRow({
  icon: Icon,
  label,
  value,
  thinking,
  highlight,
}: {
  icon: LucideIcon;
  label: string;
  value?: string;
  thinking?: boolean;
  highlight?: boolean;
}) {
  return (
    <div
      key={value ?? "empty"}
      className={`v2-bubble-in flex items-start gap-3 rounded-xl border px-3 py-2.5 ${
        highlight ? "border-ai/25 bg-ai-soft" : "border-border bg-card/70"
      }`}
    >
      <div
        className={`mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg ${highlight ? "bg-ai text-ai-foreground" : "bg-muted text-foreground"}`}
      >
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground">
          {label}
        </div>
        <div className="mt-0.5 flex items-center gap-2 text-[12.5px] font-semibold text-foreground">
          {value ? (
            <>
              {thinking && highlight ? (
                <Loader2 className="h-3 w-3 animate-spin text-ai" />
              ) : (
                <CheckCircle2 className="h-3 w-3 text-ai" />
              )}
              <span className="truncate">{value}</span>
            </>
          ) : (
            <span className="text-muted-foreground/70">—</span>
          )}
        </div>
      </div>
    </div>
  );
}
