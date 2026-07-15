import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  Send,
  Copy,
  Check,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Wand2,
  Car,
  StickyNote,
  Paperclip,
  Clock,
  MessageSquare,
  Mail,
  PhoneCall,
  Bot,
  CheckCircle2,
  CircleDot,
  Flame,
  Hourglass,
  Plus,
  CheckSquare,
  AlertTriangle,
} from "lucide-react";
import { DriveeBot } from "@/components/drivee-bot";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  CustomerDrawerShell,
  CustomerDrawerHeader,
  CommunicationWorkspace,
  useCustomerDrawer,
  type ThreadMsg,
  type CustomerCtx,
} from "@/components/customer-drawer/customer-drawer";
import type { Customer, CustomerMessage, CustomerNote, StaffTask } from "@/lib/review-max-data";
import { NextAIActionCard, getNextAIAction } from "./cockpit/NextAIActionCard";
import { StatusBadgeDropdown, type CardStatus } from "./cockpit/StatusBadgeDropdown";
import { SentimentSequenceCard } from "./cockpit/SentimentSequenceCard";
import { ReviewsTab } from "./cockpit/ReviewsTab";
import { SequenceTrack } from "./SequenceTrack";
import { toast } from "sonner";

const tabs = ["Timeline", "Vehicle", "Notes", "Files", "Reviews"] as const;
type Tab = (typeof tabs)[number];

const statusBadge: Record<
  Customer["status"],
  { label: string; tone: "neutral" | "success" | "warning" | "destructive" | "ai" }
> = {
  active: { label: "Active", tone: "ai" },
  completed: { label: "Completed", tone: "success" },
  "at-risk": { label: "At risk", tone: "destructive" },
  resolved: { label: "Resolved", tone: "neutral" },
};

interface Props {
  customer: Customer | null;
  open: boolean;
  onClose: () => void;
}

