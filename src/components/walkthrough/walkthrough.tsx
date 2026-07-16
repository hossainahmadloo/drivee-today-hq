import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "@tanstack/react-router";
import {
  Sparkles,
  CheckSquare,
  Users,
  CalendarCheck,
  MessageCircle,
  ArrowRight,
  ArrowLeft,
  X,
  Check,
  MousePointerClick,
} from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

/* ------------------------------ Types ------------------------------ */

type StepAction = "click" | "next";

type Step = {
  title: string;
  body: string;
  tip?: string;
  /** Route to navigate to before waiting for the target */
  route?: string;
  /** DOM selector to spotlight. Omit for a centered coach card */
  selector?: string;
  /** How the step is completed */
  action?: StepAction;
};

export type Topic = {
  id: string;
  title: string;
  blurb: string;
  icon: React.ComponentType<{ className?: string }>;
  steps: Step[];
};

export const TOPICS: Topic[] = [
  {
    id: "task",
    title: "Create a task",
    blurb: "Capture a follow-up so nothing slips.",
    icon: CheckSquare,
    steps: [
      {
        title: "Open Tasks",
        body: "Click the Tasks entry in the sidebar to open the tasks board.",
        selector: 'a[href="/tasks"]',
        action: "click",
      },
      {
        title: "Start a new task",
        body: "Click the New task button to open the quick add modal.",
        route: "/tasks",
        selector: '[data-walkthrough="new-task"]',
        action: "click",
      },
      {
        title: "Give it a title",
        body: "Type a short, action-oriented title — e.g. 'Call Rita about her F-150 trade'.",
        selector: '[data-walkthrough="task-title"]',
        action: "next",
      },
      {
        title: "Save the task",
        body: "Hit Add task and it will land in the Open column, ready to work.",
        selector: '[data-walkthrough="task-save"]',
        action: "click",
      },
    ],
  },
  {
    id: "lead",
    title: "Work a lead",
    blurb: "Turn a new inquiry into a booked appointment.",
    icon: Users,
    steps: [
      {
        title: "Open Leads",
        body: "Click Leads in the sidebar to browse the pipeline.",
        selector: 'a[href="/leads"]',
        action: "click",
      },
      {
        title: "Pick a lead",
        body: "Click any row to open the slideover with score, vehicle and best contact cards up top.",
        route: "/leads",
        action: "next",
      },
      {
        title: "Take the next best action",
        body: "Reply, assign a rep, or schedule an appointment right from the slideover header.",
        action: "next",
      },
    ],
  },
  {
    id: "appointment",
    title: "Book an appointment",
    blurb: "Schedule test drives with the AI-assisted panel.",
    icon: CalendarCheck,
    steps: [
      {
        title: "Open Conversations",
        body: "Click Conversations in the sidebar and pick a lead from the queue.",
        selector: 'a[href="/conversations2"]',
        action: "click",
      },
      {
        title: "Open Schedule appointment",
        body: "In the right-side action cockpit, open the Schedule appointment panel.",
        route: "/conversations2",
        action: "next",
      },
      {
        title: "Choose a purpose",
        body: "Pick Test Drive, Delivery, etc. The title auto-fills with the customer name — edit it if you like.",
        action: "next",
      },
      {
        title: "Pick date & time",
        body: "Use the combined calendar + time picker, then confirm to send it to the customer.",
        action: "next",
      },
    ],
  },
  {
    id: "search",
    title: "Search a conversation",
    blurb: "Find any message inside a long thread.",
    icon: MessageCircle,
    steps: [
      {
        title: "Open Conversations",
        body: "Click Conversations in the sidebar.",
        selector: 'a[href="/conversations2"]',
        action: "click",
      },
      {
        title: "Open a thread",
        body: "Pick any conversation from the queue to open the thread.",
        route: "/conversations2",
        action: "next",
      },
      {
        title: "Toggle search",
        body: "Click the search icon in the thread header to reveal the search bar, then start typing.",
        action: "next",
      },
    ],
  },
];

/* ----------------------------- Context ----------------------------- */

type WalkthroughContextValue = {
  openPicker: () => void;
  start: (topicId: string) => void;
};

const WalkthroughContext = createContext<WalkthroughContextValue | null>(null);

export function useWalkthrough() {
  const ctx = useContext(WalkthroughContext);
  if (!ctx) throw new Error("useWalkthrough must be used within WalkthroughProvider");
  return ctx;
}

/* ---------------------------- Provider ---------------------------- */

type Mode = "closed" | "picker" | "running";

