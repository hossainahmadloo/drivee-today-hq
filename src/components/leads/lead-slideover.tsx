import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import {
  Send,
  Calendar,
  Phone,
  Sparkles,
  MessageSquare,
  Car,
  StickyNote,
  Paperclip,
  Clock,
  Copy,
  Check,
  ChevronRight,
  Users,
  Wand2,
  TrendingUp,
  Mail,
  ChevronDown,
  ChevronUp,
  Flame,
  Hourglass,
  AlertTriangle,
  CheckCircle2,
  Plus,
  ArrowRight,
  FileText,
  Eye,
  CheckSquare,
  User,
  Tag,
  DollarSign,
} from "lucide-react";
import type { Lead } from "@/lib/leads-data";
import { leads as allLeads } from "@/lib/leads-data";
import { LogSaleSheet } from "@/components/sold/log-sale-sheet";
import { CheckCircle2 as CheckCircle2Icon } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { ScorePill } from "./score-pill";
import { DriveeBot } from "@/components/drivee-bot";
import {
  CustomerDrawerShell,
  CustomerDrawerHeader,
  CommunicationWorkspace,
  useCustomerDrawer,
  type ThreadMsg,
  type CustomerCtx,
} from "@/components/customer-drawer/customer-drawer";

const tabs = ["Timeline", "Vehicle", "Notes", "Files", "Related"] as const;
type Tab = (typeof tabs)[number];

