import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
  GraduationCap,
} from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type Step = { title: string; body: string; tip?: string };
type Topic = {
  id: string;
  title: string;
  blurb: string;
  icon: React.ComponentType<{ className?: string }>;
  steps: Step[];
};

const TOPICS: Topic[] = [
  {
    id: "task",
    title: "Creating a task",
    blurb: "Capture follow-ups so nothing slips through.",
    icon: CheckSquare,
    steps: [
      {
        title: "Open Tasks",
        body: "Jump to the Tasks page from the left sidebar, or press T anywhere to open Quick Add instantly.",
        tip: "Shortcut: press T",
      },
      {
        title: "Choose a status column",
        body: "Tasks are grouped into Open, Handoffs, and Completed. Use the column header to filter by type or sort.",
      },
      {
        title: "Fill the essentials",
        body: "Give it a clear title, pick a due date, assign an owner and (optionally) link it to a customer.",
      },
      {
        title: "Save & track",
        body: "The task appears in the Open column. Click it to open the details popup and manage progress.",
        tip: "Tip: use G then T to jump to Tasks.",
      },
    ],
  },
  {
    id: "lead",
    title: "Working a lead",
    blurb: "Turn a new inquiry into a booked appointment.",
    icon: Users,
    steps: [
      { title: "Open the Leads page", body: "Use the sidebar to open Leads and pick a segment on the left." },
      { title: "Open the lead", body: "Click a row to open the lead slideover with score, vehicle and best-contact cards up top." },
      { title: "Take action", body: "Reply, assign a rep, or schedule an appointment right from the slideover." },
      { title: "Log next step", body: "Create a task or note so the whole team stays in sync." },
    ],
  },
  {
    id: "appointment",
    title: "Booking an appointment",
    blurb: "Schedule test drives with the AI-assisted panel.",
    icon: CalendarCheck,
    steps: [
      { title: "Open a conversation", body: "From Conversations, pick a lead in the queue." },
      { title: "Click Schedule appointment", body: "The right-side action cockpit opens the appointment panel." },
      { title: "Pick a purpose", body: "Choose Test Drive, Delivery, etc. The title auto-fills with the customer name — edit it if you like." },
      { title: "Pick date & time", body: "Use the combined calendar + time picker, then confirm to send to the customer." },
    ],
  },
  {
    id: "search",
    title: "Searching a conversation",
    blurb: "Find any message inside a long thread.",
    icon: MessageCircle,
    steps: [
      { title: "Open a conversation", body: "Head to Conversations and select any thread." },
      { title: "Toggle search", body: "Click the search icon in the thread header to reveal the search bar." },
      { title: "Type your query", body: "Messages, event titles and transcripts filter as you type, with a match count." },
    ],
  },
];

export function WalkthroughLauncher() {
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [step, setStep] = useState(0);

  const reset = () => {
    setTopic(null);
    setStep(0);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 group inline-flex items-center gap-2 rounded-full bg-ai px-4 py-3 text-[13px] font-semibold text-white shadow-elevated transition-transform hover:-translate-y-0.5"
        aria-label="Start walkthrough"
      >
        <GraduationCap className="h-4 w-4" />
        Walkthrough
        <Sparkles className="h-3.5 w-3.5 opacity-80" />
      </button>

      <Dialog
        open={open}
        onOpenChange={(v) => {
          setOpen(v);
          if (!v) reset();
        }}
      >
        <DialogContent className="max-w-2xl overflow-hidden p-0">
          <AnimatePresence mode="wait">
            {!topic ? (
              <motion.div
                key="picker"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="p-6"
              >
                <div className="flex items-center gap-2 text-ai">
                  <Sparkles className="h-4 w-4" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                    Guided walkthrough
                  </span>
                </div>
                <h2 className="mt-2 text-[20px] font-semibold tracking-tight text-foreground">
                  What would you like to learn?
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Pick a topic and we'll walk you through it, step by step.
                </p>
                <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {TOPICS.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setTopic(t);
                        setStep(0);
                      }}
                      className="group flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-ai hover:bg-accent"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ai/10 text-ai">
                        <t.icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[13.5px] font-semibold text-foreground">
                          {t.title}
                        </span>
                        <span className="mt-0.5 block text-[12px] text-muted-foreground">
                          {t.blurb}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`step-${topic.id}-${step}`}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                className="flex flex-col"
              >
                <div className="flex items-center gap-2 border-b border-border px-5 py-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-ai/10 text-ai">
                    <topic.icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="text-[13px] font-semibold text-foreground">{topic.title}</div>
                  <span className="ml-auto text-[11px] text-muted-foreground">
                    Step {step + 1} of {topic.steps.length}
                  </span>
                  <button
                    onClick={() => {
                      setOpen(false);
                      reset();
                    }}
                    className="ml-2 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                    aria-label="Close"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="h-1 w-full bg-muted">
                  <div
                    className="h-full bg-ai transition-all"
                    style={{ width: `${((step + 1) / topic.steps.length) * 100}%` }}
                  />
                </div>
                <div className="px-6 py-6">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ai">
                    Step {step + 1}
                  </div>
                  <h3 className="mt-1 text-[18px] font-semibold tracking-tight text-foreground">
                    {topic.steps[step].title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
                    {topic.steps[step].body}
                  </p>
                  {topic.steps[step].tip && (
                    <div className="mt-4 flex items-start gap-2 rounded-lg border border-ai/30 bg-ai/5 px-3 py-2 text-[12px] text-foreground">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ai" />
                      <span>{topic.steps[step].tip}</span>
                    </div>
                  )}
                  <div className="mt-6 flex items-center gap-1.5">
                    {topic.steps.map((_, i) => (
                      <span
                        key={i}
                        className={`h-1.5 rounded-full transition-all ${
                          i === step ? "w-6 bg-ai" : i < step ? "w-3 bg-ai/50" : "w-3 bg-muted"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-border px-5 py-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={reset}
                    className="text-[12px] text-muted-foreground"
                  >
                    Pick another topic
                  </Button>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setStep((s) => Math.max(0, s - 1))}
                      disabled={step === 0}
                    >
                      <ArrowLeft className="mr-1 h-3.5 w-3.5" />
                      Back
                    </Button>
                    {step < topic.steps.length - 1 ? (
                      <Button size="sm" onClick={() => setStep((s) => s + 1)}>
                        Next
                        <ArrowRight className="ml-1 h-3.5 w-3.5" />
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => {
                          setOpen(false);
                          reset();
                        }}
                      >
                        <Check className="mr-1 h-3.5 w-3.5" />
                        Finish
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </>
  );
}