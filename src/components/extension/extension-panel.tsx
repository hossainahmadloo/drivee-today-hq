import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Bot,
  CalendarPlus,
  Check,
  ClipboardCheck,

  Clock,
  MessageSquare,
  Minimize2,
  Maximize2,
  Paperclip,
  Phone,
  PhoneCall,
  Radio,
  Search,
  Send,
  Settings,
  Sparkles,
  UserRound,
  Wand2,
  X,
} from "lucide-react";
import {
  LoopOverlay,
  LOOP_SEED,
  LoopItem,
  EXAMPLES as LOOP_EXAMPLES,
  routeUpdate,
  type LoopEntry,
  type LoopAction,
} from "./loop-overlay";
import { Drawer } from "./drawer";

/* ─────────── Types & constants ─────────── */

type Ownership = "sofia" | "human";
export type PreviewState = "default" | "you-own" | "no-match" | "multi-match" | "sync-open";
export type PanelMode = "glance" | "workspace";
type Tab = "conversation" | "snapshot" | "sync";
type ApptStatus = "needs-confirmation" | "confirmed" | "shown" | "no-show";

interface Msg {
  id: string;
  sender: "lead" | "sofia" | "human" | "system";
  text: string;
  time?: string;
  sep?: boolean;
}
interface SyncMsg {
  id: string;
  sender: "sofia" | "human";
  text: string;
  time?: string;
}
interface Appointment {
  label: string;
  when: string;
  vehicle: string;
  status: ApptStatus;
}
type LeadStatus = "Researching" | "Hot" | "Warm" | "Ghost";
interface Lead {
  id: string;
  name: string;
  phone: string;
  status: LeadStatus;
  lastActivity: string;
  vehicle: string;
  seed: Msg[];
  suggested: string;
  appointment: Appointment | null;
  stalled?: string;
  sofiaRead: string;
}

const MARCUS_SEED: Msg[] = [
  { id: "sep1", sender: "lead", text: "SMS · 4 days ago", sep: true },
  { id: "m1", sender: "lead", text: "Still got that 2019 Silverado on the lot?" },
  {
    id: "m2",
    sender: "sofia",
    text: "We do — the LT Trail Boss, 48k miles. Want me to hold it for a look this week?",
  },
  { id: "sep2", sender: "lead", text: "SMS · 3 days ago", sep: true },
  {
    id: "m3",
    sender: "lead",
    text: "Maybe. What kind of monthly payment we talking with $3k down?",
  },
];

const MARCUS_SUGGESTED =
  "Hey Marcus — with $3k down on the Silverado you're looking around $420/mo on approved credit. Want me to grab you a time to take it out this week?";

const LEADS: Lead[] = [
  {
    id: "marcus",
    name: "Marcus Reyes",
    phone: "(802) 555-0148",
    status: "Researching",
    lastActivity: "Asked about 2019 Silverado",
    vehicle: "2019 Chevy Silverado LT Trail Boss",
    seed: MARCUS_SEED,
    suggested: MARCUS_SUGGESTED,
    appointment: {
      label: "Test drive",
      when: "Thu 2:30 PM",
      vehicle: "Silverado LT",
      status: "confirmed",
    },
    stalled: "Stalled: asked about financing 3 days ago — no reply sent yet.",
    sofiaRead: "High intent — stalled on payment question, 3 days quiet.",
  },
  {
    id: "danielle",
    name: "Danielle Cho",
    phone: "(802) 555-0233",
    status: "Hot",
    lastActivity: "Wants to test drive 2021 RAV4 today",
    vehicle: "2021 Toyota RAV4 XLE",
    seed: [
      { id: "d-sep", sender: "lead", text: "SMS · today", sep: true },
      { id: "d1", sender: "lead", text: "Can I come see the RAV4 later today?" },
      { id: "d2", sender: "sofia", text: "Absolutely — 4pm or 5:30pm work best. Which one?" },
    ],
    suggested: "Hey Danielle — 5:30 is yours. I'll have the RAV4 XLE out front and keys ready.",
    appointment: null,
    sofiaRead: "Ready to buy — just needs a time locked in today.",
  },
  {
    id: "terrence",
    name: "Terrence Blake",
    phone: "(802) 555-0195",
    status: "Ghost",
    lastActivity: "No reply in 12 days",
    vehicle: "2018 Ford F-150",
    seed: [
      { id: "t-sep", sender: "lead", text: "SMS · 12 days ago", sep: true },
      { id: "t1", sender: "sofia", text: "Following up on the F-150 — still shopping?" },
    ],
    suggested:
      "Terrence — quick check-in. We just got two more F-150s in this week. Want the rundown?",
    appointment: null,
    sofiaRead: "Gone quiet — worth one warm re-engage before dropping.",
  },
  {
    id: "priya",
    name: "Priya Nair",
    phone: "(802) 555-0471",
    status: "Warm",
    lastActivity: "Comparing 2020 CR-V trims",
    vehicle: "2020 Honda CR-V EX-L",
    seed: [
      { id: "p-sep", sender: "lead", text: "SMS · 2 days ago", sep: true },
      { id: "p1", sender: "lead", text: "What's the diff between EX and EX-L again?" },
      {
        id: "p2",
        sender: "sofia",
        text: "EX-L adds leather, power tailgate, and heated seats. Want me to line up both to sit in?",
      },
    ],
    suggested: "Priya — happy to have both side by side Saturday morning. Want 10am?",
    appointment: null,
    sofiaRead: "Comparing trims — deciding stage, invite for a side-by-side.",
  },
  {
    id: "luis",
    name: "Luis Ortega",
    phone: "(802) 555-0388",
    status: "Researching",
    lastActivity: "Opened financing email 3x",
    vehicle: "2022 Jeep Grand Cherokee",
    seed: [
      { id: "l-sep", sender: "lead", text: "Email · yesterday", sep: true },
      { id: "l1", sender: "sofia", text: "Sent Luis a payment scenario at $2k down." },
    ],
    suggested:
      "Luis — noticed you took another look at the numbers. Want to lock in a quick call to walk through options?",
    appointment: null,
    sofiaRead: "Payment-curious — opened numbers 3x, ready for a call.",
  },
];

const statusTone: Record<LeadStatus, string> = {
  Researching: "bg-ai-soft text-ai",
  Hot: "bg-destructive/15 text-destructive",
  Warm: "bg-warning/15 text-warning",
  Ghost: "bg-muted text-muted-foreground",
};
const statusDot: Record<LeadStatus, string> = {
  Researching: "bg-ai",
  Hot: "bg-destructive",
  Warm: "bg-warning",
  Ghost: "bg-muted-foreground",
};

interface LeadState {
  messages: Msg[];
  syncMessages: SyncMsg[];
  syncOpen: boolean;
  ownership: Ownership;
  appointment: Appointment | null;
  draft: string;
  vehicleHeld: boolean;
}

function buildInitialLeadStates(
  initialOwnership: Ownership,
  marcusSyncOpen: boolean,
): Record<string, LeadState> {
  const out: Record<string, LeadState> = {};
  for (const lead of LEADS) {
    const isMarcus = lead.id === "marcus";
    out[lead.id] = {
      messages: lead.seed,
      syncMessages:
        isMarcus && marcusSyncOpen
          ? [
              {
                id: "sync-seed",
                sender: "sofia",
                text: "Marcus asked if we take trade-ins. Okay to tell him yes and ask what he's driving now?",
                time: "12m ago",
              },
            ]
          : [],
      syncOpen: isMarcus ? marcusSyncOpen : false,
      ownership: isMarcus ? initialOwnership : "sofia",
      appointment: lead.appointment,
      draft: "",
      vehicleHeld: false,
    };
  }
  return out;
}

/* ─────────── Shared cockpit hook ─────────── */

