import { useState, useRef, useEffect, type ReactNode, type ComponentType } from "react";
import {
  X,
  Lock,
  Sparkles,
  Send,
  Square,
  Plus,
  StickyNote,
  ArrowRightLeft,
  SmilePlus,
  MessageSquareReply,
  MoreHorizontal,
} from "lucide-react";
import type { Lead2Conv } from "./lead-queue";

const teamMembers = [
  { id: "marcus", name: "Marcus Lee", role: "Sales", initials: "ML", color: "bg-emerald-500" },
  { id: "jamie", name: "Jamie Park", role: "BDC Lead", initials: "JP", color: "bg-rose-500" },
  { id: "diana", name: "Diana Ortiz", role: "Finance", initials: "DO", color: "bg-amber-500" },
];

type TeamMessage =
  | {
      id: string;
      kind: "human";
      authorId: string;
      role: string;
      time: string;
      minutes: number;
      text: ReactNode;
    }
  | {
      id: string;
      kind: "sofia";
      time: string;
      minutes: number;
      text: ReactNode;
      task?: { label: string; assignee: string; due: string };
    }
  | { id: string; kind: "system"; text: string };

const initialMessages: TeamMessage[] = [
  {
    id: "tm-sys-1",
    kind: "system",
    text: "Internal thread for Bradford Mack · 2024 Mercedes-Benz Sprinter 2500. Not visible to the customer.",
  },
  {
    id: "tm-1",
    kind: "human",
    authorId: "marcus",
    role: "Sales",
    time: "10:43 AM",
    minutes: 643,
    text: "Customer rescheduled twice — should we still hold the 11am slot or push to Tuesday?",
  },
  {
    id: "tm-2",
    kind: "human",
    authorId: "jamie",
    role: "BDC Lead",
    time: "10:44 AM",
    minutes: 644,
    text: (
      <>
        <Mention name="Sofia" isAI /> what does his history look like? Has he ghosted before?
      </>
    ),
  },
  {
    id: "tm-3",
    kind: "sofia",
    time: "10:44 AM",
    minutes: 644,
    text: "Bradford has 3 prior touches over 11 days. Two reschedules, one no-show on Mar 19. Engagement is high (replies under 5 min) but commitment is low. Recommend confirming today with a fixed time and a deposit-free hold note.",
  },
  {
    id: "tm-4",
    kind: "sofia",
    time: "10:46 AM",
    minutes: 646,
    text: (
      <>
        Bradford is highly engaged — replying in under 5 minutes, clicked the OTD pricing link 4
        minutes ago, and just mentioned competitor pricing. Created task: <Mention name="sales" />{" "}
        call customer in 30 min with OTD breakdown. Assigned to <Mention name="Marcus" />.
      </>
    ),
    task: {
      label: "Call customer in 30 min with OTD breakdown",
      assignee: "Marcus Lee",
      due: "In 30 min",
    },
  },
];

