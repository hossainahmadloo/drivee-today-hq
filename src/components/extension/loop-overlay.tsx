import { useEffect, useRef } from "react";
import { Check, Radio, Send, Sparkles, X } from "lucide-react";
import { Drawer } from "./drawer";

export type ActionKind =
  | "text"
  | "ai-call"
  | "invite"
  | "choose"
  | "notify"
  | "send-many"
  | "review"
  | "ask"
  | "dismiss";

export interface LeadEvent {
  leadId: string;
  text: string;
}

export interface LoopAction {
  id: string;
  label: string;
  kind: ActionKind;
  primary?: boolean;
  doneText: string;
  leadEvents?: LeadEvent[];
}

export interface SofiaRoute {
  text: string;
  actions?: LoopAction[];
  done?: string;
}

export interface LoopEntry {
  id: string;
  who: string;
  whoTag?: string;
  time: string;
  update: string;
  sofia: SofiaRoute;
  resolved?: string;
  dismissed?: boolean;
}

export const EXAMPLES = [
  "Finance approved on the Reyes deal",
  "2019 Silverado is back on the lot",
  "New 2020 Tacoma trade-in just came in",
  "0% APR promo this weekend",
];

export const LOOP_SEED: LoopEntry[] = [
  {
    id: "seed-jamie",
    who: "Jamie",
    whoTag: "Sales",
    time: "18m ago",
    update: "Detailer finished the RAV4.",
    sofia: {
      text: "Told Danielle Cho it's ready — she's coming 5:30.",
      done: "✓ Sofia messaged Danielle — confirmed for 5:30",
    },
  },
  {
    id: "seed-desk",
    who: "Desk",
    time: "6m ago",
    update: "Bank wants one more paystub from Marcus.",
    sofia: {
      text: "I can ask Marcus for the paystub now. Send the request?",
      actions: [
        {
          id: "ask",
          label: "Ask Marcus",
          kind: "ask",
          primary: true,
          doneText: "✓ Sofia asked Marcus for the paystub",
          leadEvents: [{ leadId: "marcus", text: "📎 Sofia asked Marcus for the paystub" }],
        },
        { id: "dismiss", label: "Dismiss", kind: "dismiss", doneText: "Dismissed" },
      ],
    },
  },
];

export function routeUpdate(text: string): SofiaRoute {
  const t = text.toLowerCase();
  if (/finance|approved|reyes/.test(t)) {
    return {
      text: "Marcus Reyes was waiting on financing. I'll let him know he's approved and nudge him to finalize the Silverado.",
      actions: [
        {
          id: "text",
          label: "Text Marcus",
          kind: "text",
          primary: true,
          doneText: "✓ Sofia texted Marcus — approval sent",
          leadEvents: [
            { leadId: "marcus", text: "✅ Sofia told Marcus his financing is approved" },
          ],
        },
        {
          id: "aic",
          label: "AI call",
          kind: "ai-call",
          doneText: "✓ Sofia is calling Marcus with the approval",
          leadEvents: [
            { leadId: "marcus", text: "🤖 Sofia is calling Marcus with the approval news" },
          ],
        },
        { id: "dismiss", label: "Dismiss", kind: "dismiss", doneText: "Dismissed" },
      ],
    };
  }
  if (/silverado|back|lot/.test(t)) {
    return {
      text: "2 leads were waiting on this — Marcus Reyes (Researching) and Luis Ortega. Want me to invite both for a look this week?",
      actions: [
        {
          id: "invite",
          label: "Invite both",
          kind: "invite",
          primary: true,
          doneText: "✓ Sofia messaged Marcus + Luis — invites sent",
          leadEvents: [
            { leadId: "marcus", text: "🚗 Sofia invited Marcus to see the Silverado" },
            { leadId: "luis", text: "🚗 Sofia invited Luis to see the Silverado" },
          ],
        },
        { id: "choose", label: "Choose leads", kind: "choose", doneText: "✓ Opened lead picker" },
        { id: "dismiss", label: "Dismiss", kind: "dismiss", doneText: "Dismissed" },
      ],
    };
  }
  if (/tacoma|trade/.test(t)) {
    return {
      text: "No exact match yet, but this fits 3 Researching truck shoppers. I'll surface it to them and watch for interest.",
      actions: [
        {
          id: "notify",
          label: "Notify matches",
          kind: "notify",
          primary: true,
          doneText: "✓ Sofia notified 3 matching shoppers",
        },
        { id: "dismiss", label: "Dismiss", kind: "dismiss", doneText: "Dismissed" },
      ],
    };
  }
  if (/promo|apr|weekend/.test(t)) {
    return {
      text: "12 Researching leads could move on this. Send the promo to all Researching truck shoppers?",
      actions: [
        {
          id: "send",
          label: "Send to 12",
          kind: "send-many",
          primary: true,
          doneText: "✓ Sofia sent the promo to 12 leads",
        },
        {
          id: "review",
          label: "Review list",
          kind: "review",
          doneText: "✓ Opened the list for review",
        },
        { id: "dismiss", label: "Dismiss", kind: "dismiss", doneText: "Dismissed" },
      ],
    };
  }
  return {
    text: "Got it — logged for the team. I'll factor it into follow-ups and flag anything relevant.",
    actions: [{ id: "dismiss", label: "Dismiss", kind: "dismiss", doneText: "Dismissed" }],
  };
}