export function WalkthroughProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>("closed");
  const [topic, setTopic] = useState<Topic | null>(null);
  const [step, setStep] = useState(0);
  const navigate = useNavigate();

  const openPicker = useCallback(() => {
    setTopic(null);
    setStep(0);
    setMode("picker");
  }, []);

  const start = useCallback((id: string) => {
    const t = TOPICS.find((x) => x.id === id);
    if (!t) return;
    setTopic(t);
    setStep(0);
    setMode("running");
  }, []);

  const close = useCallback(() => {
    setMode("closed");
    setTopic(null);
    setStep(0);
  }, []);

  const next = useCallback(() => {
    if (!topic) return;
    if (step >= topic.steps.length - 1) {
      close();
    } else {
      setStep((s) => s + 1);
    }
  }, [topic, step, close]);

  const back = useCallback(() => setStep((s) => Math.max(0, s - 1)), []);

  // Navigate when entering a step with a route
  useEffect(() => {
    if (mode !== "running" || !topic) return;
    const s = topic.steps[step];
    if (s.route) navigate({ to: s.route });
  }, [mode, topic, step, navigate]);

  const value = useMemo(() => ({ openPicker, start }), [openPicker, start]);

  return (
    <WalkthroughContext.Provider value={value}>
      {children}
      <PickerDialog
        open={mode === "picker"}
        onClose={close}
        onPick={(t) => {
          setTopic(t);
          setStep(0);
          setMode("running");
        }}
      />
      {mode === "running" && topic && (
        <StepOverlay
          topic={topic}
          stepIndex={step}
          onNext={next}
          onBack={back}
          onClose={close}
          onRestart={openPicker}
        />
      )}
    </WalkthroughContext.Provider>
  );
}

/* --------------------------- Picker UI --------------------------- */

function PickerDialog({
  open,
  onClose,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (t: Topic) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl overflow-hidden p-0">
        <div className="p-6">
          <div className="flex items-center gap-2 text-ai">
            <Sparkles className="h-4 w-4" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">
              Interactive walkthrough
            </span>
          </div>
          <h2 className="mt-2 text-[20px] font-semibold tracking-tight text-foreground">
            What would you like to learn?
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Pick a topic — we'll guide your clicks, step by step, right in the app.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {TOPICS.map((t) => (
              <button
                key={t.id}
                onClick={() => onPick(t)}
                className="group flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-ai hover:bg-accent"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ai/10 text-ai">
                  <t.icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13.5px] font-semibold text-foreground">
                    {t.title}
                  </span>
                  <span className="mt-0.5 block text-[12px] text-muted-foreground">{t.blurb}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------------- Interactive step overlay ---------------------- */

type Rect = { x: number; y: number; width: number; height: number };

function useTargetRect(selector: string | undefined) {
  const [rect, setRect] = useState<Rect | null>(null);
  const [el, setEl] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    if (!selector) {
      setEl(null);
      setRect(null);
      return;
    }
    let raf = 0;
    let cancelled = false;

    const measure = (node: HTMLElement) => {
      const r = node.getBoundingClientRect();
      setRect({ x: r.left, y: r.top, width: r.width, height: r.height });
    };

    const tick = () => {
      if (cancelled) return;
      const node = document.querySelector(selector) as HTMLElement | null;
      if (node) {
        setEl(node);
        measure(node);
        return;
      }
      raf = window.requestAnimationFrame(tick);
    };
    tick();

    const onResize = () => {
      const node = document.querySelector(selector) as HTMLElement | null;
      if (node) measure(node);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onResize, true);
    const interval = window.setInterval(onResize, 400);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onResize, true);
      window.clearInterval(interval);
    };
  }, [selector]);

  return { rect, el };
}