function Mention({ name, isAI }: { name: string; isAI?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded px-1 py-px text-[12px] font-medium ${
        isAI ? "bg-[#5B21B6]/40 text-violet-300" : "bg-[#334155] text-[#F1F5F9]"
      }`}
    >
      {isAI && <Sparkles className="h-2.5 w-2.5" />}@{name}
    </span>
  );
}

const slashCommands = [
  { cmd: "/task", desc: "Create a task with an assignee and due time" },
  { cmd: "/note", desc: "Add a note to this deal" },
  { cmd: "/handoff", desc: "Hand off the deal to another team member" },
  { cmd: "/status", desc: "Update the deal status" },
];

const askSofiaChips = [
  "summarize history",
  "draft a reply",
  "suggest next step",
  "who handled this before?",
];

export function TeamThreadView({ lead }: { lead: Lead2Conv }) {
  const [messages, setMessages] = useState<TeamMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [showSlash, setShowSlash] = useState(false);
  const [slashIdx, setSlashIdx] = useState(0);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "auto" });
  }, [messages.length]);

  const handleSend = () => {
    if (!input.trim()) return;
    setMessages((m) => [
      ...m,
      {
        id: `tm-${Date.now()}`,
        kind: "human",
        authorId: "marcus",
        role: "Sales",
        time: "now",
        minutes: 9999,
        text: input.trim(),
      },
    ]);
    setInput("");
    setShowSlash(false);
  };

  const channelName = `#team · ${lead.name.toLowerCase().replace(/\s+/g, "-")}`;

  const rendered = messages.map((m, i) => {
    if (m.kind === "system") return { msg: m, grouped: false };
    const prev = messages[i - 1];
    if (!prev || prev.kind === "system") return { msg: m, grouped: false };
    const sameAuthor =
      (prev.kind === "human" && m.kind === "human" && prev.authorId === m.authorId) ||
      (prev.kind === "sofia" && m.kind === "sofia");
    const within5 = "minutes" in prev && "minutes" in m && m.minutes - prev.minutes <= 5;
    return { msg: m, grouped: sameAuthor && within5 };
  });

  return (
    <div className="flex h-full flex-col bg-[#0F172A]">
      {/* Internal banner — loud in dark mode */}
      <div className="flex items-center gap-1.5 border-b border-amber-900/60 bg-[#451A03] px-4 py-1.5">
        <Lock className="h-3 w-3 text-[#FBBF24]" />
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#FBBF24]">
          Internal · Not visible to customer
        </span>
      </div>

      {/* Header — channel-chat presence */}
      <div className="border-b border-[#334155] bg-[#0F172A] px-4 pt-3 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-[18px] font-semibold text-[#F1F5F9]">{channelName}</h2>
            </div>
            <p className="mt-0.5 truncate text-[13px] text-[#94A3B8]">
              Discussing {lead.name} · {lead.vehicle}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <div className="flex -space-x-1">
                {teamMembers.map((m) => (
                  <div
                    key={m.id}
                    title={m.name}
                    className={`flex h-5 w-5 items-center justify-center rounded-full ring-2 ring-[#0F172A] text-[9px] font-semibold text-white ${m.color}`}
                  >
                    {m.initials}
                  </div>
                ))}
              </div>
              <span className="text-[12px] text-[#94A3B8]">3 teammates · Sofia</span>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="min-h-0 flex-1 overflow-y-auto bg-[#0F172A] px-3 py-3">
        <div className="flex flex-col">
          {rendered.map(({ msg, grouped }) => (
            <ThreadMsg key={msg.id} m={msg} grouped={grouped} />
          ))}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Composer — elevated from message zone */}
      <div className="border-t border-[#334155] bg-[#0F172A] px-3 py-2.5 shadow-[0_-2px_8px_rgba(0,0,0,0.3)]">
        {/* Ask Sofia row */}
        <div className="mb-2 flex items-center gap-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
            Ask Sofia
          </span>
          <div className="flex flex-wrap items-center gap-1">
            {askSofiaChips.map((c) => (
              <button
                key={c}
                disabled
                title="Coming soon — Sofia is learning"
                className="inline-flex cursor-not-allowed items-center gap-1 rounded border border-[#334155] bg-[#1E293B] px-1.5 py-0.5 text-[10px] font-medium text-[#94A3B8] opacity-80"
              >
                <Sparkles className="h-2.5 w-2.5 text-violet-400" />
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Quick action buttons */}
        <div className="mb-2 flex items-center gap-1.5">
          <QuickBtn icon={Plus} label="Task" onClick={() => console.log("Open task form")} />
          <QuickBtn icon={StickyNote} label="Note" onClick={() => console.log("Open note form")} />
          <QuickBtn
            icon={ArrowRightLeft}
            label="Handoff"
            onClick={() => console.log("Open handoff form")}
          />
        </div>

        {/* Input — defined card */}
        <div className="relative rounded border border-[#334155] bg-[#1E293B] focus-within:border-[#475569]">
          {showSlash && (
            <div className="absolute bottom-full left-0 z-10 mb-1 w-full rounded border border-[#334155] bg-[#1E293B] py-1 shadow-lg">
              {slashCommands.map((s, i) => (
                <button
                  key={s.cmd}
                  onMouseEnter={() => setSlashIdx(i)}
                  onClick={() => {
                    setInput(s.cmd + " ");
                    setShowSlash(false);
                    inputRef.current?.focus();
                  }}
                  className={`flex w-full items-baseline gap-2 px-3 py-1 text-left ${
                    i === slashIdx ? "bg-[#334155]" : ""
                  }`}
                >
                  <span className="font-mono text-[12px] font-semibold text-[#F1F5F9]">
                    {s.cmd}
                  </span>
                  <span className="text-[11px] text-[#94A3B8]">{s.desc}</span>
                </button>
              ))}
            </div>
          )}
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => {
              const v = e.target.value;
              setInput(v);
              setShowSlash(v.startsWith("/") && !v.includes(" "));
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setShowSlash(false);
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Message your team. Use @Sofia to ask the AI."
            rows={2}
            className="block w-full resize-none bg-transparent px-2.5 py-1.5 text-[13px] leading-[1.45] text-[#F1F5F9] placeholder:text-[#64748B] outline-none"
          />
        </div>

        <div className="mt-1.5 flex items-center justify-between gap-2">
          <span className="text-[10px] text-[#64748B]">
            Internal only · ↵ to send · ⇧↵ for newline
          </span>
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="inline-flex items-center gap-1 rounded bg-[#475569] px-2.5 py-1 text-[11px] font-medium text-[#F1F5F9] hover:bg-[#64748B] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="h-3 w-3" /> Send
          </button>
        </div>
      </div>
    </div>
  );
}

function QuickBtn({
  icon: Icon,
  label,
  onClick,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded border border-[#334155] bg-[#1E293B] px-1.5 py-0.5 text-[11px] font-medium text-[#F1F5F9] hover:bg-[#334155]"
    >
      <Icon className="h-3 w-3" />
      {label}
    </button>
  );
}

function ThreadMsg({ m, grouped }: { m: TeamMessage; grouped: boolean }) {
  if (m.kind === "system") {
    return (
      <div className="my-2 flex items-center gap-2">
        <div className="h-px flex-1 bg-[#334155]" />
        <span className="text-center text-[10px] text-[#64748B]">{m.text}</span>
        <div className="h-px flex-1 bg-[#334155]" />
      </div>
    );
  }

  const isSofia = m.kind === "sofia";
  const member = m.kind === "human" ? teamMembers.find((t) => t.id === m.authorId)! : null;

  return (
    <div
      className={`group relative flex gap-2 px-2 ${grouped ? "py-0.5" : "pt-2 pb-0.5"} hover:bg-[#1E293B]`}
    >
      <div className="w-7 shrink-0">
        {!grouped ? (
          isSofia ? (
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-600 text-white">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
          ) : (
            <div
              className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-semibold text-white ${member!.color}`}
            >
              {member!.initials}
            </div>
          )
        ) : (
          <span className="invisible block text-[10px] text-[#64748B] group-hover:visible">
            {"time" in m ? m.time.replace(/\s?[AP]M/, "") : ""}
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        {!grouped && (
          <div className="flex items-baseline gap-1.5">
            <span className="text-[14px] font-bold text-[#F1F5F9]">
              {isSofia ? "Sofia" : member!.name}
            </span>
            {isSofia ? (
              <span className="inline-flex items-center gap-0.5 rounded bg-[#5B21B6]/40 px-1 py-px text-[9px] font-semibold uppercase tracking-wider text-violet-300">
                <Sparkles className="h-2 w-2" /> AI
              </span>
            ) : (
              <span className="text-[11px] uppercase tracking-wider text-[#64748B]">
                {member!.role}
              </span>
            )}
            <span className="text-[11px] text-[#64748B] opacity-0 transition-opacity group-hover:opacity-100">
              {"time" in m ? m.time : ""}
            </span>
          </div>
        )}
        <div className="text-[13px] leading-[1.45] text-[#F1F5F9]">
          {m.text}
          {isSofia && m.kind === "sofia" && m.task && (
            <div className="mt-1.5 rounded border border-[#334155] bg-[#0F172A] p-2">
              <div className="flex items-start gap-2">
                <button className="mt-0.5 text-[#64748B] hover:text-[#F1F5F9]">
                  <Square className="h-3.5 w-3.5" />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[12px] text-[#F1F5F9]">{m.task.label}</p>
                  <div className="mt-1 flex items-center gap-2 text-[10px]">
                    <span className="inline-flex items-center rounded bg-[#334155] px-1 py-px font-medium text-[#F1F5F9]">
                      @{m.task.assignee}
                    </span>
                    <span className="text-[#94A3B8]">{m.task.due}</span>
                    <button className="ml-auto text-[#94A3B8] hover:underline">View task</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="pointer-events-none absolute right-3 top-1 hidden items-center gap-0.5 rounded border border-[#334155] bg-[#1E293B] p-0.5 shadow-lg group-hover:pointer-events-auto group-hover:flex">
        <button className="rounded p-1 text-[#94A3B8] hover:bg-[#334155]" title="React">
          <SmilePlus className="h-3.5 w-3.5" />
        </button>
        <button className="rounded p-1 text-[#94A3B8] hover:bg-[#334155]" title="Reply in thread">
          <MessageSquareReply className="h-3.5 w-3.5" />
        </button>
        <button className="rounded p-1 text-[#94A3B8] hover:bg-[#334155]" title="More">
          <MoreHorizontal className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