export function LeadSlideover({ lead, onClose }: { lead: Lead | null; onClose: () => void }) {
  const [tab, setTab] = useState<Tab>("Timeline");
  const [logSaleOpen, setLogSaleOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [scoreOpen, setScoreOpen] = useState(false);

  const draftReply = lead ? buildDraftReply(lead) : "";

  const customer: CustomerCtx = useMemo(() => {
    if (!lead) return { name: "", phone: "", email: "", initials: "" };
    const tail = lead.id.replace(/\D/g, "").slice(-4).padStart(4, "0");
    return {
      name: lead.customer,
      phone: `(415) 555-${tail}`,
      email: `${lead.customer.toLowerCase().replace(/[^a-z]+/g, ".")}@email.com`,
      initials: lead.initials,
      rep: lead.rep,
      repInitials: lead.rep
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join(""),
    };
  }, [lead?.id]);

  const thread: ThreadMsg[] = useMemo(() => {
    if (!lead) return [];
    const first = lead.customer.split(" ")[0];
    return [
      {
        id: "t1",
        from: "rep",
        channel: "SMS",
        text: `Hi ${first} — ${lead.rep.split(" ")[0]} here, following up on your ${lead.vehicle}.`,
        rel: "2 days ago",
      },
      {
        id: "t2",
        from: "customer",
        channel: "SMS",
        text: `${lead.lastActivity}`,
        rel: lead.lastActivityRel,
      },
    ];
  }, [lead?.id]);

  function copyDraft() {
    navigator.clipboard?.writeText(draftReply);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  if (!lead) {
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

  const aiTextDraft = draftReply;
  const aiEmailSubject = `Your ${lead.vehicle} — quick update`;
  const aiEmailBody = `Hi ${lead.customer.split(" ")[0]},\n\n${draftReply}\n\n— ${lead.rep}`;

  // Decide whether the recommended next move actually needs a customer message.
  const recommendsReply = needsCommunication(lead.nextAction);
  // Short, scannable conversation summary (one-liner for collapsed state).
  const summaryShort = buildSummaryShort(lead);
  const summaryFull = buildSummaryFull(lead);

  return (
    <CustomerDrawerShell
      open={!!lead}
      onClose={onClose}
      customer={customer}
      width={600}
      commWidth={920}
      workspace={(mode) => (
        <CommunicationWorkspace
          mode={mode}
          thread={thread}
          aiTextDraft={aiTextDraft}
          aiEmailSubject={aiEmailSubject}
          aiEmailBody={aiEmailBody}
          onClose={onClose}
          contextPanel={<LeadContextCards lead={lead} />}
        />
      )}
    >
      <CustomerDrawerHeader
        meta={{
          primary: lead.id,
          items: [
            <span key="src">{lead.source}</span>,
            <span key="act">Active {lead.lastActivityRel}</span>,
            <span key="cr">Created {lead.createdAt}</span>,
          ],
        }}
        belowMeta={<LeadContextCards lead={lead} />}
        onOpenExternal={() => undefined}
        onClose={onClose}
      />

      {/* Body — scrollable working area */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {/* Drivee · conversation summary — intelligence hero */}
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
              <span>Drivee · conversation summary</span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-background/60 px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground ring-1 ring-inset ring-border">
              <Sparkles className="h-2.5 w-2.5 text-ai" />
              {confidenceLabel(lead.score)} confidence
            </span>
          </div>

          {/* 1. What's happening — the summary line */}
          <button
            onClick={() => setSummaryOpen((v) => !v)}
            aria-expanded={summaryOpen}
            className="group mt-2 flex w-full items-start justify-between gap-2 text-left"
          >
            <p className="text-[13px] leading-snug text-foreground/90">{summaryShort}</p>
            {summaryOpen ? (
              <ChevronUp className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            ) : (
              <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-y-0.5" />
            )}
          </button>
          {summaryOpen && (
            <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground animate-in fade-in slide-in-from-top-1 duration-200">
              {summaryFull}
            </p>
          )}

          {/* 2. Recommended next move */}
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-ai/20 bg-background/60 p-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ai/15 text-ai">
              <ArrowRight className="h-3 w-3" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-ai">
                Recommended next move
              </div>
              <div className="mt-0.5 text-[13px] font-semibold text-foreground">
                {lead.nextAction}
              </div>
            </div>
          </div>

          {/* 3. Suggested reply — only when communication is actually needed */}
          {recommendsReply && (
            <div className="mt-3 rounded-xl border border-ai/25 bg-background/60 p-3">
              <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider">
                <span className="flex items-center gap-1 text-ai">
                  <Wand2 className="h-2.5 w-2.5" /> Suggested reply
                </span>
                <span className="text-muted-foreground">via {lead.channel}</span>
              </div>
              <p className="text-[12.5px] leading-relaxed text-foreground/90">{draftReply}</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <OpenCommButton mode="text" variant="primary">
                  <Send className="h-3 w-3" /> Send now
                </OpenCommButton>
                <OpenCommButton mode="text" variant="secondary">
                  Edit & send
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

        {/* Open tasks — broader action list (top recommendation excluded to avoid duplication) */}
        <OpenTasksCard lead={lead} />

        {/* Score breakdown — compact */}
        <section className="mt-4 rounded-xl border border-border bg-card p-3 shadow-soft">
          <button
            onClick={() => setScoreOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-3 text-left"
            aria-expanded={scoreOpen}
          >
            <div className="flex items-center gap-2.5">
              <ScorePill score={lead.score} size="sm" />
              <div className="min-w-0">
                <div className="text-[12px] font-semibold text-foreground">
                  {confidenceLabel(lead.score)} intent · {lead.score}/100
                </div>
                <div className="text-[10.5px] text-muted-foreground">
                  Top driver: {lead.scoreReasons[0]}
                </div>
              </div>
            </div>
            {scoreOpen ? (
              <ChevronUp className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            )}
          </button>

          {/* Compact top-driver chips (always visible) */}
          <div className="mt-2 flex flex-wrap gap-1">
            {lead.scoreBreakdown.slice(0, 4).map((b) => {
              const negative = b.weight < 0;
              return (
                <span
                  key={b.label}
                  className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10.5px] font-medium ring-1 ring-inset ${
                    negative
                      ? "bg-destructive/10 text-destructive ring-destructive/20"
                      : "bg-muted text-foreground/80 ring-border"
                  }`}
                >
                  {b.label}
                  <span className="num font-semibold">
                    {b.weight > 0 ? "+" : ""}
                    {b.weight}
                  </span>
                </span>
              );
            })}
          </div>

          {scoreOpen && (
            <div className="mt-3 space-y-2 border-t border-border pt-3 animate-in fade-in slide-in-from-top-1 duration-200">
              {lead.scoreBreakdown.map((b) => {
                const negative = b.weight < 0;
                const max = Math.max(...lead.scoreBreakdown.map((x) => Math.abs(x.weight)));
                const pct = (Math.abs(b.weight) / max) * 100;
                return (
                  <div key={b.label} className="space-y-1">
                    <div className="flex items-center justify-between text-[11.5px]">
                      <span className="text-foreground/90">{b.label}</span>
                      <span
                        className={`num font-semibold ${
                          negative ? "text-destructive" : "text-foreground"
                        }`}
                      >
                        {b.weight > 0 ? "+" : ""}
                        {b.weight}
                      </span>
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className={`h-full rounded-full ${negative ? "bg-destructive/70" : "bg-ai"}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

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
                    layoutId="lead-tab"
                    className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-foreground"
                  />
                )}
              </button>
            ))}
          </div>

          <div className="py-4">
            {tab === "Timeline" && <TimelineTab lead={lead} />}
            {tab === "Vehicle" && <VehicleTab lead={lead} />}
            {tab === "Notes" && <NotesTab lead={lead} />}
            {tab === "Files" && <FilesTab />}
            {tab === "Related" && <RelatedTab lead={lead} />}
          </div>
        </div>

        {/* Lower context — topic cards */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <ContextCard icon={User} label="Assigned rep" value={lead.rep} />
          <ContextCard icon={Tag} label="Stage" value={lead.status} />
          <ContextCard icon={TrendingUp} label="Source" value={lead.source} />
          <ContextCard
            icon={lead.channel === "SMS" ? MessageSquare : lead.channel === "Email" ? Mail : Phone}
            label="Preferred channel"
            value={lead.channel}
          />
          <ContextCard icon={Clock} label="Last activity" value={lead.lastActivityRel} />
          <ContextCard icon={Calendar} label="Created" value={lead.createdAt} />
          <ContextCard
            icon={DollarSign}
            label="Budget"
            value={`$${lead.budget.toLocaleString()}`}
            className="col-span-2"
          />
        </div>

        <div className="mt-4 flex justify-end">
          <button
            onClick={() => setLogSaleOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-success/30 bg-success/10 px-3 py-1.5 text-[12.5px] font-semibold text-success transition-colors hover:bg-success/15"
          >
            <CheckCircle2Icon className="h-3.5 w-3.5" /> Mark as sold
          </button>
        </div>
      </div>
      <LogSaleSheet
        open={logSaleOpen}
        onOpenChange={setLogSaleOpen}
        prefill={{
          customer: { name: lead.customer, phone: lead.phone ?? "", email: lead.email ?? "" },
          vehicle: parseVehicleString(lead.vehicle),
          sourceLeadId: lead.id,
          enteredVia: "auto",
        }}
      />
    </CustomerDrawerShell>
  );
}

function LeadContextCards({ lead }: { lead: Lead }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="rounded-lg border border-border bg-card p-2.5 shadow-soft">
        <div className="text-[9.5px] font-semibold uppercase tracking-wider text-muted-foreground">
          Lead score
        </div>
        <div className="mt-1 flex items-center gap-1.5">
          <ScorePill score={lead.score} size="sm" />
          <span className="num text-[12px] font-semibold text-foreground">{lead.score}/100</span>
        </div>
      </div>
      <div className="rounded-lg border border-border bg-card p-2.5 shadow-soft">
        <div className="text-[9.5px] font-semibold uppercase tracking-wider text-muted-foreground">
          Vehicle
        </div>
        <div className="mt-1 truncate text-[12px] font-semibold text-foreground">{lead.vehicle}</div>
        <div className="truncate text-[10.5px] text-muted-foreground">{lead.source}</div>
      </div>
      <div className="rounded-lg border border-border bg-card p-2.5 shadow-soft">
        <div className="text-[9.5px] font-semibold uppercase tracking-wider text-muted-foreground">
          Best contact
        </div>
        <div className="mt-1 flex items-center gap-1.5">
          {lead.bestContactMethod === "call" && (
            <>
              <Phone className="h-3.5 w-3.5 text-ai" />
              <span className="text-[12px] font-semibold text-foreground">Call</span>
            </>
          )}
          {lead.bestContactMethod === "text" && (
            <>
              <MessageSquare className="h-3.5 w-3.5 text-ai" />
              <span className="text-[12px] font-semibold text-foreground">Text</span>
            </>
          )}
          {lead.bestContactMethod === "email" && (
            <>
              <Mail className="h-3.5 w-3.5 text-ai" />
              <span className="text-[12px] font-semibold text-foreground">Email</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ContextCard({
  icon: Icon,
  label,
  value,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div
      className={`flex items-start gap-3 rounded-xl border border-border bg-card p-3 shadow-soft ${className ?? ""}`}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </div>
        <div className="mt-0.5 truncate text-[13px] font-semibold text-foreground">{value}</div>
      </div>
    </div>
  );
}

function parseVehicleString(s: string) {
  const m = s.match(/^(\d{4})\s+(\S+)\s+(.*)$/);
  if (!m) return { year: new Date().getFullYear(), make: "", model: s, condition: "used" as const };
  return { year: Number(m[1]), make: m[2], model: m[3], condition: "used" as const };
}

function OpenTasksCard({ lead }: { lead: Lead }) {
  const { setComm } = useCustomerDrawer();
  const allTasks = buildOpenTasks(lead);
  // De-dupe: top recommendation already lives in the conversation summary card.
  const filtered = allTasks.filter((t) => t.title !== lead.nextAction);
  // Sort by urgency: overdue → high → medium → low
  const priorityRank = { high: 0, medium: 1, low: 2 } as const;
  const tasks = [...filtered].sort((a, b) => {
    if (!!b.overdue !== !!a.overdue) return b.overdue ? 1 : -1;
    return priorityRank[a.priority] - priorityRank[b.priority];
  });
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? tasks : tasks.slice(0, 3);
  const priorityMeta = {
    high: { icon: Flame, label: "High", tone: "text-destructive" },
    medium: { icon: Hourglass, label: "Medium", tone: "text-warning" },
    low: { icon: CheckCircle2, label: "Low", tone: "text-muted-foreground" },
  } as const;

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
          {tasks.length > 3 && (
            <button
              onClick={() => setShowAll((v) => !v)}
              className="text-[10.5px] font-medium text-ai hover:underline"
            >
              {showAll ? "Show less" : `View all (${tasks.length})`}
            </button>
          )}
          <button className="inline-flex items-center gap-0.5 text-[11px] font-medium text-ai hover:underline">
            <Plus className="h-3 w-3" /> Add
          </button>
        </div>
      </div>
      {tasks.length === 0 ? (
        <div className="rounded-lg bg-success/10 px-3 py-2.5 text-[12px] text-success">
          Caught up — only the recommended next move is pending.
        </div>
      ) : (
        <ul className="space-y-1.5">
          {visible.map((t) => {
            const Pri = priorityMeta[t.priority];
            const TypeIcon = t.draft
              ? MessageSquare
              : t.title.toLowerCase().includes("file") || t.title.toLowerCase().includes("attach")
                ? FileText
                : t.title.toLowerCase().includes("review")
                  ? Eye
                  : CheckSquare;
            return (
              <li
                key={t.id}
                onClick={() => {
                  // Row-level click → open task page (mock)
                  console.info("Open task page", t.id);
                }}
                className="group flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-border bg-background/40 px-3 py-1.5 transition-colors hover:border-foreground/20 hover:bg-background/80"
              >
                <div className="flex min-w-0 items-start gap-2">
                  <TypeIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-medium leading-snug text-foreground">
                      {t.title}
                    </p>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[10px]">
                      <span
                        className={`inline-flex items-center gap-0.5 font-semibold uppercase tracking-wide ${Pri.tone}`}
                      >
                        <Pri.icon className={`h-2.5 w-2.5 ${Pri.tone}`} />
                        {Pri.label}
                      </span>
                      <span className="text-muted-foreground">·</span>
                      {t.overdue ? (
                        <StatusBadge tone="critical">
                          <AlertTriangle className="h-2.5 w-2.5" /> Overdue
                        </StatusBadge>
                      ) : (
                        <StatusBadge tone="neutral">{t.due}</StatusBadge>
                      )}
                    </div>
                  </div>
                </div>
                <div
                  className="flex shrink-0 items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  {t.draft ? (
                    <button
                      onClick={() => setComm("text")}
                      className="inline-flex items-center gap-1 rounded-md bg-ai px-2 py-1 text-[11px] font-semibold text-ai-foreground transition-opacity hover:opacity-90"
                    >
                      <Send className="h-3 w-3" /> Reply
                    </button>
                  ) : (
                    <button className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted">
                      <CheckSquare className="h-3 w-3" /> Mark done
                    </button>
                  )}
                  <button
                    onClick={() => console.info("Open task page", t.id)}
                    title="Open task"
                    aria-label="Open task"
                    className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

type OpenTask = {
  id: string;
  title: string;
  priority: "high" | "medium" | "low";
  due: string;
  overdue?: boolean;
  draft?: string;
};

function buildOpenTasks(lead: Lead): OpenTask[] {
  const first = lead.customer.split(" ")[0];
  const out: OpenTask[] = [];
  out.push({
    id: "t1",
    title: lead.nextAction,
    priority: "high",
    due: "Today",
    overdue: lead.score >= 85,
    draft: `Hi ${first}, quick follow-up on your ${lead.vehicle} — want me to lock something in today?`,
  });
  if (lead.tradeIn) {
    out.push({
      id: "t2",
      title: "Confirm trade-in appraisal with customer",
      priority: "medium",
      due: "Tomorrow",
      draft: `Hi ${first}, your trade appraisal is back — want to walk through the numbers?`,
    });
  }
  out.push({
    id: "t3",
    title: "Attach finance pre-qual to file",
    priority: "low",
    due: "This week",
  });
  return out;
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

function TimelineTab({ lead }: { lead: Lead }) {
  type Tone = "customer" | "ai" | "system";
  const events: {
    icon: typeof MessageSquare;
    title: string;
    detail?: string;
    time: string;
    tone: Tone;
    cta?: string;
  }[] = [
    {
      icon: MessageSquare,
      title: `${lead.customer.split(" ")[0]} replied`,
      detail: lead.lastActivity,
      time: lead.lastActivityRel,
      tone: "customer",
      cta: "View conversation",
    },
    {
      icon: Calendar,
      title: "Customer viewed availability",
      detail: "Browsed test-drive slots for this week",
      time: "2 days ago",
      tone: "customer",
      cta: "View details",
    },
    {
      icon: Sparkles,
      title: `Drivee re-ranked to ${lead.score}`,
      detail: lead.scoreReasons[0],
      time: "Just now",
      tone: "ai",
      cta: "View why",
    },
    {
      icon: TrendingUp,
      title: `Lead created from ${lead.source}`,
      detail: `Initial budget signal $${(lead.budget / 1000).toFixed(0)}k`,
      time: lead.createdAt,
      tone: "system",
    },
  ];
  return (
    <ol className="relative space-y-3 before:absolute before:left-[11px] before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-border">
      {events.map((e, i) => {
        const isCustomer = e.tone === "customer";
        const isSystem = e.tone === "system";
        return (
          <li key={i} className={`relative flex gap-3 ${isSystem ? "opacity-65" : ""}`}>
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
              <div className="mt-1 flex items-center gap-2 text-[10.5px] text-muted-foreground/80">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-2.5 w-2.5" /> {e.time}
                </span>
                {e.cta && <button className="font-medium text-ai hover:underline">{e.cta}</button>}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function VehicleTab({ lead }: { lead: Lead }) {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-border bg-card p-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-muted to-accent text-foreground">
            <Car className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold text-foreground">{lead.vehicle}</div>
            <div className="text-[11.5px] text-muted-foreground">
              {lead.trim ? `${lead.trim} · ` : ""}target ${lead.budget.toLocaleString()}
            </div>
            <div className="mt-2 flex flex-wrap gap-1">
              {["Inventory match", "In stock × 3", "1 in transit"].map((c) => (
                <span
                  key={c}
                  className="rounded-full bg-muted px-1.5 py-0.5 text-[10.5px] font-medium text-foreground ring-1 ring-inset ring-border"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      {lead.tradeIn && (
        <div className="rounded-xl border border-border bg-card p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Trade-in mentioned
          </div>
          <div className="mt-1 text-[13px] font-medium text-foreground">{lead.tradeIn.vehicle}</div>
          <div className="text-[11.5px] text-muted-foreground">
            Appraised ${lead.tradeIn.appraised.toLocaleString()}
          </div>
        </div>
      )}
    </div>
  );
}

function NotesTab({ lead }: { lead: Lead }) {
  return (
    <div className="space-y-2">
      <div className="flex items-start gap-2 rounded-xl border border-border bg-card p-3">
        <StickyNote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        <div className="min-w-0">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Latest note · {lead.rep}
          </div>
          <p className="mt-1 text-[12.5px] leading-relaxed text-foreground/90">
            {lead.notes ?? "No notes yet — add context for the team."}
          </p>
        </div>
      </div>
      <textarea
        placeholder="Add a note for the team…"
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

function RelatedTab({ lead }: { lead: Lead }) {
  // Find a few related leads — same vehicle family or shared segment
  const related = allLeads
    .filter(
      (l) =>
        l.id !== lead.id &&
        (l.vehicle.split(" ")[1] === lead.vehicle.split(" ")[1] ||
          l.segments.some((s) => lead.segments.includes(s))),
    )
    .slice(0, 4);

  if (related.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card/50 p-6 text-center text-[12px] text-muted-foreground">
        No related leads found.
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        <Users className="h-3 w-3" />
        Related leads · same vehicle or segment
      </div>
      {related.map((r) => (
        <button
          key={r.id}
          className="flex w-full items-center gap-3 rounded-xl border border-border bg-card p-2.5 text-left transition-all hover:-translate-y-px hover:border-foreground/15 hover:shadow-soft"
        >
          <ScorePill score={r.score} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[12.5px] font-semibold text-foreground">{r.customer}</div>
            <div className="truncate text-[11px] text-muted-foreground">
              {r.vehicle} · {r.status}
            </div>
          </div>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
      ))}
    </div>
  );
}

// — Helpers —

function confidenceLabel(score: number) {
  if (score >= 85) return "High";
  if (score >= 70) return "Medium";
  if (score >= 50) return "Low";
  return "Very low";
}

function buildRationale(lead: Lead) {
  const top = lead.scoreReasons.slice(0, 3).join(" · ");
  return `${top}. Drivee recommends moving on this within the next 2 hours to maximize close odds.`;
}

function buildDraftReply(lead: Lead) {
  const first = lead.customer.split(" ")[0];
  return `Hi ${first}, this is ${lead.rep.split(" ")[0]} at the dealership — your ${lead.vehicle} is ready when you are. Want me to hold a slot tonight at 6:00 PM for a quick test drive? Reply YES and I'll lock it in.`;
}

function buildSummaryShort(lead: Lead) {
  const first = lead.customer.split(" ")[0];
  const trade = lead.tradeIn ? " Trade-in already submitted." : "";
  return `${first} is ${lead.status.toLowerCase()} on the ${lead.vehicle} via ${lead.channel}.${trade}`;
}

function buildSummaryFull(lead: Lead) {
  const top = lead.scoreReasons.slice(0, 3).join(" · ");
  return `${buildSummaryShort(lead)} Signals: ${top}. Drivee recommends moving within the next 2 hours to maximize close odds.`;
}

/** Rough heuristic — does the recommended next move require sending a message? */
function needsCommunication(action: string) {
  const a = action.toLowerCase();
  return /\b(reply|text|email|message|send|reach out|follow[- ]?up|confirm|ask|invite|nudge|respond)\b/.test(
    a,
  );
}
