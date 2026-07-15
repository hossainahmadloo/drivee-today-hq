import { useEffect, useRef, useState } from "react";
import { Sparkles, ChevronRight, ArrowLeft, Mic, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { formatRelative, urgencyBand, HANDOFF_SLA_MS, type HandoffTask } from "./sync-types";

// Built as a factory so timestamps resolve on the client (avoids SSR hydration mismatch).
export function createSeedHandoffs(now: number = Date.now()): HandoffTask[] {
  return [
    // Open handoffs
    {
      id: "h1",
      leadId: "1",
      createdBy: "sofia",
      createdAt: now - 12 * 60 * 1000, // 12 min ago → Warning
      type: "call",
      title: "Call Bradford about test drive scheduling",
      context:
        "Customer asked twice about availability for Tuesday. Need to confirm pricing before scheduling.",
      status: "open",
    },
    {
      id: "h2",
      leadId: "1",
      createdBy: "sofia",
      createdAt: now - 28 * 60 * 1000, // 28 min ago → Critical
      type: "inventory",
      title: "Check tire tread on Sprinter 2500",
      context: "Customer asked about tire condition. I don't have this info.",
      status: "open",
    },
    {
      id: "h3",
      leadId: "1",
      createdBy: "sofia",
      createdAt: now - 32 * 60 * 1000, // 32 min ago → Escalated
      type: "finance",
      title: "Confirm finance pre-approval status",
      context: "Customer asked if their pre-approval covers the Sprinter trim.",
      status: "open",
    },
    // Synced history handoffs
    {
      id: "h4",
      leadId: "1",
      createdBy: "sofia",
      createdAt: now - 3 * 24 * 60 * 60 * 1000,
      type: "call",
      title: "Follow up on trade-in photos",
      context: "Sent trade-in photo request. Customer uploaded 3 images. Estimated $4,200.",
      status: "synced",
    },
    {
      id: "h5",
      leadId: "1",
      createdBy: "sofia",
      createdAt: now - 5 * 24 * 60 * 60 * 1000,
      type: "finance",
      title: "Lock financing rate with lender",
      context: "Pre-approved at 6.4% APR for 60 months. Customer confirmed down payment.",
      status: "synced",
    },
    {
      id: "h6",
      leadId: "1",
      createdBy: "sofia",
      createdAt: now - 8 * 24 * 60 * 60 * 1000,
      type: "inventory",
      title: "Verify Sprinter high-roof availability",
      context: "Confirmed in stock. Scheduled customer walk-around for Monday.",
      status: "synced",
    },
  ];
}

export const SEED_HANDOFFS: HandoffTask[] = createSeedHandoffs(0);

export function HandoffCard({
  handoff,
  onStartSync,
}: {
  handoff: HandoffTask;
  onStartSync: () => void;
}) {
  const [extensions, setExtensions] = useState(0);
  const remaining = HANDOFF_SLA_MS - (Date.now() - handoff.createdAt);
  const escalated = urgencyBand(remaining) === "escalated";
  return (
    <div className="rounded-lg border border-ai/20 bg-ai-soft/40 p-3">
      <div className="flex items-center gap-1.5">
        <Sparkles className="h-3 w-3 text-ai" />
        <span className="text-[10px] font-semibold uppercase tracking-wider text-ai">
          Sofia · {formatRelative(handoff.createdAt)}
        </span>
        {extensions > 0 && (
          <span className="rounded-md border border-ai/30 bg-card px-1.5 py-0.5 text-[10px] font-semibold text-ai">
            +{extensions * 30}m
          </span>
        )}
        {escalated && (
          <span className="ml-auto inline-flex items-center gap-1 rounded-md border border-destructive/30 bg-destructive/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-destructive">
            <AlertTriangle className="h-2.5 w-2.5" /> Escalated
          </span>
        )}
      </div>
      <p className="mt-1.5 text-[13px] font-medium text-foreground">{handoff.title}</p>
      <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{handoff.context}</p>
      <div className="mt-2.5 flex items-center gap-2">
        <button
          onClick={onStartSync}
          className="inline-flex items-center gap-1.5 rounded-lg bg-ai px-3 py-1.5 text-[11px] font-medium text-ai-foreground shadow-sm hover:bg-ai/90"
        >
          Sync with Sofia <ChevronRight className="h-3 w-3" />
        </button>
        <button
          onClick={() => {
            setExtensions((n) => n + 1);
            toast.success("Sync extended by 30 minutes");
          }}
          className="rounded-lg border border-border bg-card px-3 py-1.5 text-[11px] font-medium text-foreground hover:bg-muted"
        >
          Extend · +30 min
        </button>
      </div>
    </div>
  );
}

type ChatRole = "sofia" | "user";
interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
  time: number;
}