function useCockpit(initialOwnership: Ownership, marcusSyncOpen: boolean) {
  const [leadStates, setLeadStates] = useState<Record<string, LeadState>>(() =>
    buildInitialLeadStates(initialOwnership, marcusSyncOpen),
  );
  const [currentLeadId, setCurrentLeadId] = useState<string>("marcus");
  const [loopEntries, setLoopEntries] = useState<LoopEntry[]>(LOOP_SEED);
  const [loopDraft, setLoopDraft] = useState("");
  const [loopThinkingId, setLoopThinkingId] = useState<string | null>(null);
  const [aiCallInProgress, setAiCallInProgress] = useState(false);
  const [pausedNote, setPausedNote] = useState(false);
  const [justSent, setJustSent] = useState(false);

  useEffect(() => {
    setLeadStates(buildInitialLeadStates(initialOwnership, marcusSyncOpen));
    setCurrentLeadId("marcus");
  }, [initialOwnership, marcusSyncOpen]);

  const lead = LEADS.find((l) => l.id === currentLeadId)!;
  const st = leadStates[currentLeadId];

  const loopPending = useMemo(
    () => loopEntries.filter((e) => e.sofia.actions && !e.resolved && !e.dismissed).length,
    [loopEntries],
  );

  const patch = (id: string, fn: (s: LeadState) => LeadState) =>
    setLeadStates((prev) => ({ ...prev, [id]: fn(prev[id]) }));

  const flipToHuman = () => {
    if (st.ownership === "sofia") {
      patch(currentLeadId, (s) => ({ ...s, ownership: "human" }));
      appendSystem(currentLeadId, "Sofia paused — you're handling this lead");
      setPausedNote(true);
      setTimeout(() => setPausedNote(false), 4000);
    }
  };

  const takeOver = () => {
    if (st.ownership === "sofia") {
      patch(currentLeadId, (s) => ({ ...s, ownership: "human" }));
      appendSystem(currentLeadId, "Sofia paused — you're handling this lead");
    }
  };

  const handBack = () => {
    if (st.ownership === "human") {
      patch(currentLeadId, (s) => ({ ...s, ownership: "sofia" }));
      appendSystem(currentLeadId, "Handed back to Sofia");
    }
  };

  const toggleOwnership = () => (st.ownership === "sofia" ? takeOver() : handBack());

  const appendSystem = (leadId: string, text: string) => {
    patch(leadId, (s) => ({
      ...s,
      messages: [
        ...s.messages,
        { id: `sys${Date.now()}`, sender: "system", text, time: "just now" },
      ],
    }));
  };

  const setDraft = (v: string) => patch(currentLeadId, (s) => ({ ...s, draft: v }));

  const handleSend = (opts?: { attachment?: string; scheduledFor?: string }) => {
    const text = st.draft.trim();
    if (!text && !opts?.attachment) return;
    if (opts?.scheduledFor) {
      appendSystem(
        currentLeadId,
        `🕐 Message scheduled for ${opts.scheduledFor} — "${text.slice(0, 60)}${text.length > 60 ? "…" : ""}"`,
      );
      patch(currentLeadId, (s) => ({ ...s, draft: "" }));
      flipToHuman();
      setJustSent(true);
      setTimeout(() => setJustSent(false), 750);
      return;
    }
    const sender: "sofia" | "human" = st.ownership === "sofia" ? "sofia" : "human";
    const finalText = opts?.attachment ? `${text}\n📎 ${opts.attachment}` : text;
    patch(currentLeadId, (s) => ({
      ...s,
      messages: [
        ...s.messages,
        { id: `m${Date.now()}`, sender, text: finalText, time: "just now" },
      ],
      draft: "",
    }));
    flipToHuman();
    setJustSent(true);
    setTimeout(() => setJustSent(false), 750);
  };

  const generateDraft = () => {
    patch(currentLeadId, (s) => ({ ...s, draft: lead.suggested }));
  };

  const improveDraft = () => {
    patch(currentLeadId, (s) => {
      const t = s.draft.trim();
      if (!t) return s;
      // Naive "improvement": add a warmer opener + concrete CTA
      const improved =
        `Hey ${lead.name.split(" ")[0]} — ${t.replace(/^hey[,\s]*/i, "").replace(/^hi[,\s]*/i, "")}` +
        (/\?$/.test(t) ? "" : " Let me know what works and I'll lock it in.");
      return { ...s, draft: improved };
    });
  };

  const handleCallMyself = () => {
    appendSystem(currentLeadId, `📞 You called ${lead.name.split(" ")[0]}`);
    flipToHuman();
  };

  const handleStartAiCall = (plan: string) => {
    appendSystem(
      currentLeadId,
      `🤖 Sofia is calling ${lead.name.split(" ")[0]} — ${plan.slice(0, 90)}${plan.length > 90 ? "…" : ""}`,
    );
    setAiCallInProgress(true);
    setTimeout(() => {
      setAiCallInProgress(false);
      appendSystem(
        currentLeadId,
        `✅ AI call complete — ${lead.name.split(" ")[0]} booked for Thu 2:30 PM`,
      );
    }, 3500);
  };

  const handleBook = () => {
    if (!st.appointment) {
      const appt: Appointment = {
        label: "Test drive",
        when: "Thu 2:30 PM",
        vehicle: lead.vehicle.split(" ").slice(0, 3).join(" "),
        status: "needs-confirmation",
      };
      patch(currentLeadId, (s) => ({ ...s, appointment: appt }));
      appendSystem(currentLeadId, "🗓 Test drive booked — Thu 2:30 PM · needs confirmation");
    } else {
      appendSystem(currentLeadId, "🗓 Appointment reminder sent");
    }
    flipToHuman();
  };

  const setApptStatus = (status: ApptStatus) => {
    patch(currentLeadId, (s) =>
      s.appointment ? { ...s, appointment: { ...s.appointment, status } } : s,
    );
    const map: Record<ApptStatus, string> = {
      "needs-confirmation": "🗓 Appointment set — awaiting confirmation",
      confirmed: "✅ Appointment confirmed",
      shown: `🚗 ${lead.name.split(" ")[0]} showed`,
      "no-show": `⚠️ ${lead.name.split(" ")[0]} no-showed`,
    };
    appendSystem(currentLeadId, map[status]);
  };

  const handleLogOutcome = (outcome: string) => {
    const map: Record<string, string> = {
      Reached: `✅ Logged: reached ${lead.name.split(" ")[0]}`,
      "Left voicemail": "📭 Logged: left voicemail",
      Booked: "🗓 Logged: appointment booked",
      "Not interested": "🚫 Logged: not interested",
    };
    appendSystem(currentLeadId, map[outcome] ?? `Logged: ${outcome}`);
  };

  const briefSofia = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    patch(currentLeadId, (s) => ({
      ...s,
      messages: [
        ...s.messages,
        {
          id: `brief-${Date.now()}`,
          sender: "system",
          text: `📝 You briefed Sofia: "${trimmed}"`,
          time: "just now",
        },
      ],
    }));
    setTimeout(() => {
      appendSystem(currentLeadId, `✨ Sofia acknowledged — she'll factor that in`);
    }, 600);
  };

  const answerOpenSync = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    patch(currentLeadId, (s) => ({
      ...s,
      syncMessages: [
        ...s.syncMessages,
        { id: `sync-h-${Date.now()}`, sender: "human", text: trimmed, time: "just now" },
      ],
    }));
    setTimeout(() => {
      patch(currentLeadId, (s) => ({
        ...s,
        syncOpen: false,
        syncMessages: [
          ...s.syncMessages,
          {
            id: `sync-s-${Date.now()}`,
            sender: "sofia",
            text: `Got it — I'll factor that in and keep ${lead.name.split(" ")[0]} moving.`,
            time: "just now",
          },
        ],
      }));
    }, 700);
  };

  const sendSyncMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    patch(currentLeadId, (s) => ({
      ...s,
      syncMessages: [
        ...s.syncMessages,
        { id: `sync-h-${Date.now()}`, sender: "human", text: trimmed, time: "just now" },
      ],
    }));
    setTimeout(() => {
      patch(currentLeadId, (s) => ({
        ...s,
        syncOpen: false,
        syncMessages: [
          ...s.syncMessages,
          {
            id: `sync-s-${Date.now()}`,
            sender: "sofia",
            text: `Got it — I'll pick it up from there.`,
            time: "just now",
          },
        ],
      }));
    }, 700);
  };

  const switchLead = (id: string) => setCurrentLeadId(id);

  const sendLoop = (raw?: string) => {
    const text = (raw ?? loopDraft).trim();
    if (!text) return;
    const id = `you-${Date.now()}`;
    setLoopEntries((prev) => [
      ...prev,
      { id, who: "You", time: "just now", update: text, sofia: { text: "" } },
    ]);
    setLoopDraft("");
    setLoopThinkingId(id);
    setTimeout(() => {
      const route = routeUpdate(text);
      setLoopEntries((prev) => prev.map((e) => (e.id === id ? { ...e, sofia: route } : e)));
      setLoopThinkingId(null);
    }, 650);
  };

  const runLoopAction = (entryId: string, action: LoopAction) => {
    setLoopEntries((prev) =>
      prev.map((e) => {
        if (e.id !== entryId) return e;
        if (action.kind === "dismiss") return { ...e, dismissed: true };
        return { ...e, resolved: action.doneText };
      }),
    );
    if (action.leadEvents && action.leadEvents.length) {
      setLeadStates((prev) => {
        const out = { ...prev };
        for (const ev of action.leadEvents!) {
          if (!out[ev.leadId]) continue;
          out[ev.leadId] = {
            ...out[ev.leadId],
            messages: [
              ...out[ev.leadId].messages,
              {
                id: `loop-${Date.now()}-${ev.leadId}`,
                sender: "system",
                text: ev.text,
                time: "just now",
              },
            ],
          };
        }
        return out;
      });
    }
  };

  return {
    leadStates,
    lead,
    st,
    currentLeadId,
    loopEntries,
    loopDraft,
    loopThinkingId,
    loopPending,
    aiCallInProgress,
    pausedNote,
    justSent,
    setLoopDraft,
    toggleOwnership,
    takeOver,
    handBack,
    handleSend,
    generateDraft,
    improveDraft,

    handleCallMyself,
    handleStartAiCall,
    handleBook,
    setApptStatus,
    handleLogOutcome,
    briefSofia,
    answerOpenSync,
    sendSyncMessage,
    switchLead,
    setDraft,
    sendLoop,
    runLoopAction,
  };
}