export function CustomerDetailDrawer({ customer, open, onClose }: Props) {
  const [tab, setTab] = useState<Tab>("Timeline");
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const [cardStatus, setCardStatus] = useState<CardStatus>("Active");
  const [aiCancelled, setAiCancelled] = useState(false);

  const ctx: CustomerCtx = useMemo(() => {
    if (!customer) return { name: "", phone: "", email: "", initials: "" };
    const initials = customer.name
      .split(" ")
      .map((p) => p[0])
      .slice(0, 2)
      .join("");
    return {
      name: customer.name,
      phone: customer.phone,
      email: customer.email,
      initials,
      rep: customer.salesperson,
      repInitials: customer.salesperson
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join(""),
    };
  }, [customer?.id]);

  const thread: ThreadMsg[] = useMemo(() => {
    if (!customer) return [];
    return customer.messages
      .filter((m) => m.channel === "sms" || m.channel === "email")
      .map(
        (m): ThreadMsg => ({
          id: m.id,
          from: m.from === "dealer" ? "rep" : m.from === "customer" ? "customer" : "ai",
          text: m.content,
          rel: relTime(m.timestamp),
          channel: m.channel === "sms" ? "SMS" : "Email",
        }),
      );
  }, [customer?.id]);

  if (!customer) {
    return (
      <CustomerDrawerShell
        open={false}
        onClose={onClose}
        customer={{ name: "", phone: "", email: "", initials: "" }}
      >
        <></>
      </CustomerDrawerShell>
    );
  }

  const badge = statusBadge[customer.status];
  const nextAI = getNextAIAction(customer);
  const draftReply = buildDraftReply(customer);
  const summaryShort = buildSummaryShort(customer);
  const summaryFull = buildSummaryFull(customer);

  const aiTextDraft = draftReply;
  const aiEmailSubject = `Your ${customer.vehicle} — quick check-in`;
  const aiEmailBody = `Hi ${customer.name.split(" ")[0]},\n\n${draftReply}\n\n— ${customer.salesperson}`;

  const copyDraft = () => {
    navigator.clipboard?.writeText(draftReply);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <CustomerDrawerShell
      open={open}
      onClose={onClose}
      customer={ctx}
      width={520}
      commWidth={520}
      workspace={(mode) => (
        <CommunicationWorkspace
          mode={mode}
          thread={thread}
          aiTextDraft={aiTextDraft}
          aiEmailSubject={aiEmailSubject}
          aiEmailBody={aiEmailBody}
          onClose={onClose}
        />
      )}
    >
      <CustomerDrawerHeader
        badgeContent={
          <StatusBadgeDropdown
            value={cardStatus}
            onChange={(s) => {
              setCardStatus(s);
              toast.success(`Status set to ${s}`);
            }}
          />
        }
        meta={{
          primary: customer.id.toUpperCase(),
          items: [
            <span key="rep">{customer.salesperson}</span>,
            <span key="del">
              Delivered{" "}
              {new Date(customer.saleDate).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </span>,
          ],
        }}
        onClose={onClose}
      />

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {/* Drivee intelligence hero */}
        <section className="ai-surface ai-rail relative rounded-2xl p-5 pl-[88px] shadow-soft">
          <div className="absolute -left-3 -top-7 select-none" aria-hidden>
            <DriveeBot
              size={64}
              variant="bot-solid"
              mood="thinking"
              interactive
              title="Drivee insight"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-ai">
              <span className="ai-dot" aria-hidden />
              <span>Drivee · sequence pulse</span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-background/60 px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground ring-1 ring-inset ring-border">
              <Sparkles className="h-2.5 w-2.5 text-ai" />
              {confidenceLabel(customer)}
            </span>
          </div>

          {/* Summary */}
          <button
            onClick={() => setSummaryOpen((v) => !v)}
            aria-expanded={summaryOpen}
            className="group mt-2 flex w-full items-start justify-between gap-2 text-left"
          >
            <p className="text-[13px] leading-snug text-foreground/90">{summaryShort}</p>
            {summaryOpen ? (
              <ChevronUp className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            ) : (
              <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            )}
          </button>
          {summaryOpen && (
            <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground animate-in fade-in slide-in-from-top-1 duration-200">
              {summaryFull}
            </p>
          )}

          {/* Next AI action */}
          {nextAI ? (
            <div className="mt-3">
              <AIActionRow
                nextAI={nextAI}
                cancelled={aiCancelled}
                onCancel={() => {
                  setAiCancelled(true);
                  toast.message("AI step cancelled", {
                    description: "Sequence paused. Resume from the timeline.",
                  });
                }}
              />
            </div>
          ) : (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-ai/20 bg-background/60 p-3">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ai/15 text-ai">
                <ArrowRight className="h-3 w-3" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-ai">
                  Recommended next move
                </div>
                <div className="mt-0.5 text-[13px] font-semibold text-foreground">
                  {recommendedMove(customer)}
                </div>
              </div>
            </div>
          )}

          {/* Suggested reply */}
          {customer.sentimentScore !== null && customer.sentimentScore <= 3 && (
            <div className="mt-3 rounded-xl border border-ai/25 bg-background/60 p-3">
              <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider">
                <span className="flex items-center gap-1 text-ai">
                  <Wand2 className="h-2.5 w-2.5" /> Suggested reply
                </span>
                <span className="text-muted-foreground">via Email</span>
              </div>
              <p className="text-[12.5px] leading-relaxed text-foreground/90">{draftReply}</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <OpenCommButton mode="email" variant="primary">
                  <Send className="h-3 w-3" /> Send
                </OpenCommButton>
                <OpenCommButton mode="email" variant="secondary">
                  Edit &amp; send
                </OpenCommButton>
                <button
                  onClick={copyDraft}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-[11.5px] font-medium text-foreground transition-colors hover:bg-muted"
                >
                  {copied ? (
                    <Check className="h-3 w-3 text-success" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Open tasks */}
        <OpenTasksCard tasks={customer.tasks} />

        {/* Sentiment & sequence */}
        <SentimentSequenceCard customer={customer} />

        {/* Tabs */}
        <div className="mt-5">
          <div className="flex items-center gap-0.5 border-b border-border">
            {tabs.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`relative -mb-px px-3 py-2 text-[12px] font-medium transition-colors ${
                  tab === t ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t}
                {tab === t && (
                  <motion.span
                    layoutId="rm2-tab"
                    className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-foreground"
                  />
                )}
              </button>
            ))}
          </div>

          <div className="py-4">
            {tab === "Timeline" && <TimelineTab customer={customer} />}
            {tab === "Vehicle" && <VehicleTab customer={customer} />}
            {tab === "Notes" && <NotesTab notes={customer.notes} rep={customer.salesperson} />}
            {tab === "Files" && <FilesTab />}
            {tab === "Reviews" && <ReviewsTab customer={customer} />}
          </div>
        </div>

        {/* Lower context grid */}
        <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-xl border border-border bg-card/50 px-4 py-3 text-[11.5px]">
          <Meta label="Salesperson" value={customer.salesperson} />
          <Meta label="Lifecycle" value={badge.label} />
          <Meta label="Channel" value={nextAI ? nextAI.channelType : "—"} />
          <Meta
            label="Last activity"
            value={
              customer.messages.length > 0
                ? relTime(customer.messages[customer.messages.length - 1].timestamp)
                : "No messages"
            }
          />
          <Meta
            label="Delivered"
            value={new Date(customer.saleDate).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          />
          <Meta label="Sequence step" value={currentStepLabel(customer)} />
          <Meta
            label="Sentiment"
            value={customer.sentimentScore !== null ? `${customer.sentimentScore}/5` : "Pending"}
          />
        </div>
      </div>
    </CustomerDrawerShell>
  );
}

/* ---------- Subcomponents ---------- */

function OpenTasksCard({ tasks }: { tasks: StaffTask[] }) {
  const [showAll, setShowAll] = useState(false);
  const sorted = [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });
  const visible = showAll ? sorted : sorted.slice(0, 3);

  return (
    <section className="mt-4 rounded-xl border border-border bg-card p-3.5 shadow-soft">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground" />
          <h4 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Open tasks
          </h4>
        </div>
        <div className="flex items-center gap-2">
          {sorted.length > 3 && (
            <button
              onClick={() => setShowAll((v) => !v)}
              className="text-[10.5px] font-medium text-ai hover:underline"
            >
              {showAll ? "Show less" : `View all (${sorted.length})`}
            </button>
          )}
          <button className="inline-flex items-center gap-0.5 text-[11px] font-medium text-ai hover:underline">
            <Plus className="h-3 w-3" /> Add task
          </button>
        </div>
      </div>
      {sorted.length === 0 ? (
        <div className="flex items-center gap-2 rounded-lg border border-border bg-background/40 px-3 py-2.5 text-[12px] text-muted-foreground">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" />
          Caught up — no open tasks.
        </div>
      ) : (
        <ul className="space-y-1.5">
          {visible.map((t) => {
            const overdue = !t.completed && new Date(t.dueDate) < new Date();
            return (
              <li
                key={t.id}
                className="group flex items-center justify-between gap-2 rounded-lg border border-border bg-background/40 px-3 py-1.5 transition-colors hover:border-foreground/20 hover:bg-background/80"
              >
                <div className="flex min-w-0 items-start gap-2">
                  <CheckSquare
                    className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                      t.completed ? "text-success" : "text-muted-foreground"
                    }`}
                  />
                  <div className="min-w-0">
                    <p
                      className={`truncate text-[12.5px] font-medium leading-snug ${
                        t.completed ? "text-muted-foreground line-through" : "text-foreground"
                      }`}
                    >
                      {t.title}
                    </p>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[10px]">
                      <span className="inline-flex items-center gap-0.5 font-semibold uppercase tracking-wide text-muted-foreground">
                        <Hourglass className="h-2.5 w-2.5" />
                        {t.assignedTo}
                      </span>
                      <span className="text-muted-foreground">·</span>
                      {overdue ? (
                        <StatusBadge tone="critical">
                          <AlertTriangle className="h-2.5 w-2.5" /> Overdue
                        </StatusBadge>
                      ) : (
                        <StatusBadge tone="neutral">
                          Due{" "}
                          {new Date(t.dueDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </StatusBadge>
                      )}
                    </div>
                  </div>
                </div>
                {!t.completed && (
                  <button className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted">
                    <CheckSquare className="h-3 w-3" /> Mark done
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function TimelineTab({ customer }: { customer: Customer }) {
  type Item = {
    icon: typeof MessageSquare;
    title: string;
    detail?: string;
    time: string;
    tone: "customer" | "ai" | "system";
  };
  const items: Item[] = [];
  customer.messages.forEach((m) => {
    const icon =
      m.channel === "email"
        ? Mail
        : m.channel === "sms"
          ? MessageSquare
          : m.channel === "phone"
            ? PhoneCall
            : Bot;
    items.push({
      icon,
      title: `${m.channel.toUpperCase()} ${m.from === "customer" ? "received" : m.from === "dealer" ? "sent" : "logged"}`,
      detail: m.content.length > 100 ? m.content.slice(0, 100) + "…" : m.content,
      time: relTime(m.timestamp),
      tone: m.from === "customer" ? "customer" : m.from === "system" ? "system" : "ai",
    });
  });
  customer.actionLog.forEach((log) => {
    items.push({
      icon: CircleDot,
      title: log.action,
      time: relTime(log.date),
      tone: "system",
    });
  });
  items.sort(
    (a, b) => 0, // already roughly in order; cheap insert order
  );

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-card p-3">
        <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Sequence
        </div>
        <div className="overflow-x-auto pb-1">
          <SequenceTrack steps={customer.sequence} />
        </div>
      </div>

      <ol className="relative space-y-3 before:absolute before:left-[11px] before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-border">
        {items.length === 0 && (
          <li className="rounded-xl border border-dashed border-border bg-card/50 p-6 text-center text-[12px] text-muted-foreground">
            No timeline events yet.
          </li>
        )}
        {items.map((e, i) => {
          const isCustomer = e.tone === "customer";
          const isSystem = e.tone === "system";
          return (
            <li key={i} className={`relative flex gap-3 ${isSystem ? "opacity-70" : ""}`}>
              <div
                className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ring-2 ring-background ${
                  isCustomer
                    ? "bg-foreground text-background"
                    : e.tone === "ai"
                      ? "bg-ai-soft text-ai"
                      : "bg-card text-muted-foreground"
                }`}
              >
                <e.icon className="h-3 w-3" />
              </div>
              <div className="min-w-0 flex-1 pb-1">
                <div
                  className={`${isCustomer ? "text-[13px] font-semibold text-foreground" : isSystem ? "text-[11.5px] text-muted-foreground" : "text-[12.5px] font-medium text-foreground"}`}
                >
                  {e.title}
                </div>
                {e.detail && (
                  <div className="mt-0.5 text-[11.5px] text-muted-foreground">{e.detail}</div>
                )}
                <div className="mt-1 inline-flex items-center gap-1 text-[10.5px] text-muted-foreground/80">
                  <Clock className="h-2.5 w-2.5" /> {e.time}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function VehicleTab({ customer }: { customer: Customer }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-muted to-accent text-foreground">
          <Car className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-semibold text-foreground">{customer.vehicle}</div>
          <div className="text-[11.5px] text-muted-foreground">
            Sold by {customer.salesperson} ·{" "}
            {new Date(customer.saleDate).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function NotesTab({ notes, rep }: { notes: CustomerNote[]; rep: string }) {
  return (
    <div className="space-y-2">
      {notes.length === 0 ? (
        <div className="flex items-start gap-2 rounded-xl border border-border bg-card p-3">
          <StickyNote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <p className="text-[12.5px] text-muted-foreground">
            No notes yet — add context for the team.
          </p>
        </div>
      ) : (
        notes.map((n) => (
          <div
            key={n.id}
            className="flex items-start gap-2 rounded-xl border border-border bg-card p-3"
          >
            <StickyNote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {n.author} ·{" "}
                {new Date(n.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </div>
              <p className="mt-1 text-[12.5px] leading-relaxed text-foreground/90">{n.text}</p>
            </div>
          </div>
        ))
      )}
      <textarea
        placeholder={`Add a note for ${rep} and the team…`}
        className="w-full resize-none rounded-xl border border-border bg-card px-3 py-2 text-[12.5px] text-foreground placeholder:text-muted-foreground focus:border-ai/40 focus:outline-none focus:ring-1 focus:ring-ai/30"
        rows={3}
      />
    </div>
  );
}

function FilesTab() {
  return (
    <div className="rounded-xl border border-dashed border-border bg-card/50 p-6 text-center">
      <Paperclip className="mx-auto h-4 w-4 text-muted-foreground" />
      <p className="mt-2 text-[12px] text-muted-foreground">
        No files yet. Drop a doc or image to attach.
      </p>
      <button className="mt-2 inline-flex items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1 text-[11.5px] font-medium text-foreground transition-colors hover:bg-muted">
        Browse files
      </button>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="mt-0.5 truncate text-[12.5px] font-medium text-foreground">{value}</div>
    </div>
  );
}

function OpenCommButton({
  mode,
  variant,
  children,
}: {
  mode: "text" | "email";
  variant: "primary" | "secondary";
  children: React.ReactNode;
}) {
  const { setComm } = useCustomerDrawer();
  const cls =
    variant === "primary"
      ? "inline-flex items-center gap-1.5 rounded-md bg-ai px-2.5 py-1 text-[11.5px] font-semibold text-ai-foreground transition-opacity hover:opacity-95"
      : "inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-[11.5px] font-medium text-foreground transition-colors hover:bg-muted";
  return (
    <button onClick={() => setComm(mode)} className={cls}>
      {children}
    </button>
  );
}

/* ---------- Helpers ---------- */

function confidenceLabel(c: Customer): string {
  if (c.sentimentScore === null) return "Pending sentiment";
  if (c.sentimentScore >= 4) return "Positive outlook";
  if (c.sentimentScore >= 3) return "Watch closely";
  return "Recovery needed";
}

function buildSummaryShort(c: Customer): string {
  const first = c.name.split(" ")[0];
  if (c.status === "at-risk") {
    return `${first} flagged at risk after ${c.sentimentScore ?? "low"}/5 feedback on the ${c.vehicle}.`;
  }
  if (c.status === "completed") {
    return `${first} completed the sequence with ${c.sentimentScore}/5 on the ${c.vehicle}.`;
  }
  if (c.status === "resolved") {
    return `${first}'s case was resolved after a ${c.sentimentScore}/5 follow-up on the ${c.vehicle}.`;
  }
  return `${first} is active in the post-sale sequence for the ${c.vehicle}.`;
}

function buildSummaryFull(c: Customer): string {
  const next = c.sequence.find((s) => s.status === "waiting");
  const base = buildSummaryShort(c);
  if (next) return `${base} Next AI touch: ${next.label} scheduled in ${next.countdown ?? "soon"}.`;
  if (c.feedback)
    return `${base} Feedback: "${c.feedback.slice(0, 120)}${c.feedback.length > 120 ? "…" : ""}"`;
  return base;
}

function buildDraftReply(c: Customer): string {
  const first = c.name.split(" ")[0];
  if (c.sentimentScore !== null && c.sentimentScore <= 2) {
    return `Hi ${first}, this is ${c.salesperson} — I saw your feedback on the ${c.vehicle} and I'm truly sorry. Can I give you a call today to make this right?`;
  }
  if (c.sentimentScore !== null && c.sentimentScore >= 4) {
    return `Hi ${first}! So glad you're loving the ${c.vehicle}. Would you mind sharing your experience on Google Reviews? It really helps us. — ${c.salesperson}`;
  }
  return `Hi ${first}, ${c.salesperson} here — just checking in on the new ${c.vehicle}. How's everything going?`;
}

function recommendedMove(c: Customer): string {
  if (c.status === "at-risk") return "Call customer and offer recovery plan";
  if (c.status === "completed") return "Request a Google review";
  if (c.status === "resolved") return "Send 30-day satisfaction check";
  return "Continue post-sale sequence";
}

function currentStepLabel(c: Customer): string {
  const next = c.sequence.find((s) => s.status === "waiting");
  if (next) return `${next.label} (in ${next.countdown ?? "soon"})`;
  const last = [...c.sequence].reverse().find((s) => s.status === "completed");
  return last ? `Completed ${last.label}` : "—";
}

function relTime(iso: string): string {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const diff = now - then;
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

function AIActionRow({
  nextAI,
  cancelled,
  onCancel,
}: {
  nextAI: ReturnType<typeof getNextAIAction>;
  cancelled: boolean;
  onCancel: () => void;
}) {
  const { setComm } = useCustomerDrawer();
  if (!nextAI) return null;
  return (
    <NextAIActionCard
      nextAI={nextAI}
      cancelled={cancelled}
      onEdit={() => {
        setComm(nextAI.channelType === "Email" ? "email" : "text");
        toast.message("Opened draft for editing");
      }}
      onSendNow={() => {
        setComm(nextAI.channelType === "Email" ? "email" : "text");
        toast.success(`Sending ${nextAI.channelType} now`);
      }}
      onCancel={onCancel}
    />
  );
}