type SyncPhase =
  | "pending"
  | "q1_typing"
  | "q1_open"
  | "q2_typing"
  | "q2_open"
  | "confirm_typing"
  | "confirm";

function extractLeadNameFromTitle(title: string): string {
  const match = title.match(/^Call (\w+)/i);
  if (match) return match[1];
  return "the customer";
}

export function SofiaChat({
  handoff,
  onCancel,
  onDone,
  hideBack = false,
  firstQuestion,
  skipPending = false,
}: {
  handoff: HandoffTask;
  onCancel: () => void;
  onDone: (userAnswers?: string[]) => void;
  hideBack?: boolean;
  firstQuestion?: string;
  skipPending?: boolean;
}) {
  const [phase, setPhase] = useState<SyncPhase>(skipPending ? "q1_typing" : "pending");
  const [extensions, setExtensions] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [composer, setComposer] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const leadName = extractLeadNameFromTitle(handoff.title);
  const q1Text = firstQuestion ?? `How did the call with ${leadName} go?`;

  useEffect(() => {
    if (phase === "q1_typing") {
      const t = setTimeout(() => {
        setMessages((m) => [
          ...m,
          {
            id: `s1-${Date.now()}`,
            role: "sofia",
            text: q1Text,
            time: Date.now(),
          },
        ]);
        setPhase("q1_open");
      }, 900);
      return () => clearTimeout(t);
    }
    if (phase === "q2_typing") {
      const t = setTimeout(() => {
        setMessages((m) => [
          ...m,
          {
            id: `s2-${Date.now()}`,
            role: "sofia",
            text: "Got it. What should I do next?",
            time: Date.now(),
          },
        ]);
        setPhase("q2_open");
      }, 800);
      return () => clearTimeout(t);
    }
    if (phase === "confirm_typing") {
      const t = setTimeout(() => {
        setMessages((m) => [
          ...m,
          {
            id: `s3-${Date.now()}`,
            role: "sofia",
            text: "✓ Got it. I'll handle this. Lead handed back to me.",
            time: Date.now(),
          },
        ]);
        setPhase("confirm");
      }, 1000);
      return () => clearTimeout(t);
    }
  }, [phase, leadName]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages.length, phase]);

  const composerDisabled = phase !== "q1_open" && phase !== "q2_open";
  const showTypingIndicator =
    phase === "q1_typing" || phase === "q2_typing" || phase === "confirm_typing";

  const send = () => {
    if (!composer.trim() || composerDisabled) return;
    const text = composer.trim();
    setMessages((m) => [...m, { id: `u-${Date.now()}`, role: "user", text, time: Date.now() }]);
    setComposer("");
    if (phase === "q1_open") setPhase("q2_typing");
    else if (phase === "q2_open") setPhase("confirm_typing");
  };

  const reset = () => {
    setMessages([]);
    setComposer("");
    setPhase("q1_typing");
  };

  const handleExtend = () => {
    setExtensions((n) => n + 1);
    toast.success("Sync extended by 30 minutes");
  };

  const handleComplete = () => {
    setPhase("q1_typing");
  };

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-4">
        {!hideBack && (
          <button
            onClick={onCancel}
            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Back to Tasks"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
        )}
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-ai" />
          <span className="text-[13px] font-semibold text-foreground">Sofia</span>
          <span className="text-[11px] text-muted-foreground">· syncing handoff</span>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        <div className="rounded-lg border border-ai/20 bg-ai-soft p-3">
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-ai" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-ai">
              Sofia · {formatRelative(handoff.createdAt)}
            </span>
            {extensions > 0 && (
              <span className="ml-auto rounded-md border border-ai/30 bg-card px-1.5 py-0.5 text-[10px] font-semibold text-ai">
                +{extensions * 30}m extended
              </span>
            )}
          </div>
          <p className="mt-1.5 text-[13px] font-medium text-foreground">{handoff.title}</p>
          <p className="mt-1 text-[12px] leading-snug text-muted-foreground">{handoff.context}</p>
        </div>

        {phase === "pending" && (
          <div className="ccb-msg-in space-y-2 rounded-lg border border-border bg-card p-3">
            <p className="text-[12px] text-muted-foreground">
              Need more time before you can sync? Extend the window. Ready to update Sofia? Complete
              the sync now.
            </p>
            <div className="flex flex-col gap-2 pt-1 sm:flex-row">
              <button
                onClick={handleExtend}
                className="flex-1 rounded-md border border-border bg-card px-3 py-2 text-[12px] font-medium text-foreground hover:bg-muted"
              >
                Extend sync · +30 min
              </button>
              <button
                onClick={handleComplete}
                className="flex-1 rounded-md bg-ai px-3 py-2 text-[12px] font-medium text-ai-foreground hover:bg-ai/90"
              >
                Complete sync
              </button>
            </div>
          </div>
        )}

        {messages.map((m) => (
          <ChatBubble key={m.id} message={m} />
        ))}

        {showTypingIndicator && <TypingIndicator />}

        {phase === "confirm" && (
          <div className="ccb-msg-in flex items-center gap-2 pl-1 pt-1">
            <button
              onClick={() => {
                toast.success("Synced with Sofia — handoff complete");
                onDone(messages.filter((m) => m.role === "user").map((m) => m.text));
              }}
              className="inline-flex items-center gap-1 rounded-md bg-ai px-3 py-1.5 text-[11px] font-medium text-ai-foreground hover:bg-ai/90"
            >
              Looks right
            </button>
            <button
              onClick={reset}
              className="text-[11px] font-medium text-muted-foreground hover:text-foreground"
            >
              Edit
            </button>
          </div>
        )}
      </div>

      {phase !== "pending" && (
        <div className="shrink-0 border-t border-border bg-card p-3">
          <div className="rounded-lg border border-border bg-card focus-within:border-ai/40 focus-within:ring-2 focus-within:ring-ai/20">
            <textarea
              value={composer}
              onChange={(e) => setComposer(e.target.value)}
              placeholder={composerDisabled ? "Sofia is typing..." : "Type a message..."}
              disabled={composerDisabled}
              rows={2}
              className="block w-full resize-none bg-transparent px-3 py-2 text-[13px] leading-snug text-foreground placeholder:text-muted-foreground outline-none disabled:cursor-not-allowed disabled:bg-muted"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
            />
            <div className="flex items-center justify-between border-t border-border px-2 py-1.5">
              <button
                onClick={() => toast("Voice input — coming soon")}
                disabled={composerDisabled}
                className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
                aria-label="Dictate"
              >
                <Mic className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={send}
                disabled={composerDisabled || !composer.trim()}
                className="rounded-md bg-ai px-3 py-1 text-[11px] font-medium text-ai-foreground hover:bg-ai/90 disabled:cursor-not-allowed disabled:bg-border"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ChatBubble({ message }: { message: ChatMessage }) {
  if (message.role === "sofia") {
    return (
      <div className="ccb-msg-in flex flex-col items-start">
        <div className="relative max-w-[80%] rounded-2xl rounded-bl-md border-l-2 border-ai bg-ai-soft px-3.5 py-2 text-[13px] text-foreground">
          <Sparkles className="absolute -left-2.5 -top-2 h-4 w-4 rounded-full bg-card p-0.5 text-ai shadow-sm" />
          {message.text}
        </div>
      </div>
    );
  }
  return (
    <div className="ccb-msg-in flex flex-col items-end">
      <div className="max-w-[80%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-[13px] text-white">
        {message.text}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="ccb-msg-in flex flex-col items-start">
      <div className="rounded-2xl rounded-bl-md bg-ai-soft px-3 py-2.5">
        <div className="flex items-center gap-1">
          <span
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-ai"
            style={{ animationDelay: "0ms" }}
          />
          <span
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-ai"
            style={{ animationDelay: "150ms" }}
          />
          <span
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-ai"
            style={{ animationDelay: "300ms" }}
          />
        </div>
      </div>
    </div>
  );
}
