import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUp,
  Sparkles,
  Flame,
  MessageSquare,
  CalendarCheck,
  AlertTriangle,
  PenLine,
  Siren,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/today5")({
  head: () => ({
    meta: [
      { title: "Today · Drivee" },
      { name: "description", content: "Chat-native today page with Sofia." },
    ],
  }),
  component: Today5Page,
});

// ---------- helpers ----------
function greet() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return "Good morning";
  if (h >= 12 && h < 17) return "Good afternoon";
  if (h >= 17 && h < 22) return "Good evening";
  return "Late night";
}

const PIXEL_CAR = "🚗";

// ---------- types ----------
type Lead = {
  id: string;
  name: string;
  score: number;
  tag: string;
  tagTone: "hot" | "warm" | "info" | "muted";
  vehicle: string;
  waiting: string;
  message?: string;
  channel?: string;
  draft?: string;
  whyNow?: string;
  primaryAction: string;
};

type CustomerWaitingItem = {
  id: string;
  name: string;
  status: "AT RISK" | "DUE SOON";
  promise: string;
  waited: string;
};

type OvernightEvent = {
  icon: React.ReactNode;
  title: string;
  detail: string;
};

type Block =
  | { type: "lead_expanded"; lead: Lead }
  | { type: "lead_list"; leads: Lead[] }
  | { type: "customer_waiting"; items: CustomerWaitingItem[] }
  | { type: "event_list"; events: OvernightEvent[] };

type SofiaResponse = {
  id: string;
  triggerLabel: string;
  openingText: string;
  blocks: Block[];
  followUps: string[];
  closingText?: string;
};

// ---------- mock data ----------
const marcus: Lead = {
  id: "marcus",
  name: "Marcus Johnson",
  score: 94,
  tag: "HOT",
  tagTone: "hot",
  vehicle: "2024 RAV4 Hybrid",
  waiting: "23 min",
  message: "What's the out-the-door price with the trade-in we discussed?",
  channel: "SMS",
  draft:
    "Hi Marcus — with your 2019 Silverado trade at $24,800, your out-the-door on the RAV4 Hybrid is $38,420 including TT&L. Want me to send the worksheet?",
  whyNow: "in active negotiation · trade appraised yesterday · pre-qualified",
  primaryAction: "Send reply",
};

const hotLeads: Lead[] = [
  marcus,
  {
    id: "alex",
    name: "Alex Romano",
    score: 89,
    tag: "UNCONFIRMED",
    tagTone: "warm",
    vehicle: "Tesla Model Y",
    waiting: "2pm test drive",
    primaryAction: "Confirm",
  },
  {
    id: "sarahc",
    name: "Sarah Chen",
    score: 94,
    tag: "NEW REPLY",
    tagTone: "hot",
    vehicle: "RAV4 Hybrid",
    waiting: "9 min",
    primaryAction: "Reply",
  },
  {
    id: "emily",
    name: "Emily Rodriguez",
    score: 88,
    tag: "APPT SET",
    tagTone: "info",
    vehicle: "Equinox",
    waiting: "3 hr ago",
    primaryAction: "Confirm",
  },
  {
    id: "jordan",
    name: "Jordan Blake",
    score: 86,
    tag: "APPT SET",
    tagTone: "info",
    vehicle: "RAV4 Hybrid",
    waiting: "31 min ago",
    primaryAction: "Confirm",
  },
];

const customersWaiting: CustomerWaitingItem[] = [
  { id: "sc", name: "Sarah Chen", status: "AT RISK", promise: "Carfax", waited: "4h 3m ago" },
  {
    id: "rk",
    name: "Robert Kinsley",
    status: "AT RISK",
    promise: "Manager callback",
    waited: "2h 47m ago",
  },
  {
    id: "me",
    name: "Monica Ellis",
    status: "DUE SOON",
    promise: "Trade-in worksheet",
    waited: "38m ago",
  },
];