type Cockpit = ReturnType<typeof useCockpit>;

/* ─────────── Panel entry ─────────── */

export function ExtensionPanel({
  state,
  mode,
  onToggleMode,
}: {
  state: PreviewState;
  mode: PanelMode;
  onToggleMode: () => void;
}) {
  const cockpit = useCockpit(state === "you-own" ? "human" : "sofia", state === "sync-open");

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-background">
      {state === "no-match" ? (
        <NoMatchView />
      ) : state === "multi-match" ? (
        <MultiMatchView />
      ) : mode === "glance" ? (
        <GlanceView cockpit={cockpit} onExpand={onToggleMode} />
      ) : (
        <WorkspaceView cockpit={cockpit} onCollapse={onToggleMode} />
      )}
    </div>
  );
}

/* ─────────── GLANCE MODE ─────────── */

function GlanceView({ cockpit, onExpand }: { cockpit: Cockpit; onExpand: () => void }) {
  const { lead, st, loopPending, pausedNote, aiCallInProgress, justSent } = cockpit;
  const [showSearch, setShowSearch] = useState(false);
  const [aiCallOpen, setAiCallOpen] = useState(false);
  const [showSync, setShowSync] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [st.messages]);

  const firstName = lead.name.split(" ")[0];

  return (
    <>
      <SlimHeader
        lead={lead}
        loopPending={loopPending}
        syncOpen={st.syncOpen}
        onOpenSync={() => setShowSync(true)}
        onSearch={() => setShowSearch(true)}
        onExpand={onExpand}
        onAiCall={() => setAiCallOpen(true)}
        onHumanCall={cockpit.handleCallMyself}
      />

      <SofiaReadLine text={lead.sofiaRead} />

      {st.syncOpen && (
        <OpenSyncNudge
          question={st.syncMessages.find((m) => m.sender === "sofia")?.text ?? "Sofia needs you"}
          onOpen={() => setShowSync(true)}
        />
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto bg-background">
        {st.appointment && (
          <div className="sticky top-0 z-10 border-b border-success/30 bg-success/10 px-3 py-2 backdrop-blur-sm">
            <AppointmentCard appt={st.appointment} onSetStatus={cockpit.setApptStatus} compact />
          </div>
        )}
        {aiCallInProgress && (
          <div className="px-3 pt-3">
            <div className="ai-surface flex items-center gap-2 rounded-lg px-3 py-2">
              <span className="ai-dot h-2 w-2 rounded-full bg-ai" />
              <span className="text-xs font-medium text-ai">
                AI call in progress — Sofia is on with {firstName}…
              </span>
            </div>
          </div>
        )}
        <div className="space-y-3 px-4 py-4">
          {st.messages.map((m) =>
            m.sep ? (
              <div
                key={m.id}
                className="my-2 text-center text-2xs uppercase tracking-wider text-muted-foreground"
              >
                {m.text}
              </div>
            ) : m.sender === "system" ? (
              <SystemEvent key={m.id} text={m.text} time={m.time} />
            ) : (
              <Bubble key={m.id} msg={m} leadName={firstName} />
            ),
          )}
          {pausedNote && (
            <div className="v2-bubble-in mx-auto max-w-[85%] rounded-md border border-border bg-card px-3 py-2 text-center text-2xs text-muted-foreground">
              You're now handling this lead — Sofia paused.
            </div>
          )}
        </div>
      </div>

      <TakeoverStrip
        ownership={st.ownership}
        onTakeOver={cockpit.takeOver}
        onHandBack={cockpit.handBack}
      />

      <LeadComposer
        firstName={firstName}
        draft={st.draft}
        justSent={justSent}
        taRef={taRef}
        onChange={cockpit.setDraft}
        onSend={cockpit.handleSend}
        onGenerate={cockpit.generateDraft}
        onImprove={cockpit.improveDraft}
        onBook={cockpit.handleBook}
        onLogOutcome={cockpit.handleLogOutcome}
      />


      {showSearch && (
        <LeadSearchOverlay
          currentId={cockpit.currentLeadId}
          onPick={(id) => {
            cockpit.switchLead(id);
            setShowSearch(false);
          }}
          onClose={() => setShowSearch(false)}
        />
      )}

      {aiCallOpen && (
        <AiCallComposer
          leadName={firstName}
          onCancel={() => setAiCallOpen(false)}
          onStart={(plan) => {
            setAiCallOpen(false);
            cockpit.handleStartAiCall(plan);
          }}
        />
      )}

      {showSync && (
        <SyncChatDrawer
          firstName={firstName}
          messages={st.syncMessages}
          hasOpen={st.syncOpen}
          onAnswer={cockpit.answerOpenSync}
          onSend={cockpit.sendSyncMessage}
          onClose={() => setShowSync(false)}
        />
      )}
    </>
  );
}

function SlimHeader({
  lead,
  loopPending,
  syncOpen,
  onOpenSync,
  onSearch,
  onExpand,
  onAiCall,
  onHumanCall,
}: {
  lead: Lead;
  loopPending: number;
  syncOpen: boolean;
  onOpenSync: () => void;
  onSearch: () => void;
  onExpand: () => void;
  onAiCall: () => void;
  onHumanCall: () => void;
}) {
  return (
    <div className="shrink-0 border-b border-border bg-card px-3 pt-2 pb-1.5">
      {/* Row 1 — identity */}
      <div className="flex items-center gap-2">
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-ai text-2xs font-bold text-ai-foreground">
          D
        </span>
        <button
          onClick={onSearch}
          title={`${lead.name} · ${lead.phone} — switch lead`}
          className="group flex min-w-0 flex-1 items-center gap-1.5 rounded-md px-1 py-0.5 text-left transition-colors hover:bg-secondary"
        >
          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusDot[lead.status]}`} />
          <span className="truncate text-sm font-semibold text-foreground">{lead.name}</span>
        </button>
        <IconBtn title="Find another lead" onClick={onSearch}>
          <Search className="h-3.5 w-3.5" />
        </IconBtn>
        <IconBtn title="Open workspace" onClick={onExpand} accent={loopPending > 0}>
          <Maximize2 className="h-3.5 w-3.5" />
          {loopPending > 0 && (
            <span className="ai-dot absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-ai ring-2 ring-card" />
          )}
        </IconBtn>
      </div>

      {/* Row 2 — lead actions toolbar */}
      <div className="mt-1.5">
        <LeadActionToolbar
          syncOpen={syncOpen}
          onAiCall={onAiCall}
          onOpenSync={onOpenSync}
          onHumanCall={onHumanCall}
        />
      </div>
    </div>
  );
}

function LeadActionToolbar({
  syncOpen,
  onAiCall,
  onOpenSync,
  onHumanCall,
}: {
  syncOpen: boolean;
  onAiCall: () => void;
  onOpenSync: () => void;
  onHumanCall: () => void;
}) {
  const btnBase =
    "flex-1 inline-flex h-9 items-center justify-center gap-1.5 rounded-md text-xs font-semibold transition-colors";
  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={onAiCall}
        title="AI call — Sofia dials on your behalf"
        className={`${btnBase} relative bg-ai-soft text-ai hover:brightness-95`}
      >
        <span className="relative inline-flex">
          <Phone className="h-3.5 w-3.5" />
          <Sparkles className="absolute -right-1.5 -top-1 h-2 w-2" />
        </span>
        AI Call
      </button>
      <button
        onClick={onOpenSync}
        title="Sync with Sofia — private chat"
        className={`${btnBase} relative bg-ai-soft text-ai hover:brightness-95`}
      >
        <MessageSquare className="h-3.5 w-3.5" />
        Sync
        {syncOpen && <span className="ai-dot ml-0.5 h-1.5 w-1.5 rounded-full bg-ai" />}
      </button>
      <button
        onClick={onHumanCall}
        title="Call yourself (human dial)"
        className={`${btnBase} bg-secondary text-foreground hover:bg-secondary/80`}
      >
        <PhoneCall className="h-3.5 w-3.5" />
        Call
      </button>
    </div>
  );
}


function TakeoverStrip({
  ownership,
  onTakeOver,
  onHandBack,
}: {
  ownership: Ownership;
  onTakeOver: () => void;
  onHandBack: () => void;
}) {
  if (ownership === "sofia") {
    return (
      <div className="ai-surface flex shrink-0 items-center gap-2 border-t border-ai/20 px-3 py-1.5">
        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ai text-[10px] font-bold text-ai-foreground">
          S
        </span>
        <span className="min-w-0 flex-1 truncate text-2xs font-medium text-ai">
          Sofia is handling this lead
        </span>
        <button
          onClick={onTakeOver}
          className="rounded-md border border-ai/30 bg-background/70 px-2 py-1 text-2xs font-semibold text-ai transition-colors hover:bg-background"
        >
          Human take over
        </button>
      </div>
    );
  }
  return (
    <div className="flex shrink-0 items-center gap-2 border-t border-warning/30 bg-warning/10 px-3 py-1.5">
      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-foreground text-background">
        <UserRound className="h-3 w-3" />
      </span>
      <span className="min-w-0 flex-1 truncate text-2xs font-medium text-foreground">
        You've taken over · Sofia paused
      </span>
      <button
        onClick={onHandBack}
        className="rounded-md border border-border bg-card px-2 py-1 text-2xs font-semibold text-foreground transition-colors hover:bg-secondary"
      >
        Hand back to Sofia
      </button>
    </div>
  );
}

function IconBtn({
  title,
  onClick,
  children,
  accent = false,
  disabled = false,
}: {
  title: string;
  onClick: () => void;
  children: React.ReactNode;
  accent?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      disabled={disabled}
      className={`relative grid h-7 w-7 place-items-center rounded-md transition-colors disabled:opacity-40 ${
        accent
          ? "text-ai hover:bg-ai-soft"
          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function SofiaReadLine({ text }: { text: string }) {
  return (
    <div className="shrink-0 flex items-center gap-1.5 px-4 py-1.5 text-2xs text-muted-foreground">
      <Sparkles className="h-3 w-3 shrink-0 text-ai" />
      <span className="truncate">{text}</span>
    </div>
  );
}

function OpenSyncNudge({ question, onOpen }: { question: string; onOpen: () => void }) {
  return (
    <div className="shrink-0 px-3 pt-2">
      <button
        onClick={onOpen}
        className="ai-surface block w-full rounded-lg p-2.5 text-left transition-opacity hover:opacity-90"
      >
        <div className="mb-1 flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-wider text-ai">
          <Sparkles className="h-3 w-3" /> Sofia needs you
          <span className="ml-auto text-[10px] font-medium normal-case tracking-normal text-ai/80">
            Open sync →
          </span>
        </div>
        <p className="line-clamp-2 text-xs leading-relaxed text-foreground">{question}</p>
      </button>
    </div>
  );
}

/* ─────────── Shared LeadComposer (Glance + Workspace) ─────────── */

type SchedulePreset = { label: string; when: string };
const SCHEDULE_PRESETS: SchedulePreset[] = [
  { label: "In 1 hour", when: "in 1 hour" },
  { label: "Tomorrow 9 AM", when: "tomorrow 9:00 AM" },
  { label: "Tomorrow 2 PM", when: "tomorrow 2:00 PM" },
];

function LeadComposer({
  firstName,
  draft,
  justSent,
  taRef,
  onChange,
  onSend,
  onGenerate,
  onImprove,
  onBook,
  onLogOutcome,
  compact = false,
}: {
  firstName: string;
  draft: string;
  justSent: boolean;
  taRef: React.RefObject<HTMLTextAreaElement | null>;
  onChange: (v: string) => void;
  onSend: (opts?: { attachment?: string; scheduledFor?: string }) => void;
  onGenerate: () => void;
  onImprove: () => void;
  onBook: () => void;
  onLogOutcome: (o: string) => void;
  compact?: boolean;
}) {
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [attachment, setAttachment] = useState<string | null>(null);
  const [scheduledFor, setScheduledFor] = useState<string | null>(null);
  const outcomes = ["Reached", "Left voicemail", "Booked", "Not interested"];


  const hasText = draft.trim().length > 0;
  const canSend = hasText || !!attachment;

  const doSend = () => {
    if (!canSend) return;
    onSend({
      attachment: attachment ?? undefined,
      scheduledFor: scheduledFor ?? undefined,
    });
    setAttachment(null);
    setScheduledFor(null);
  };

  return (
    <div
      className={`relative shrink-0 border-t border-border bg-card px-3 pt-2 pb-3 ${justSent ? "pulse-success" : ""}`}
    >
      {/* File / schedule chips (above textarea) */}
      {(attachment || scheduledFor) && (
        <div
          className={`mb-1.5 flex flex-wrap gap-1.5 ${compact ? "" : "mx-auto max-w-2xl"}`}
        >
          {attachment && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-2 py-1 text-2xs font-medium text-foreground">
              <Paperclip className="h-3 w-3" />
              {attachment}
              <button
                onClick={() => setAttachment(null)}
                className="ml-0.5 rounded-full text-muted-foreground hover:text-foreground"
                title="Remove attachment"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {scheduledFor && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ai/30 bg-ai-soft px-2 py-1 text-2xs font-medium text-ai">
              <Clock className="h-3 w-3" />
              Sending {scheduledFor}
              <button
                onClick={() => setScheduledFor(null)}
                className="ml-0.5 rounded-full hover:opacity-70"
                title="Cancel schedule"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
        </div>
      )}

      {/* Full-width textarea */}
      <div className={compact ? "" : "mx-auto max-w-2xl"}>
        <textarea
          ref={taRef}
          value={draft}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              doSend();
            }
          }}
          rows={3}
          placeholder={`Message ${firstName}…`}
          className="ccb-input w-full resize-none text-sm leading-snug"
          style={{ minHeight: 84 }}
        />
      </div>

      {/* Toolbar row beneath textarea: LEFT = sparkle + attach + schedule · RIGHT = Send */}
      <div className={`mt-1.5 flex items-center justify-between gap-2 ${compact ? "" : "mx-auto max-w-2xl"}`}>
        <div className="flex items-center gap-1">
          <button
            onClick={hasText ? onImprove : onGenerate}
            title={hasText ? "Improve with AI" : "Generate draft with Sofia"}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-ai/30 bg-ai-soft/60 text-ai transition-colors hover:bg-ai-soft"
          >
            {hasText ? <Wand2 className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
          </button>
          <button
            onClick={() => {
              const names = ["silverado-photo.jpg", "financing-terms.pdf", "trade-in-quote.png"];
              setAttachment(names[Math.floor(Math.random() * names.length)]);
            }}
            title="Attach file"
            className="grid h-9 w-9 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <Paperclip className="h-3.5 w-3.5" />
          </button>
          <div className="relative">
            <button
              onClick={() => setScheduleOpen((v) => !v)}
              title="Schedule message"
              className={`grid h-9 w-9 place-items-center rounded-md transition-colors ${scheduledFor ? "text-ai" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}
            >
              <Clock className="h-3.5 w-3.5" />
            </button>
            {scheduleOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setScheduleOpen(false)} />
                <div className="absolute bottom-full left-0 z-20 mb-1 w-40 overflow-hidden rounded-lg border border-border bg-card shadow-md">
                  <div className="px-3 pt-1.5 pb-0.5 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Send later
                  </div>
                  {SCHEDULE_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      onClick={() => {
                        setScheduledFor(p.when);
                        setScheduleOpen(false);
                      }}
                      className="block w-full px-3 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-secondary"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <button
            onClick={onBook}
            title="Book an appointment"
            className="grid h-9 w-9 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <CalendarPlus className="h-3.5 w-3.5" />
          </button>
          <div className="relative">
            <button
              onClick={() => setLogOpen((v) => !v)}
              title="Log outcome"
              className="grid h-9 w-9 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <ClipboardCheck className="h-3.5 w-3.5" />
            </button>
            {logOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setLogOpen(false)} />
                <div className="absolute bottom-full left-0 z-20 mb-1 w-44 overflow-hidden rounded-lg border border-border bg-card shadow-md">
                  <div className="px-3 pt-1.5 pb-0.5 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Log outcome
                  </div>
                  {outcomes.map((o) => (
                    <button
                      key={o}
                      onClick={() => {
                        onLogOutcome(o);
                        setLogOpen(false);
                      }}
                      className="block w-full px-3 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-secondary"
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
        <button
          onClick={doSend}
          disabled={!canSend}
          title={scheduledFor ? `Schedule (${scheduledFor})` : "Send (Enter)"}
          className={`grid h-9 shrink-0 place-items-center rounded-md text-ai-foreground transition-opacity hover:opacity-90 disabled:opacity-40 ${scheduledFor ? "w-auto px-3 bg-ai" : "w-9 bg-ai"}`}
        >
          {scheduledFor ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold">
              <Clock className="h-3.5 w-3.5" />
              Schedule
            </span>
          ) : (
            <Send className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
}


/* ─────────── Sync Chat Drawer (Sofia ↔ rep) ─────────── */

function SyncChatDrawer({
  firstName,
  messages,
  hasOpen,
  onAnswer,
  onSend,
  onClose,
}: {
  firstName: string;
  messages: SyncMsg[];
  hasOpen: boolean;
  onAnswer: (t: string) => void;
  onSend: (t: string) => void;
  onClose: () => void;
}) {
  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, hasOpen]);

  const send = () => {
    const t = text.trim();
    if (!t) return;
    if (hasOpen) onAnswer(t);
    else onSend(t);
    setText("");
  };

  return (
    <Drawer onClose={onClose} maxHeightPct={70}>
      <div className="shrink-0 border-b border-border bg-card px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-ai text-ai-foreground">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <div>
              <div className="text-sm font-semibold text-foreground">Sync with Sofia</div>
              <div className="text-2xs text-muted-foreground">
                Private channel — brief her or answer her questions about {firstName}.
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            title="Close"
            className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-background px-4 py-4">
        {messages.length === 0 && !hasOpen && (
          <div className="mx-auto mt-8 flex max-w-xs flex-col items-center gap-2 text-center">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-ai-soft text-ai">
              <Check className="h-4 w-4" />
            </span>
            <div className="text-xs font-semibold text-foreground">
              Sofia's got this — nothing needs you right now.
            </div>
            <div className="text-2xs text-muted-foreground">
              Type below to brief her on anything you learned offline.
            </div>
          </div>
        )}
        {messages.map((m) => (
          <SyncBubble key={m.id} msg={m} />
        ))}
      </div>
      <div className="shrink-0 border-t border-border bg-card px-3 py-2.5">
        <div className="flex items-end gap-2">
          <textarea
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            rows={2}
            placeholder={hasOpen ? "Answer Sofia…" : `Brief Sofia about ${firstName}…`}
            className="ccb-input flex-1 resize-none text-sm leading-snug"
            style={{ minHeight: 60 }}
          />
          <button
            onClick={send}
            disabled={!text.trim()}
            title="Send"
            className="grid h-9 w-9 place-items-center rounded-md bg-ai text-ai-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </Drawer>
  );
}

/* ─────────── WORKSPACE MODE ─────────── */

function WorkspaceView({ cockpit, onCollapse }: { cockpit: Cockpit; onCollapse: () => void }) {
  const { lead, st, leadStates, loopPending } = cockpit;
  const [tab, setTab] = useState<Tab>("conversation");
  const [aiCallOpen, setAiCallOpen] = useState(false);
  const [showLoop, setShowLoop] = useState(false);
  const [showSync, setShowSync] = useState(false);
  const [q, setQ] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (tab === "conversation") {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [st.messages, tab]);

  const firstName = lead.name.split(" ")[0];

  const filtered = LEADS.filter((l) => {
    const s = q.toLowerCase();
    return !s || l.name.toLowerCase().includes(s) || l.vehicle.toLowerCase().includes(s);
  });

  return (
    <div className="relative flex h-full min-h-0 w-full">
      {/* Left pane: leads list */}
      <aside className="flex w-[280px] shrink-0 flex-col border-r border-border bg-card">
        <div className="shrink-0 border-b border-border px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-ai text-2xs font-bold text-ai-foreground">
              D
            </span>
            <span className="text-2xs font-semibold text-foreground">Drivee</span>
            <div className="ml-auto">
              <IconBtn title="Collapse to glance" onClick={onCollapse}>
                <Minimize2 className="h-3.5 w-3.5" />
              </IconBtn>
            </div>
          </div>
          <div className="mt-2 flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1">
            <Search className="h-3 w-3 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search leads…"
              className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
        </div>
        <ul className="flex-1 overflow-y-auto">
          {filtered.map((l) => {
            const active = l.id === cockpit.currentLeadId;
            const lst = leadStates[l.id];
            const hasSync = lst?.syncOpen;
            return (
              <li key={l.id}>
                <button
                  onClick={() => cockpit.switchLead(l.id)}
                  className={`flex w-full items-start gap-2 px-3 py-2.5 text-left transition-colors ${
                    active ? "bg-ai-soft/50" : "hover:bg-secondary/60"
                  }`}
                >
                  <span
                    className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${statusDot[l.status]}`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-xs font-semibold text-foreground">
                        {l.name}
                      </span>
                      {hasSync && <span className="ai-dot h-1.5 w-1.5 rounded-full bg-ai" />}
                    </div>
                    <div className="mt-0.5 truncate text-2xs text-muted-foreground">
                      {l.lastActivity}
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="shrink-0 border-t border-border px-2 py-1.5">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowLoop(true)}
              title="Loop — office channel"
              className="relative grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-ai-soft hover:text-ai"
            >
              <Radio className="h-3.5 w-3.5" />
              {loopPending > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-3.5 min-w-[14px] place-items-center rounded-full bg-ai px-0.5 text-[8px] font-bold text-ai-foreground">
                  {loopPending}
                </span>
              )}
            </button>
            <IconBtn title="Settings — coming soon" onClick={() => {}} disabled>
              <Settings className="h-3.5 w-3.5" />
            </IconBtn>
          </div>
        </div>
      </aside>

      {/* Right pane: cockpit */}
      <section className="relative flex min-w-0 flex-1 flex-col">
        <WorkspaceHeader
          lead={lead}
          syncOpen={st.syncOpen}
          onOpenSync={() => setShowSync(true)}
          onAiCall={() => setAiCallOpen(true)}
          onHumanCall={cockpit.handleCallMyself}
        />
        <WorkspaceTabs tab={tab} onChange={setTab} syncOpen={st.syncOpen} />

        {tab === "conversation" ? (
          <>
            <div ref={scrollRef} className="flex-1 overflow-y-auto bg-background">
              {st.appointment && (
                <div className="sticky top-0 z-10 border-b border-success/30 bg-success/10 px-4 py-3 backdrop-blur-sm">
                  <div className="mx-auto max-w-2xl">
                    <AppointmentCard appt={st.appointment} onSetStatus={cockpit.setApptStatus} />
                  </div>
                </div>
              )}
              <div className="mx-auto max-w-2xl space-y-3 px-4 py-4">
                {st.messages.map((m) =>
                  m.sep ? (
                    <div
                      key={m.id}
                      className="my-2 text-center text-2xs uppercase tracking-wider text-muted-foreground"
                    >
                      {m.text}
                    </div>
                  ) : m.sender === "system" ? (
                    <SystemEvent key={m.id} text={m.text} time={m.time} />
                  ) : (
                    <Bubble key={m.id} msg={m} leadName={firstName} />
                  ),
                )}
              </div>
            </div>
            <TakeoverStrip
              ownership={st.ownership}
              onTakeOver={cockpit.takeOver}
              onHandBack={cockpit.handBack}
            />
            <LeadComposer
              firstName={firstName}
              draft={st.draft}
              justSent={cockpit.justSent}
              taRef={taRef}
              onChange={cockpit.setDraft}
              onSend={cockpit.handleSend}
              onGenerate={cockpit.generateDraft}
              onImprove={cockpit.improveDraft}
              onBook={cockpit.handleBook}
              onLogOutcome={cockpit.handleLogOutcome}
            />
          </>
        ) : tab === "sync" ? (
          <div className="flex flex-1 items-center justify-center bg-background p-6">
            <div className="max-w-xs text-center">
              <span className="mx-auto grid h-9 w-9 place-items-center rounded-full bg-ai-soft text-ai">
                <Sparkles className="h-4 w-4" />
              </span>
              <div className="mt-2 text-sm font-semibold text-foreground">Sync with Sofia</div>
              <p className="mt-1 text-2xs text-muted-foreground">
                All Sofia↔you conversation about {firstName} lives in one chat window.
              </p>
              <button
                onClick={() => setShowSync(true)}
                className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-ai px-3 py-1.5 text-xs font-semibold text-ai-foreground hover:opacity-90"
              >
                <Sparkles className="h-3.5 w-3.5" /> Open Sync chat
              </button>
            </div>
          </div>
        ) : (
          <SnapshotTab lead={lead} appt={st.appointment} onSetApptStatus={cockpit.setApptStatus} />
        )}

        {showLoop && (
          <WorkspaceLoopPanel
            entries={cockpit.loopEntries}
            draft={cockpit.loopDraft}
            onDraftChange={cockpit.setLoopDraft}
            onSend={cockpit.sendLoop}
            onAction={cockpit.runLoopAction}
            thinkingId={cockpit.loopThinkingId}
            onClose={() => setShowLoop(false)}
          />
        )}

        {aiCallOpen && (
          <AiCallComposer
            leadName={firstName}
            onCancel={() => setAiCallOpen(false)}
            onStart={(plan) => {
              setAiCallOpen(false);
              cockpit.handleStartAiCall(plan);
            }}
          />
        )}

        {showSync && (
          <SyncChatDrawer
            firstName={firstName}
            messages={st.syncMessages}
            hasOpen={st.syncOpen}
            onAnswer={cockpit.answerOpenSync}
            onSend={cockpit.sendSyncMessage}
            onClose={() => setShowSync(false)}
          />
        )}
      </section>
    </div>
  );
}

function WorkspaceHeader({
  lead,
  syncOpen,
  onOpenSync,
  onAiCall,
  onHumanCall,
}: {
  lead: Lead;
  syncOpen: boolean;
  onOpenSync: () => void;
  onAiCall: () => void;
  onHumanCall: () => void;
}) {
  return (
    <div className="shrink-0 border-b border-border bg-card px-4 pt-3 pb-2">
      {/* Row 1 — identity */}
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-base font-semibold text-foreground">{lead.name}</span>
            <span
              className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-2xs font-semibold uppercase tracking-wide ${statusTone[lead.status]}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${statusDot[lead.status]}`} />
              {lead.status}
            </span>
          </div>
          <div className="mt-0.5 text-2xs text-muted-foreground">{lead.phone}</div>
        </div>
      </div>
      {lead.stalled && (
        <div className="mt-2 flex items-start gap-1.5 text-2xs text-amber-700 dark:text-warning">
          <AlertTriangle className="mt-px h-3 w-3 shrink-0" />
          <span>{lead.stalled}</span>
        </div>
      )}
      {/* Row 2 — lead actions toolbar */}
      <div className="mt-2">
        <LeadActionToolbar
          syncOpen={syncOpen}
          onAiCall={onAiCall}
          onOpenSync={onOpenSync}
          onHumanCall={onHumanCall}
        />
      </div>
    </div>
  );
}



function WorkspaceTabs({
  tab,
  onChange,
  syncOpen,
}: {
  tab: Tab;
  onChange: (t: Tab) => void;
  syncOpen: boolean;
}) {
  const items: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "conversation", label: "Conversation", icon: <MessageSquare className="h-3 w-3" /> },
    { id: "sync", label: "Sync", icon: <Sparkles className="h-3 w-3" /> },
    { id: "snapshot", label: "Snapshot", icon: <ClipboardIcon /> },
  ];
  return (
    <div className="shrink-0 border-b border-border bg-card px-4">
      <div className="flex gap-1">
        {items.map((i) => (
          <button
            key={i.id}
            onClick={() => onChange(i.id)}
            className={`relative inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-medium transition-colors ${
              tab === i.id
                ? "border-ai text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {i.icon}
            {i.label}
            {i.id === "sync" && syncOpen && (
              <span className="ai-dot h-1.5 w-1.5 rounded-full bg-ai" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

function ClipboardIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3 w-3"
    >
      <rect x="8" y="2" width="8" height="4" rx="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    </svg>
  );
}

/* ─────────── Workspace inner Loop panel ─────────── */

function WorkspaceLoopPanel({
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
  onSend: (t?: string) => void;
  onAction: (id: string, a: LoopAction) => void;
  thinkingId: string | null;
  onClose: () => void;
}) {
  const feedRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight, behavior: "smooth" });
  }, [entries, thinkingId]);
  return (
    <>
      <button
        aria-label="Close Loop"
        onClick={onClose}
        className="absolute inset-0 z-30 bg-foreground/25"
        style={{ animation: "fadeIn 0.15s ease-out" }}
      />
      <div
        className="absolute inset-y-0 right-0 z-40 flex w-[360px] flex-col border-l border-border bg-background"
        style={{
          boxShadow: "var(--shadow-elevated)",
          animation: "slideInRight 0.22s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <div className="shrink-0 border-b border-border bg-card px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-ai text-ai-foreground">
                <Radio className="h-3.5 w-3.5" />
              </span>
              <div>
                <div className="text-sm font-semibold text-foreground">Loop</div>
                <div className="text-2xs text-muted-foreground">
                  Office channel — Sofia routes updates.
                </div>
              </div>
            </div>
            <IconBtn title="Close" onClick={onClose}>
              <X className="h-4 w-4" />
            </IconBtn>
          </div>
        </div>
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
        <div className="shrink-0 border-t border-border bg-card px-3 py-2.5">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {LOOP_EXAMPLES.map((ex) => (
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
              title="Send"
              className="grid h-8 w-8 place-items-center rounded-md bg-ai text-ai-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
      {/* Silence unused import warning for LoopOverlay */}
      <div className="hidden">{typeof LoopOverlay}</div>
    </>
  );
}

/* ─────────── Shared: bubbles, system events, appointment ─────────── */

function SystemEvent({ text, time }: { text: string; time?: string }) {
  return (
    <div className="v2-bubble-in flex items-center gap-2 py-1">
      <div className="h-px flex-1 bg-border" />
      <div className="text-2xs text-muted-foreground">
        {text}
        {time ? ` · ${time}` : ""}
      </div>
      <div className="h-px flex-1 bg-border" />
    </div>
  );
}

function Bubble({ msg, leadName }: { msg: Msg; leadName: string }) {
  if (msg.sender === "lead") {
    return (
      <div className="v2-bubble-in flex justify-start">
        <div className="max-w-[82%]">
          <div className="rounded-2xl rounded-bl-sm bg-secondary px-3.5 py-2 text-sm text-foreground">
            {msg.text}
          </div>
          <div className="mt-1 pl-1 text-2xs text-muted-foreground">{leadName}</div>
        </div>
      </div>
    );
  }
  if (msg.sender === "sofia") {
    return (
      <div className="v2-bubble-in flex justify-end">
        <div className="max-w-[82%]">
          <div className="rounded-2xl rounded-br-sm bg-ai px-3.5 py-2 text-sm text-ai-foreground">
            {msg.text}
          </div>
          <div className="mt-1 flex items-center justify-end gap-1 pr-1 text-2xs text-ai">
            <Sparkles className="h-2.5 w-2.5" /> Sofia · delivered
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="v2-bubble-in flex justify-end">
      <div className="max-w-[82%]">
        <div className="rounded-2xl rounded-br-sm bg-foreground px-3.5 py-2 text-sm text-background">
          {msg.text}
        </div>
        <div className="mt-1 pr-1 text-right text-2xs text-muted-foreground">You · delivered</div>
      </div>
    </div>
  );
}

function AppointmentCard({
  appt,
  onSetStatus,
  compact = false,
}: {
  appt: Appointment;
  onSetStatus: (s: ApptStatus) => void;
  compact?: boolean;
}) {
  const statusMeta: Record<ApptStatus, { label: string; cls: string }> = {
    "needs-confirmation": { label: "Needs confirmation", cls: "bg-warning/15 text-warning" },
    confirmed: { label: "Confirmed", cls: "bg-success/15 text-success" },
    shown: { label: "Shown", cls: "bg-success/15 text-success" },
    "no-show": { label: "No-show", cls: "bg-destructive/15 text-destructive" },
  };
  const meta = statusMeta[appt.status];
  return (
    <div className="rounded-xl border border-border bg-card p-3 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <CalendarPlus className="h-3.5 w-3.5 text-ai" />
            {appt.label} · {appt.when}
          </div>
          <div className="mt-0.5 truncate text-2xs text-muted-foreground">{appt.vehicle}</div>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${meta.cls}`}
          >
            {meta.label}
          </span>
          {compact ? (
            <div className="flex items-center gap-0.5">
              <ApptIconBtn
                active={appt.status === "confirmed"}
                title="Confirm"
                onClick={() => onSetStatus("confirmed")}
              >
                <Check className="h-3 w-3" />
              </ApptIconBtn>
              <ApptIconBtn
                active={appt.status === "shown"}
                title="Shown"
                onClick={() => onSetStatus("shown")}
              >
                <CarIcon />
              </ApptIconBtn>
              <ApptIconBtn
                active={appt.status === "no-show"}
                title="No-show"
                onClick={() => onSetStatus("no-show")}
                destructive
              >
                <AlertTriangle className="h-3 w-3" />
              </ApptIconBtn>
            </div>
          ) : null}
        </div>
      </div>
      {!compact && (
        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
          <ApptBtn
            active={appt.status === "confirmed"}
            tone="success"
            label="Confirm"
            onClick={() => onSetStatus("confirmed")}
          />
          <ApptBtn
            active={appt.status === "shown"}
            tone="success"
            label="Shown"
            onClick={() => onSetStatus("shown")}
          />
          <ApptBtn
            active={appt.status === "no-show"}
            tone="destructive"
            label="No-show"
            onClick={() => onSetStatus("no-show")}
          />
        </div>
      )}
    </div>
  );
}

function ApptIconBtn({
  active,
  title,
  onClick,
  destructive = false,
  children,
}: {
  active: boolean;
  title: string;
  onClick: () => void;
  destructive?: boolean;
  children: React.ReactNode;
}) {
  const cls = active
    ? destructive
      ? "bg-destructive/15 text-destructive"
      : "bg-success/15 text-success"
    : "text-muted-foreground hover:bg-secondary hover:text-foreground";
  return (
    <button
      onClick={onClick}
      title={title}
      className={`grid h-6 w-6 place-items-center rounded ${cls}`}
    >
      {children}
    </button>
  );
}

function CarIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3 w-3"
    >
      <path d="M5 17h14M6 13l1.5-5A2 2 0 0 1 9.4 6.5h5.2A2 2 0 0 1 16.5 8L18 13" />
      <circle cx="7.5" cy="17" r="1.5" />
      <circle cx="16.5" cy="17" r="1.5" />
    </svg>
  );
}

function ApptBtn({
  active,
  tone,
  label,
  onClick,
}: {
  active: boolean;
  tone: "success" | "destructive";
  label: string;
  onClick: () => void;
}) {
  const toneCls =
    tone === "success"
      ? active
        ? "border-success bg-success/15 text-success"
        : "border-border bg-background text-foreground hover:border-success/40 hover:bg-success/10 hover:text-success"
      : active
        ? "border-destructive bg-destructive/15 text-destructive"
        : "border-border bg-background text-foreground hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive";
  return (
    <button
      onClick={onClick}
      className={`rounded-md border px-1.5 py-1.5 text-2xs font-semibold transition-colors ${toneCls}`}
    >
      {label}
    </button>
  );
}

function SyncBubble({ msg }: { msg: SyncMsg }) {
  if (msg.sender === "sofia") {
    return (
      <div className="v2-bubble-in flex justify-start">
        <div className="max-w-[85%]">
          <div className="flex items-center gap-1.5 pb-1 pl-1 text-2xs font-semibold text-ai">
            <Sparkles className="h-2.5 w-2.5" />
            Sofia
            {msg.time && <span className="font-normal text-muted-foreground">· {msg.time}</span>}
          </div>
          <div className="ai-surface rounded-2xl rounded-tl-sm px-3.5 py-2 text-sm text-foreground">
            {msg.text}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="v2-bubble-in flex justify-end">
      <div className="max-w-[85%]">
        <div className="rounded-2xl rounded-br-sm bg-foreground px-3.5 py-2 text-sm text-background">
          {msg.text}
        </div>
        <div className="mt-1 pr-1 text-right text-2xs text-muted-foreground">
          You{msg.time ? ` · ${msg.time}` : ""}
        </div>
      </div>
    </div>
  );
}

/* ─────────── Snapshot Tab (workspace) ─────────── */

function SnapshotTab({
  lead,
  appt,
  onSetApptStatus,
}: {
  lead: Lead;
  appt: Appointment | null;
  onSetApptStatus: (s: ApptStatus) => void;
}) {
  const facts: [string, string][] = [
    ["Status", lead.status],
    ["Source", "Facebook Marketplace"],
    ["In market for", lead.vehicle.split(" ").slice(2).join(" ") || "—"],
    ["Down payment", "$3,000"],
    ["Last touch", "3 days ago"],
    ["Sentiment", lead.status === "Hot" ? "Hot" : "Warm"],
  ];
  return (
    <div className="flex-1 overflow-y-auto bg-background px-4 py-4">
      <div className="mx-auto max-w-2xl space-y-3">
        {appt && <AppointmentCard appt={appt} onSetStatus={onSetApptStatus} compact />}
        <div className="ai-surface rounded-xl p-3.5">
          <div className="mb-1.5 flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-wider text-ai">
            <Sparkles className="h-3 w-3" /> Sofia's read
          </div>
          <p className="text-xs leading-relaxed text-foreground">
            {lead.sofiaRead}{" "}
            <span className="font-medium text-ai">
              Best move: re-engage with a concrete next step.
            </span>
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3.5">
          <div className="mb-2 text-2xs font-semibold uppercase tracking-wider text-muted-foreground">
            Lead facts
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
            {facts.map(([k, v]) => (
              <div key={k} className="min-w-0">
                <div className="text-2xs text-muted-foreground">{k}</div>
                <div className="truncate font-medium text-foreground">{v}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-3.5">
          <div className="mb-1 text-2xs font-semibold uppercase tracking-wider text-muted-foreground">
            Vehicle of interest
          </div>
          <div className="text-sm font-semibold text-foreground">{lead.vehicle}</div>
          <div className="mt-0.5 text-2xs text-muted-foreground">est. $420/mo @ $3k down</div>
        </div>
      </div>
    </div>
  );
}

/* ─────────── Lead search overlay (Glance) ─────────── */

function LeadSearchOverlay({
  currentId,
  onPick,
  onClose,
}: {
  currentId: string;
  onPick: (id: string) => void;
  onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);
  const filtered = LEADS.filter((l) => {
    const s = q.toLowerCase();
    return (
      !s ||
      l.name.toLowerCase().includes(s) ||
      l.vehicle.toLowerCase().includes(s) ||
      l.lastActivity.toLowerCase().includes(s)
    );
  });
  return (
    <Drawer onClose={onClose} maxHeightPct={80}>
      <div className="shrink-0 border-b border-border bg-card px-3 py-3">
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search leads by name or vehicle…"
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <button
            onClick={onClose}
            title="Close"
            className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto bg-background">
        {filtered.length === 0 ? (
          <div className="px-4 py-10 text-center text-xs text-muted-foreground">
            No leads match "{q}"
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((l) => (
              <li key={l.id}>
                <button
                  onClick={() => onPick(l.id)}
                  className={`flex w-full items-start gap-2 px-3 py-2.5 text-left transition-colors hover:bg-secondary ${l.id === currentId ? "bg-secondary/60" : ""}`}
                >
                  <span
                    className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${statusDot[l.status]}`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold text-foreground">
                        {l.name}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-2xs text-muted-foreground">
                      {l.lastActivity}
                    </div>
                    <div className="mt-0.5 truncate font-mono text-2xs text-muted-foreground">
                      {l.phone}
                    </div>
                  </div>
                  {l.id === currentId && <Check className="mt-1 h-3.5 w-3.5 text-ai" />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Drawer>
  );
}

/* ─────────── AI Call Composer ─────────── */

function AiCallComposer({
  leadName,
  onCancel,
  onStart,
}: {
  leadName: string;
  onCancel: () => void;
  onStart: (plan: string) => void;
}) {
  const [plan, setPlan] = useState("");
  const taRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    taRef.current?.focus();
  }, []);
  return (
    <Drawer onClose={onCancel} maxHeightPct={60}>
      <div className="shrink-0 border-b border-border bg-card px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-ai text-ai-foreground">
              <Bot className="h-3.5 w-3.5" />
            </span>
            <div>
              <div className="text-sm font-semibold text-foreground">AI call</div>
              <div className="text-2xs text-muted-foreground">
                Sofia will call {leadName} — tell her what to do.
              </div>
            </div>
          </div>
          <button
            onClick={onCancel}
            title="Close"
            className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        <label className="mb-1.5 block px-1 text-2xs font-semibold uppercase tracking-wider text-muted-foreground">
          Instructions for Sofia
        </label>
        <textarea
          ref={taRef}
          value={plan}
          onChange={(e) => setPlan(e.target.value)}
          rows={6}
          placeholder="Tell Sofia what this call is about…"
          className="ccb-input w-full resize-none text-sm leading-snug"
          style={{ minHeight: 140 }}
        />
      </div>
      <div className="shrink-0 border-t border-border bg-card px-3 py-2.5">
        <div className="flex items-center gap-2">
          <button
            onClick={onCancel}
            className="ccb-btn ccb-btn-slate flex-1 justify-center"
            type="button"
          >
            Cancel
          </button>
          <button
            onClick={() => onStart(plan)}
            disabled={!plan.trim()}
            className="ccb-btn ccb-btn-violet ccb-btn-violet-primary flex-1 justify-center disabled:opacity-50"
            type="button"
          >
            <PhoneCall className="h-3 w-3" />
            Start AI call
          </button>
        </div>
      </div>
    </Drawer>
  );
}

/* ─────────── No Match / Multi Match ─────────── */

function NoMatchView() {
  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 border-b border-border bg-card px-4 py-3.5">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-md bg-ai text-2xs font-bold text-ai-foreground">
            D
          </span>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-foreground">No Drivee history</div>
            <div className="text-2xs text-muted-foreground">on this number yet</div>
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="grid h-12 w-12 place-items-center rounded-full bg-ai-soft text-ai">
          <Phone className="h-5 w-5" />
        </div>
        <div className="mt-4 font-mono text-lg font-semibold text-foreground">(802) 555-0148</div>
        <p className="mt-2 max-w-[260px] text-xs text-muted-foreground">
          Sofia hasn't seen this number before. Start a conversation and she'll take it from there.
        </p>
        <button className="ccb-btn ccb-btn-violet ccb-btn-violet-primary mt-5">
          <Sparkles className="h-3 w-3" />
          Start a conversation
        </button>
      </div>
    </div>
  );
}

function MultiMatchView() {
  const leads = [
    {
      id: "a",
      name: "Marcus Reyes",
      activity: "Asked about 2019 Silverado · 3d ago",
      status: "Researching",
    },
    {
      id: "b",
      name: "Marcus R. (Spouse)",
      activity: "Test drove Civic · 2w ago",
      status: "Engaged",
    },
  ];
  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 border-b border-border bg-card px-4 py-3.5">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-md bg-ai text-2xs font-bold text-ai-foreground">
            D
          </span>
          <div>
            <div className="text-sm font-semibold text-foreground">2 leads on this number</div>
            <div className="text-2xs text-muted-foreground">
              (802) 555-0148 — pick one to continue
            </div>
          </div>
        </div>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {leads.map((l) => (
          <button
            key={l.id}
            className="w-full rounded-lg border border-border bg-card p-3 text-left transition-colors hover:border-ai/40 hover:bg-ai-soft/40"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="truncate text-sm font-semibold text-foreground">{l.name}</div>
              <span className="shrink-0 rounded-full bg-ai-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ai">
                {l.status}
              </span>
            </div>
            <div className="mt-1 truncate text-2xs text-muted-foreground">{l.activity}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