export function LoopOverlay({
  entries,
  draft,
  onDraftChange,
  onSend,
  onAction,
  thinkingId,
  onClose,
}: {
  entries: LoopEntry[];
  draft: string;
  onDraftChange: (v: string) => void;
  onSend: (text?: string) => void;
  onAction: (entryId: string, action: LoopAction) => void;
  thinkingId: string | null;
  onClose: () => void;
}) {
  const feedRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight, behavior: "smooth" });
  }, [entries, thinkingId]);

  return (
    <Drawer onClose={onClose} maxHeightPct={70}>
      {/* Header */}
      <div className="shrink-0 border-b border-border bg-card px-3 py-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ai text-ai-foreground">
              <Radio className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-foreground">Loop</div>
              <div className="mt-0.5 text-2xs text-muted-foreground">
                Tell Sofia what's happening — she'll route it to the right leads.
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Feed */}
      <div ref={feedRef} className="flex-1 space-y-3 overflow-y-auto bg-background px-3 py-3">
        {entries.map((e) => (
          <LoopItem
            key={e.id}
            entry={e}
            thinking={thinkingId === e.id}
            onAction={(a) => onAction(e.id, a)}
          />
        ))}
      </div>

      {/* Composer */}
      <div className="shrink-0 border-t border-border bg-card px-3 py-2.5">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              onClick={() => onDraftChange(ex)}
              className="rounded-full border border-border bg-background px-2 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors hover:border-ai/40 hover:bg-ai-soft/40 hover:text-ai"
              type="button"
            >
              {ex}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => onDraftChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSend();
              }
            }}
            placeholder="What's happening around the office?"
            className="ccb-input flex-1 text-sm"
          />
          <button
            onClick={() => onSend()}
            disabled={!draft.trim()}
            className="ccb-btn ccb-btn-violet ccb-btn-violet-primary disabled:opacity-50"
            type="button"
          >
            <Send className="h-3 w-3" />
            Send
          </button>
        </div>
      </div>
    </Drawer>
  );
}

export function LoopItem({
  entry,
  thinking,
  onAction,
}: {
  entry: LoopEntry;
  thinking: boolean;
  onAction: (a: LoopAction) => void;
}) {
  return (
    <div className="v2-bubble-in space-y-1.5">
      <div className="rounded-lg border border-border bg-card p-2.5">
        <div className="mb-0.5 flex items-center gap-1.5 text-2xs text-muted-foreground">
          <span className="font-semibold text-foreground">{entry.who}</span>
          {entry.whoTag && (
            <span className="rounded-sm bg-secondary px-1 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
              {entry.whoTag}
            </span>
          )}
          <span>· {entry.time}</span>
        </div>
        <div className="text-xs leading-relaxed text-foreground">{entry.update}</div>
      </div>

      {thinking ? (
        <div className="ai-surface flex items-center gap-2 rounded-lg px-3 py-2">
          <span className="ai-dot h-2 w-2 rounded-full bg-ai" />
          <span className="text-2xs font-medium text-ai">Sofia is routing this…</span>
        </div>
      ) : entry.sofia.done ? (
        <div className="flex items-start gap-1.5 rounded-lg bg-success/10 px-2.5 py-1.5 text-2xs font-medium text-success">
          <Check className="mt-px h-3 w-3 shrink-0" />
          <span>{entry.sofia.done}</span>
        </div>
      ) : (
        <div className="ai-surface rounded-lg p-2.5">
          <div className="mb-1 flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-wider text-ai">
            <Sparkles className="h-3 w-3" />
            Sofia
          </div>
          <p className="text-xs leading-relaxed text-foreground">{entry.sofia.text}</p>

          {entry.resolved ? (
            <div className="mt-2 flex items-start gap-1.5 rounded-md bg-success/10 px-2 py-1 text-2xs font-semibold text-success">
              <Check className="mt-px h-3 w-3 shrink-0" />
              <span>{entry.resolved}</span>
            </div>
          ) : entry.dismissed ? (
            <div className="mt-2 text-2xs italic text-muted-foreground">Dismissed</div>
          ) : entry.sofia.actions ? (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {entry.sofia.actions.map((a) => (
                <button
                  key={a.id}
                  onClick={() => onAction(a)}
                  className={
                    a.kind === "dismiss"
                      ? "rounded-md border border-border bg-background px-2 py-1 text-2xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                      : a.primary
                        ? "inline-flex items-center gap-1 rounded-md bg-ai px-2 py-1 text-2xs font-semibold text-ai-foreground transition-opacity hover:opacity-90"
                        : "inline-flex items-center gap-1 rounded-md border border-ai/30 bg-card px-2 py-1 text-2xs font-semibold text-ai transition-colors hover:bg-ai-soft"
                  }
                  type="button"
                >
                  {a.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