const overnightEvents: OvernightEvent[] = [
  {
    icon: <MessageSquare className="h-3.5 w-3.5 text-blue-500" />,
    title: "Replied to 23 inbound messages",
    detail: "Maintained <5 min response time on each",
  },
  {
    icon: <CalendarCheck className="h-3.5 w-3.5 text-emerald-500" />,
    title: "Confirmed 4 upcoming appointments",
    detail: "Jordan Blake, Lena Park, Hana Suzuki, +1",
  },
  {
    icon: <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />,
    title: "Flagged 4 leads going cold",
    detail: "Brian Liu, Olivia Bennett, Megan Clark, Carlos Mendez",
  },
  {
    icon: <PenLine className="h-3.5 w-3.5 text-purple-500" />,
    title: "Drafted 6 replies pending your review",
    detail: "Marcus, Sarah Chen, Priya Patel, +3",
  },
  {
    icon: <Siren className="h-3.5 w-3.5 text-rose-500" />,
    title: "Escalated 1 customer for immediate attention",
    detail: "Robert Kinsley, Audi Q7, 2h 47m waiting",
  },
];

const RESPONSES: Record<string, SofiaResponse> = {
  "Who should I call first?": {
    id: "first",
    triggerLabel: "Who should I call first?",
    openingText:
      "Marcus Johnson — he's hot, asking about out-the-door price on a 2024 RAV4 Hybrid, and 23 minutes into waiting. Pre-qualified, returning visitor, ready to commit.",
    blocks: [{ type: "lead_expanded", lead: marcus }],
    followUps: ["Show next 3 priorities", "Why Marcus?", "What if he doesn't pick up?"],
  },
  "Show my hot leads": {
    id: "hot",
    triggerLabel: "Show my hot leads",
    openingText: "Here are your 5 hot leads, ranked by Drivee score and recency:",
    blocks: [{ type: "lead_list", leads: hotLeads }],
    followUps: ["Why are these hot?", "Show warm leads", "Sort by waiting time"],
  },
  "What did Drivee do overnight?": {
    id: "overnight",
    triggerLabel: "What did Drivee do overnight?",
    openingText:
      "Between 9pm and 8am, I handled the overnight inbox so you didn't have to. Here's what happened:",
    blocks: [{ type: "event_list", events: overnightEvents }],
    followUps: ["Show me the drafts", "Which leads slipped?", "Who's escalated?"],
    closingText: "Your inbox is at zero. Ready when you are.",
  },
  "What needs attention?": {
    id: "attn",
    triggerLabel: "What needs attention?",
    openingText:
      "Three customers are waiting on promises I made. Robert Kinsley has been waiting almost 3 hours and he's upset — start there.",
    blocks: [{ type: "customer_waiting", items: customersWaiting }],
    followUps: ["Draft messages for all three", "Why is Robert upset?", "Show resolved today"],
  },
};

const QUICK_PROMPTS = [
  "Who should I call first?",
  "Show my hot leads",
  "What did Drivee do overnight?",
  "What needs attention?",
];

// ---------- visual subcomponents ----------
const tagToneClass: Record<Lead["tagTone"], string> = {
  hot: "bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300",
  warm: "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300",
  info: "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300",
  muted: "bg-muted text-muted-foreground",
};