function StepOverlay({
  topic,
  stepIndex,
  onNext,
  onBack,
  onClose,
  onRestart,
}: {
  topic: Topic;
  stepIndex: number;
  onNext: () => void;
  onBack: () => void;
  onClose: () => void;
  onRestart: () => void;
}) {
  const step = topic.steps[stepIndex];
  const { rect, el } = useTargetRect(step.selector);
  const pad = 8;

  // Auto-advance when user clicks the target
  useEffect(() => {
    if (step.action !== "click" || !el) return;
    const handler = () => {
      // slight delay so navigation/modals mount before next step's selector search
      window.setTimeout(onNext, 60);
    };
    el.addEventListener("click", handler, { once: true });
    return () => el.removeEventListener("click", handler);
  }, [el, step.action, onNext]);

  const spot = rect
    ? {
        x: rect.x - pad,
        y: rect.y - pad,
        width: rect.width + pad * 2,
        height: rect.height + pad * 2,
      }
    : null;

  // Coach card placement — below the target if room, else above, else centered
  const cardPos = useCardPosition(spot);

  const progress = ((stepIndex + 1) / topic.steps.length) * 100;
  const hasTarget = !!spot;
  const isClickStep = step.action === "click";

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none">
      {/* Dim + spotlight cutout via SVG mask */}
      <svg className="absolute inset-0 h-full w-full pointer-events-auto" onClick={onClose}>
        <defs>
          <mask id="walkthrough-mask">
            <rect width="100%" height="100%" fill="white" />
            {spot && (
              <rect
                x={spot.x}
                y={spot.y}
                width={spot.width}
                height={spot.height}
                rx={10}
                ry={10}
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="rgba(8, 10, 20, 0.55)"
          mask="url(#walkthrough-mask)"
        />
      </svg>

      {/* Highlight ring around target (pointer-events none so clicks pass through) */}
      {spot && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          className="absolute rounded-[12px] ring-2 ring-ai shadow-[0_0_0_6px_hsl(var(--ai)/0.25),0_18px_50px_-12px_hsl(var(--ai)/0.55)]"
          style={{
            left: spot.x,
            top: spot.y,
            width: spot.width,
            height: spot.height,
          }}
        />
      )}

      {/* Coach card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${topic.id}-${stepIndex}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
          className="pointer-events-auto absolute w-[360px] max-w-[calc(100vw-24px)] overflow-hidden rounded-xl border border-border bg-popover shadow-elevated"
          style={cardPos}
        >
          <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-ai/10 text-ai">
              <topic.icon className="h-3.5 w-3.5" />
            </span>
            <div className="text-[12.5px] font-semibold text-foreground">{topic.title}</div>
            <span className="ml-auto text-[11px] text-muted-foreground">
              {stepIndex + 1}/{topic.steps.length}
            </span>
            <button
              onClick={onClose}
              className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Close walkthrough"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="h-0.5 w-full bg-muted">
            <div className="h-full bg-ai transition-all" style={{ width: `${progress}%` }} />
          </div>
          <div className="px-4 py-3.5">
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ai">
              Step {stepIndex + 1}
            </div>
            <h3 className="mt-1 text-[15px] font-semibold tracking-tight text-foreground">
              {step.title}
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{step.body}</p>
            {step.tip && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-ai/30 bg-ai/5 px-2.5 py-1.5 text-[11.5px] text-foreground">
                <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-ai" />
                <span>{step.tip}</span>
              </div>
            )}
            {isClickStep && hasTarget && (
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-ai/10 px-2.5 py-1 text-[11px] font-medium text-ai">
                <MousePointerClick className="h-3 w-3" />
                Click the highlighted element to continue
              </div>
            )}
          </div>
          <div className="flex items-center justify-between border-t border-border px-3 py-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onRestart}
              className="text-[11.5px] text-muted-foreground"
            >
              Change topic
            </Button>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                onClick={onBack}
                disabled={stepIndex === 0}
                className="h-7 px-2 text-[11.5px]"
              >
                <ArrowLeft className="mr-1 h-3 w-3" />
                Back
              </Button>
              {stepIndex < topic.steps.length - 1 ? (
                <Button
                  size="sm"
                  onClick={onNext}
                  className="h-7 px-2 text-[11.5px]"
                  disabled={isClickStep && hasTarget}
                  title={isClickStep && hasTarget ? "Click the highlighted element" : undefined}
                >
                  Next
                  <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              ) : (
                <Button size="sm" onClick={onNext} className="h-7 px-2 text-[11.5px]">
                  <Check className="mr-1 h-3 w-3" />
                  Finish
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function useCardPosition(spot: Rect | null) {
  const [pos, setPos] = useState<React.CSSProperties>({
    left: "50%",
    top: "50%",
    transform: "translate(-50%, -50%)",
  });
  const cardRef = useRef({ w: 360, h: 220 });

  useLayoutEffect(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 14;
    const { w, h } = cardRef.current;

    if (!spot) {
      setPos({ left: "50%", top: "50%", transform: "translate(-50%, -50%)" });
      return;
    }

    // Try below the target
    let top = spot.y + spot.height + gap;
    let left = Math.min(Math.max(spot.x + spot.width / 2 - w / 2, 12), vw - w - 12);

    if (top + h > vh - 12) {
      // Try above
      const above = spot.y - gap - h;
      if (above > 12) {
        top = above;
      } else {
        // Try to the right
        const right = spot.x + spot.width + gap;
        if (right + w < vw - 12) {
          top = Math.min(Math.max(spot.y, 12), vh - h - 12);
          left = right;
        } else {
          // Fall back to left
          top = Math.min(Math.max(spot.y, 12), vh - h - 12);
          left = Math.max(12, spot.x - gap - w);
        }
      }
    }

    setPos({ left, top, transform: "none" });
  }, [spot]);

  return pos;
}