function LeadCardExpanded({ lead }: { lead: Lead }) {
  return (
    <div className="bg-card border border-purple-300/70 dark:border-purple-800/60 shadow-[0_0_0_4px_rgba(168,85,247,0.06)] rounded-2xl p-4">
      <div className="flex items-center justify-between mb-3 gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Flame className="h-3.5 w-3.5 text-rose-500 shrink-0" />
          <span className="font-semibold text-[14px] truncate">{lead.name}</span>
          <span className="text-[11px] text-muted-foreground truncate">
            · {lead.vehicle} · waiting {lead.waiting}
          </span>
        </div>
        <span
          className={cn(
            "text-[10px] tracking-wide font-semibold px-2 py-0.5 rounded-full uppercase shrink-0",
            tagToneClass[lead.tagTone],
          )}
        >
          {lead.tag}
        </span>
      </div>
      {lead.message && (
        <div className="bg-muted dark:bg-muted/30 rounded-md px-3 py-2 mb-2">
          <div className="text-[11px] text-muted-foreground mb-0.5">
            {lead.name} · {lead.channel}
          </div>
          <div className="text-sm text-foreground leading-relaxed">{lead.message}</div>
        </div>
      )}
      {lead.draft && (
        <div className="bg-purple-50 dark:bg-purple-950/30 rounded-md px-3 py-2 mb-3">
          <div className="text-[11px] text-purple-700 dark:text-purple-300 font-medium mb-0.5">
            My draft
          </div>
          <div className="text-sm text-purple-900 dark:text-purple-100 leading-relaxed">
            {lead.draft}
          </div>
        </div>
      )}
      <div className="flex gap-1.5 flex-wrap">
        <button className="text-xs px-3 py-1.5 rounded-md font-medium bg-foreground text-background hover:opacity-90">
          {lead.primaryAction}
        </button>
        <button className="text-xs px-3 py-1.5 rounded-md border border-border/60 text-muted-foreground hover:bg-accent hover:text-foreground">
          Edit
        </button>
        <button className="text-xs px-3 py-1.5 rounded-md border border-border/60 text-muted-foreground hover:bg-accent hover:text-foreground">
          Book
        </button>
        <button className="text-xs px-3 py-1.5 rounded-md border border-border/60 text-muted-foreground hover:bg-accent hover:text-foreground">
          Skip
        </button>
      </div>
      {lead.whyNow && (
        <div className="text-[11px] text-muted-foreground mt-2 flex items-start gap-1">
          <Sparkles className="h-3 w-3 text-purple-500 mt-0.5 shrink-0" />
          <span>{lead.whyNow}</span>
        </div>
      )}
    </div>
  );
}

function LeadCardCompact({ lead }: { lead: Lead }) {
  return (
    <div className="bg-card border border-border/60 dark:border-border/40 rounded-xl py-3 px-4 flex items-center gap-3">
      <div className="flex items-center justify-center h-8 w-8 rounded-full bg-muted text-[11px] font-semibold shrink-0">
        {lead.score}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-[13px]">
          <span className="font-medium truncate">{lead.name}</span>
          <span
            className={cn(
              "text-[9px] tracking-wide font-semibold px-1.5 py-0.5 rounded uppercase shrink-0",
              tagToneClass[lead.tagTone],
            )}
          >
            {lead.tag}
          </span>
        </div>
        <div className="text-[11px] text-muted-foreground truncate">
          {lead.vehicle} · {lead.waiting}
        </div>
      </div>
      <button className="text-xs px-3 py-1.5 rounded-md font-medium bg-foreground text-background hover:opacity-90 shrink-0">
        {lead.primaryAction}
      </button>
    </div>
  );
}

function CustomerWaitingCard({ item }: { item: CustomerWaitingItem }) {
  const tone =
    item.status === "AT RISK"
      ? "border-rose-300/70 dark:border-rose-800/60 bg-rose-50/40 dark:bg-rose-950/20"
      : "border-amber-300/70 dark:border-amber-800/60 bg-amber-50/40 dark:bg-amber-950/20";
  const badge = item.status === "AT RISK" ? "bg-rose-600 text-white" : "bg-amber-500 text-white";
  return (
    <div className={cn("min-w-[260px] snap-start border rounded-xl p-3", tone)}>
      <div className="flex items-center justify-between mb-1">
        <span className="text-[13px] font-semibold truncate">{item.name}</span>
        <span
          className={cn(
            "text-[9px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded",
            badge,
          )}
        >
          {item.status}
        </span>
      </div>
      <div className="text-[12px] text-foreground/80 mb-1">Promised: {item.promise}</div>
      <div className="text-[11px] text-muted-foreground flex items-center gap-1">
        <Clock className="h-3 w-3" /> {item.waited}
      </div>
      <div className="mt-3 flex gap-1.5">
        <button className="text-xs px-3 py-1 rounded-md font-medium bg-foreground text-background">
          Send
        </button>
        <button className="text-xs px-3 py-1 rounded-md border border-border/60 text-muted-foreground hover:bg-accent">
          Open
        </button>
      </div>
    </div>
  );
}

function EventList({ events }: { events: OvernightEvent[] }) {
  return (
    <div className="bg-card border border-border/60 rounded-xl px-4 py-2">
      {events.map((e, i) => (
        <div
          key={i}
          className="flex items-start gap-3 py-2.5 border-b border-border/30 last:border-b-0"
        >
          <div className="mt-0.5">{e.icon}</div>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] text-foreground">{e.title}</div>
            <div className="text-[11px] text-muted-foreground">{e.detail}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function BlockRenderer({ block }: { block: Block }) {
  if (block.type === "lead_expanded") return <LeadCardExpanded lead={block.lead} />;
  if (block.type === "lead_list")
    return (
      <div className="space-y-2">
        {block.leads.map((l) => (
          <LeadCardCompact key={l.id} lead={l} />
        ))}
      </div>
    );
  if (block.type === "customer_waiting")
    return (
      <div className="flex gap-3 overflow-x-auto pb-2 snap-x -mx-1 px-1">
        {block.items.map((it) => (
          <CustomerWaitingCard key={it.id} item={it} />
        ))}
      </div>
    );
  if (block.type === "event_list") return <EventList events={block.events} />;
  return null;
}

// ---------- streaming text ----------
function StreamingText({ text, onDone }: { text: string; onDone?: () => void }) {
  const reduced = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const [shown, setShown] = useState(reduced ? text : "");
  useEffect(() => {
    if (reduced) {
      onDone?.();
      return;
    }
    const words = text.split(" ");
    let i = 0;
    const id = setInterval(() => {
      i++;
      setShown(words.slice(0, i).join(" "));
      if (i >= words.length) {
        clearInterval(id);
        onDone?.();
      }
    }, 45);
    return () => clearInterval(id);
  }, [text, reduced, onDone]);
  return <span>{shown}</span>;
}

// ---------- conversation message ----------
type ConvoMessage = {
  id: string;
  userText: string;
  response: SofiaResponse;
};

function SofiaMessage({
  msg,
  onFollowUp,
  onStreamStart,
  onStreamDone,
}: {
  msg: ConvoMessage;
  onFollowUp: (label: string) => void;
  onStreamStart: () => void;
  onStreamDone: () => void;
}) {
  const [streamed, setStreamed] = useState(false);
  useEffect(() => {
    onStreamStart();
  }, []); // eslint-disable-line
  return (
    <div className="mb-8">
      {/* user bubble */}
      <motion.div
        initial={{ opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2 }}
        className="flex justify-end mb-4"
      >
        <div className="bg-accent/40 dark:bg-accent/20 rounded-2xl px-4 py-2 max-w-[80%] text-[14px]">
          {msg.userText}
        </div>
      </motion.div>
      {/* sofia bubble */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.16, duration: 0.2 }}
        className="flex justify-start gap-3"
      >
        <div className="h-7 w-7 rounded-full bg-purple-100 dark:bg-purple-950/40 flex items-center justify-center text-sm shrink-0">
          {PIXEL_CAR}
        </div>
        <div className="flex-1 max-w-2xl space-y-3 min-w-0">
          <div className="text-[14px] text-foreground leading-relaxed">
            <StreamingText
              text={msg.response.openingText}
              onDone={() => {
                setStreamed(true);
                onStreamDone();
              }}
            />
          </div>
          {streamed && (
            <>
              {msg.response.blocks.map((b, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08, duration: 0.2 }}
                >
                  <BlockRenderer block={b} />
                </motion.div>
              ))}
              {msg.response.closingText && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-[13px] text-foreground italic"
                >
                  {msg.response.closingText}
                </motion.div>
              )}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.24 }}
                className="flex flex-wrap gap-2 pt-1"
              >
                {msg.response.followUps.map((f) => (
                  <button
                    key={f}
                    onClick={() => onFollowUp(f)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-card border border-border/40 hover:bg-accent/40 text-[12px] transition-colors"
                  >
                    <Sparkles className="h-3 w-3 text-purple-500" />
                    {f}
                  </button>
                ))}
              </motion.div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}

// ---------- main page ----------
function Today5Page() {
  const [input, setInput] = useState("");
  const [convo, setConvo] = useState<ConvoMessage[]>([]);
  const [thinking, setThinking] = useState(false);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const convoEndRef = useRef<HTMLDivElement>(null);

  const stamp = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  const submitPrompt = (label: string) => {
    const known = RESPONSES[label];
    const response: SofiaResponse = known ?? {
      id: `free-${Date.now()}`,
      triggerLabel: label,
      openingText:
        "I'm still learning. Try one of the quick prompts above, or ask me about leads, appointments, or customers waiting.",
      blocks: [],
      followUps: QUICK_PROMPTS,
    };
    setConvo((c) => [...c, { id: `${Date.now()}-${Math.random()}`, userText: label, response }]);
    setTimeout(() => {
      convoEndRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  const handleSend = () => {
    const t = input.trim();
    if (!t) return;
    setInput("");
    submitPrompt(t);
  };

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // auto-resize textarea
  useEffect(() => {
    if (taRef.current) {
      taRef.current.style.height = "auto";
      taRef.current.style.height = Math.min(taRef.current.scrollHeight, 200) + "px";
    }
  }, [input]);

  return (
    <div className="relative">
      {/* HERO */}
      <section className="min-h-[80vh] flex flex-col bg-gradient-to-b from-purple-50/40 via-emerald-50/20 to-background dark:from-purple-950/20 dark:via-emerald-950/10 dark:to-background">
        <div className="flex-1 flex flex-col items-center justify-center px-6 pt-16 pb-12">
          <div className="w-full max-w-3xl mx-auto flex flex-col items-center text-center gap-6">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-3"
            >
              <span className="text-3xl select-none" aria-hidden>
                {PIXEL_CAR}
              </span>
              <h1
                className="text-4xl md:text-5xl font-normal tracking-tight text-foreground"
                style={{ fontFamily: "'Newsreader','Source Serif Pro',Georgia,serif" }}
              >
                {greet()}, Sarah
              </h1>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08, duration: 0.32 }}
              className="text-base text-muted-foreground"
            >
              <span className="font-medium text-rose-700 dark:text-rose-400">2 hot</span>,{" "}
              <span className="font-medium text-amber-700 dark:text-amber-400">3 warm</span>,{" "}
              <span className="font-medium text-emerald-700 dark:text-emerald-400">1 easy win</span>{" "}
              waiting · updated {stamp}
            </motion.p>

            {/* chat input */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16, duration: 0.32 }}
              className="w-full bg-card border border-border/60 hover:border-border focus-within:border-purple-300 focus-within:ring-2 focus-within:ring-purple-100/40 rounded-2xl shadow-sm p-4 transition-colors mt-2"
            >
              <div className="flex items-start gap-3">
                <textarea
                  ref={taRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKey}
                  rows={1}
                  placeholder="Ask Sofia what to work next..."
                  className="flex-1 text-base bg-transparent border-none outline-none resize-none w-full min-h-[44px] max-h-[200px] placeholder:text-muted-foreground/60 text-left"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim()}
                  aria-label="Send"
                  className="h-9 w-9 rounded-full bg-foreground text-background flex items-center justify-center hover:bg-foreground/90 disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
              </div>
              <div className="flex items-center justify-between mt-2 pt-3 border-t border-border/30">
                <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                  <span
                    className={cn(
                      "relative h-1.5 w-1.5 rounded-full",
                      thinking ? "bg-amber-500" : "bg-emerald-500",
                    )}
                  >
                    {!thinking && (
                      <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-75" />
                    )}
                  </span>
                  Sofia · {thinking ? "thinking" : "ready"}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-muted text-muted-foreground">
                    ☕ Warming up
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300">
                    😌 Feeling good
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300">
                    🔥 Locked in
                  </span>
                </div>
              </div>
            </motion.div>

            {/* quick prompts */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
              {QUICK_PROMPTS.map((q, i) => (
                <motion.button
                  key={q}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.24 + i * 0.04 }}
                  onClick={() => submitPrompt(q)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-card border border-border/60 hover:border-border hover:bg-accent/40 cursor-pointer transition-colors text-[13px] text-foreground"
                >
                  <Sparkles className="h-3 w-3 text-purple-500" />
                  {q}
                </motion.button>
              ))}
            </div>

            {/* drivee tip */}
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.36 }}
              className="mt-6 max-w-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200/60 dark:border-purple-800/40 rounded-xl px-5 py-4 text-center w-full"
            >
              <div className="text-[10px] tracking-wider uppercase text-purple-700 dark:text-purple-300 font-semibold mb-2">
                ✦ Drivee Tip
              </div>
              <div className="text-[14px] text-foreground leading-relaxed">
                You close 2× faster when you reply within 5 min. Right now you're at 4m. Keep it up.
              </div>
              <div className="text-[13px] text-muted-foreground italic mt-3">
                "Start with the customer who is already leaning in."
              </div>
            </motion.div>
          </div>
        </div>

        {/* scroll divider */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.44 }}
          className="max-w-3xl mx-auto w-full px-6 pb-8 flex items-center justify-center gap-3"
        >
          <span className="flex-1 h-px bg-border/40" />
          <span className="text-[10px] tracking-[0.15em] uppercase text-muted-foreground/60 whitespace-nowrap">
            Scroll for today's work
          </span>
          <span className="flex-1 h-px bg-border/40" />
        </motion.div>
      </section>

      {/* CONVERSATION */}
      <section className="max-w-3xl mx-auto w-full px-6 pt-8 pb-32">
        {convo.length > 0 && (
          <div className="flex justify-end mb-4">
            <button
              onClick={() => setConvo([])}
              className="text-[11px] text-muted-foreground hover:text-foreground"
            >
              Clear conversation
            </button>
          </div>
        )}
        <AnimatePresence>
          {convo.length === 0 ? (
            <div className="text-center text-[12px] text-muted-foreground py-12">
              Click a quick prompt above or ask Sofia anything to begin.
            </div>
          ) : (
            convo.map((m) => (
              <SofiaMessage
                key={m.id}
                msg={m}
                onFollowUp={submitPrompt}
                onStreamStart={() => setThinking(true)}
                onStreamDone={() => setThinking(false)}
              />
            ))
          )}
        </AnimatePresence>
        <div ref={convoEndRef} />
      </section>

      {/* BOTTOM HUD */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40">
        <div className="flex items-center gap-3 bg-background/85 backdrop-blur-md border border-border/60 rounded-full pl-2 pr-3 py-1.5 shadow-lg text-[12px]">
          <div className="hidden md:flex items-center gap-2 pr-3 border-r border-border/40">
            <div className="h-7 w-7 rounded-full bg-gradient-to-br from-purple-400 to-emerald-400 flex items-center justify-center text-[10px] font-semibold text-white">
              SA
            </div>
            <div className="leading-tight">
              <div className="font-medium text-foreground">Sarah Allen</div>
              <div className="text-[10px] text-muted-foreground">7-day streak</div>
            </div>
          </div>
          <div className="flex items-center gap-3 text-muted-foreground">
            <span>
              <span className="text-foreground font-semibold">18</span> replies
            </span>
            <span className="hidden md:inline">
              <span className="text-foreground font-semibold">4</span> appts
            </span>
            <span className="hidden md:inline">
              <span className="text-foreground font-semibold">2</span> closed
            </span>
            <span className="hidden md:inline">
              <span className="text-foreground font-semibold">4m</span> resp
            </span>
          </div>
          <button className="ml-1 inline-flex items-center gap-1.5 bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 px-2.5 py-1 rounded-full font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />3 waiting
          </button>
        </div>
      </div>
    </div>
  );
}
