import { motion } from "framer-motion";
import { useMemo } from "react";
import { toast } from "sonner";
import {
  Sparkles,
  Clock,
  Car,
  CheckCircle2,
  ShieldAlert,
  MessageSquare,
  Phone,
  Calendar,
  Trophy,
  ArrowRight,
  RotateCcw,
  CalendarClock,
  CircleDashed,
  AlertTriangle,
  XCircle,
} from "lucide-react";
import type { Appointment, ApptStage } from "@/lib/appointments-data";
import { dayLabel } from "@/lib/appointments-data";
import { ShowProbability, showTone } from "./show-probability";
import { DriveeBot } from "@/components/drivee-bot";
import { EntityTasksSection } from "@/components/tasks/entity-tasks-section";
import {
  CustomerDrawerShell,
  CustomerDrawerHeader,
  CommunicationWorkspace,
  useCustomerDrawer,
  type ThreadMsg,
  type CustomerCtx,
} from "@/components/customer-drawer/customer-drawer";

const statusOptions: {
  key: ApptStage;
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
  activeTone: string;
}[] = [
  {
    key: "Not confirmed",
    icon: CircleDashed,
    tone: "border-border bg-transparent text-muted-foreground hover:bg-muted",
    activeTone: "bg-foreground text-background border-foreground ring-2 ring-foreground/20",
  },
  {
    key: "Confirmed",
    icon: CheckCircle2,
    tone: "border-success/40 bg-transparent text-success hover:bg-success/10",
    activeTone: "bg-success text-success-foreground border-success ring-2 ring-success/30",
  },
  {
    key: "At Risk",
    icon: AlertTriangle,
    tone: "border-destructive/30 bg-transparent text-destructive hover:bg-destructive/10",
    activeTone:
      "bg-destructive text-destructive-foreground border-destructive ring-2 ring-destructive/30",
  },
  {
    key: "Showed",
    icon: Trophy,
    tone: "border-ai/30 bg-transparent text-ai hover:bg-ai/10",
    activeTone: "bg-ai text-ai-foreground border-ai ring-2 ring-ai/30",
  },
  {
    key: "No-Show",
    icon: XCircle,
    tone: "border-warning/30 bg-transparent text-warning hover:bg-warning/10",
    activeTone: "bg-warning text-warning-foreground border-warning ring-2 ring-warning/30",
  },
];

export function AppointmentSlideover({
  appt,
  onClose,
  onIntervene,
  onStatusChange,
}: {
  appt: Appointment | null;
  onClose: () => void;
  onIntervene: (id: string) => void;
  onStatusChange?: (id: string, stage: ApptStage) => void;
}) {
  const customer: CustomerCtx = useMemo(() => {
    if (!appt) return { name: "", phone: "", email: "", initials: "" };
    const tail = appt.id.replace(/\D/g, "").slice(-4).padStart(4, "0");
    return {
      name: appt.customer,
      phone: `(415) 555-${tail}`,
      email: `${appt.customer.toLowerCase().replace(/[^a-z]+/g, ".")}@email.com`,
      initials: appt.initials,
      rep: appt.rep,
      repInitials: appt.repInitials,
    };
  }, [appt?.id]);

  // Build a deterministic mock thread per appointment so the workspace feels real
  const thread = useMemo<ThreadMsg[]>(() => {
    if (!appt) return [];
    const first = appt.customer.split(" ")[0];
    const base: ThreadMsg[] = [
      {
        id: "t1",
        from: "rep",
        channel: "SMS",
        text: `Hi ${first} — this is ${appt.rep} at the dealership. Got you booked for the ${appt.purpose.toLowerCase()} on the ${appt.vehicle}. Anything I can prep ahead of time?`,
        rel: "3 days ago",
      },
      {
        id: "t2",
        from: "customer",
        channel: "SMS",
        text: `Sounds good. Will the ${appt.vehicle.split(" ").slice(-2).join(" ")} actually be on the lot?`,
        rel: "3 days ago",
      },
      {
        id: "t3",
        from: "ai",
        channel: "SMS",
        text: `Yes — we're holding it for your visit at ${appt.time}. I'll send a reminder the morning of with directions. Reply STOP to opt out.`,
        rel: "2 days ago",
      },
    ];
    if (appt.lastMessage) {
      base.push({
        id: "t4",
        from: appt.lastMessage.from,
        channel: "SMS",
        text: appt.lastMessage.text,
        rel: appt.lastMessage.rel,
      });
    } else if (appt.stage === "At Risk") {
      base.push({
        id: "t4",
        from: "rep",
        channel: "SMS",
        text: `Hey ${first} — quick check, are we still on for ${appt.time}?`,
        rel: "18 hr ago",
      });
    } else if (appt.stage === "No-Show") {
      base.push({
        id: "t4",
        from: "ai",
        channel: "SMS",
        text: `Hey ${first}, sorry we missed you ${appt.noShowAt ? "on " + appt.noShowAt.split("·")[0].trim() : "earlier"}. Want me to find a better time this week? I can offer a couple evening slots.`,
        rel: appt.recoveryAttempts?.[appt.recoveryAttempts.length - 1]?.rel ?? "1 hr ago",
      });
    }
    return base;
  }, [appt?.id]);

  const aiTextDraft = useMemo(() => {
    if (!appt) return "";
    const first = appt.customer.split(" ")[0];
    if (appt.stage === "No-Show") {
      return `Hey ${first} — totally understand things come up. I have two slots open this week if you'd still like to see the ${appt.vehicle}: Wed 6 PM or Sat 11 AM. Either work?`;
    }
    if (appt.stage === "At Risk") {
      return `Hi ${first}, just confirming you're still good for ${appt.time} today on the ${appt.vehicle}. Reply YES to lock it in or RESCHED to move it — whatever's easier.`;
    }
    return `Hi ${first} — quick reminder of your ${appt.purpose.toLowerCase()} today at ${appt.time}. The ${appt.vehicle} is prepped and ready. Reply YES to confirm or RESCHED to move it.`;
  }, [appt?.id]);

  const aiEmailSubject = appt
    ? `Your ${appt.time} ${appt.purpose.toLowerCase()} — ${appt.vehicle}`
    : "";
  const aiEmailBody = appt
    ? `Hi ${appt.customer.split(" ")[0]},\n\nLooking forward to seeing you ${dayLabel(appt.dayOffset).toLowerCase()} at ${appt.time} for your ${appt.purpose.toLowerCase()} on the ${appt.vehicle}. ${appt.rep} will meet you at the front desk.\n\nReply to this email if anything changes — happy to make it easy.\n\n— ${appt.rep}`
    : "";

  const tone = appt ? showTone(appt.showProbability) : null;

  const stageBadge = appt
    ? {
        label: appt.stage,
        tone:
          appt.stage === "At Risk"
            ? ("destructive" as const)
            : appt.stage === "Confirmed"
              ? ("success" as const)
              : appt.stage === "No-Show"
                ? ("warning" as const)
                : ("neutral" as const),
      }
    : undefined;

  return (
    <CustomerDrawerShell
      open={!!appt}
      onClose={onClose}
      customer={customer}
      width={600}
      commWidth={920}
      workspace={(mode) =>
        appt && (
          <CommunicationWorkspace
            mode={mode}
            thread={thread}
            aiTextDraft={aiTextDraft}
            aiEmailSubject={aiEmailSubject}
            aiEmailBody={aiEmailBody}
            onClose={onClose}
            contextPanel={
              <>
                <div className="rounded-lg border border-border bg-card p-3 shadow-soft">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Appointment
                  </div>
                  <div className="mt-1.5 text-[12.5px] font-semibold text-foreground">
                    {appt.time} · {dayLabel(appt.dayOffset)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    {appt.purpose} · {appt.durationMin} min
                  </div>
                  <div className="mt-2 flex items-center gap-1.5 text-[11.5px] text-foreground/85">
                    <Car className="h-3 w-3 text-muted-foreground" />
                    <span className="truncate">{appt.vehicle}</span>
                  </div>
                </div>
              </>
            }
          />
        )
      }
      footer={
        appt && (
          <StatusFooter
            appt={appt}
            onStatusChange={(stage) => {
              onStatusChange?.(appt.id, stage);
              toast.success(`Status updated · ${stage}`);
            }}
          />
        )
      }
    >
      {appt && (
        <>
          <CustomerDrawerHeader
            badge={stageBadge}
            meta={{
              primary: appt.id,
              items: [
                <span key="time" className="flex items-center gap-1">
                  <Clock className="h-2.5 w-2.5" />
                  <span className="num">{appt.time}</span>
                </span>,
                <span key="day">{dayLabel(appt.dayOffset)}</span>,
                <span key="purpose">{appt.purpose}</span>,
              ],
            }}
            onOpenExternal={() => undefined}
            onClose={onClose}
          />
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
            {/* No-Show recovery hero */}
            {appt.stage === "No-Show" && (
              <section className="relative rounded-2xl border border-border bg-card p-5 shadow-soft">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-warning">
                    <RotateCcw className="h-3 w-3" /> Recovery in progress
                  </span>
                  <span className="num text-[10.5px] font-semibold text-warning">
                    Missed {appt.noShowAt ?? "recently"}
                  </span>
                </div>
                {appt.noShowReason && (
                  <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/85">
                    {appt.noShowReason}
                  </p>
                )}
                {appt.recoveryRecommendation && (
                  <div className="mt-3 flex items-start gap-2 rounded-lg border border-ai/20 bg-ai-soft/40 px-3 py-2">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ai" />
                    <div className="min-w-0">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-ai">
                        Drivee recommends
                      </div>
                      <p className="mt-0.5 text-[12.5px] leading-relaxed text-foreground/90">
                        {appt.recoveryRecommendation}
                      </p>
                    </div>
                  </div>
                )}
                {appt.recoveryStatus && (
                  <div className="mt-3 flex items-center gap-2 rounded-md bg-muted/40 px-2.5 py-1.5 text-[11.5px] font-medium text-warning">
                    <RotateCcw className="h-3 w-3" />
                    <span>{appt.recoveryStatus}</span>
                    {appt.recoveryValue && (
                      <span className="ml-auto text-muted-foreground">
                        ≈ ${(appt.recoveryValue / 1000).toFixed(0)}K recoverable
                      </span>
                    )}
                  </div>
                )}
                {appt.recoveryAttempts && appt.recoveryAttempts.length > 0 && (
                  <div className="mt-3">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Attempts
                    </div>
                    <ul className="mt-1.5 space-y-1.5">
                      {appt.recoveryAttempts.map((r, i) => (
                        <li key={i} className="flex items-start gap-2 text-[11.5px]">
                          <span
                            className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold ${
                              r.by === "AI"
                                ? "bg-ai-soft text-ai ring-1 ring-inset ring-ai/25"
                                : "bg-muted text-foreground ring-1 ring-inset ring-border"
                            }`}
                          >
                            {r.by === "AI" ? "AI" : "R"}
                          </span>
                          <span className="flex-1 text-foreground/85">{r.label}</span>
                          <span className="text-muted-foreground">{r.rel}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  <OpenTextBtn>
                    <MessageSquare className="h-3 w-3" /> Send recovery
                  </OpenTextBtn>
                  <button
                    onClick={() => onIntervene(appt.id)}
                    className="inline-flex items-center justify-center gap-1 rounded-md border border-border bg-card px-2 py-1.5 text-[11px] font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <Phone className="h-3 w-3" /> AI call
                  </button>
                  <button
                    onClick={() =>
                      toast.success(`Reschedule offer sent to ${appt.customer}`, {
                        description: "Two new slots offered via SMS.",
                      })
                    }
                    className="inline-flex items-center justify-center gap-1 rounded-md border border-border bg-card px-2 py-1.5 text-[11px] font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <CalendarClock className="h-3 w-3" /> Reschedule
                  </button>
                  <button
                    onClick={() => onIntervene(appt.id)}
                    className="inline-flex items-center justify-center gap-1 rounded-md bg-foreground px-2 py-1.5 text-[11px] font-semibold text-background transition-opacity hover:opacity-90"
                  >
                    <Sparkles className="h-3 w-3" /> Run AI recovery
                  </button>
                </div>
              </section>
            )}

            {/* AI show prediction — hero */}
            {appt.stage !== "No-Show" && (
              <section className="ai-surface ai-rail relative rounded-2xl p-5 pl-[88px] shadow-soft">
                <div className="absolute -left-3 -top-7 select-none" aria-hidden>
                  <DriveeBot
                    size={64}
                    variant="bot-solid"
                    mood="thinking"
                    interactive
                    title="Drivee prediction"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ai">
                    <span className="ai-dot" aria-hidden /> Drivee · show prediction
                  </span>
                  <span
                    className={`text-[10.5px] font-semibold uppercase tracking-wider ${tone?.text}`}
                  >
                    {tone?.label}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-4">
                  <ShowProbability value={appt.showProbability} size="lg" />
                  <div className="min-w-0 flex-1 space-y-1">
                    {appt.showSignals.map((s, i) => (
                      <div key={i} className="flex items-start gap-1.5 text-[12px]">
                        <span
                          aria-hidden
                          className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${
                            s.positive ? "bg-success" : "bg-destructive"
                          }`}
                        />
                        <span className="text-foreground/85">{s.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {appt.stage === "At Risk" && (
                  <button
                    onClick={() => onIntervene(appt.id)}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-foreground px-3 py-2 text-[12.5px] font-semibold text-background transition-opacity hover:opacity-90"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Intervene to save this appointment
                  </button>
                )}
              </section>
            )}

            {/* Appointment details */}
            <section className="rounded-xl border border-border bg-card p-4 shadow-soft">
              <h4 className="text-[12.5px] font-semibold text-foreground">Appointment</h4>
              <div className="mt-3 grid grid-cols-2 gap-3 text-[11.5px]">
                <Meta label="Vehicle" value={appt.vehicle} icon={Car} />
                <Meta label="Rep" value={appt.rep} />
                <Meta label="Duration" value={`${appt.durationMin} min`} />
                <Meta
                  label="Confirmation"
                  value={appt.confirmed ? `Confirmed · ${appt.confirmedAt}` : "Unconfirmed"}
                />
              </div>
            </section>

            {/* Tasks for this appointment (separate from auto-prep checklist) */}
            <EntityTasksSection
              entity={{
                type: "appointment",
                id: appt.id,
                name: appt.customer,
                subtext: `${appt.purpose} · ${appt.vehicle}`,
              }}
              title="Tasks for this appointment"
            />

            {/* Latest exchange — preview only; full thread lives in Text workspace */}
            {appt.lastMessage && (
              <section className="rounded-xl border border-border bg-card p-4 shadow-soft">
                <div className="mb-2 flex items-center justify-between">
                  <h4 className="text-[12.5px] font-semibold text-foreground">Latest exchange</h4>
                  <OpenTextBtn className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground/80 transition-colors hover:text-foreground">
                    Open thread <ArrowRight className="h-3 w-3" />
                  </OpenTextBtn>
                </div>
                <div className="flex items-start gap-2">
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                      appt.lastMessage.from === "customer"
                        ? "bg-muted text-foreground"
                        : appt.lastMessage.from === "ai"
                          ? "bg-ai text-ai-foreground"
                          : "bg-foreground text-background"
                    }`}
                  >
                    {appt.lastMessage.from === "customer"
                      ? appt.initials
                      : appt.lastMessage.from === "ai"
                        ? "AI"
                        : appt.repInitials}
                  </div>
                  <div className="min-w-0 flex-1 rounded-lg bg-muted/40 px-3 py-2">
                    <p className="text-[12.5px] leading-relaxed text-foreground/90">
                      {appt.lastMessage.text}
                    </p>
                    <div className="mt-1 text-[10.5px] text-muted-foreground">
                      {appt.lastMessage.from} · {appt.lastMessage.rel}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Timeline */}
            <section>
              <h4 className="mb-2 text-[12.5px] font-semibold text-foreground">Timeline</h4>
              <ol className="relative space-y-3 before:absolute before:left-[11px] before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-border">
                <TimelineItem
                  icon={Calendar}
                  title="Appointment created"
                  detail={`From lead ${appt.id} · ${appt.purpose}`}
                  time={appt.createdRel}
                />
                {appt.confirmed && (
                  <TimelineItem
                    icon={CheckCircle2}
                    title="Customer confirmed"
                    detail="Confirmed via SMS"
                    time={appt.confirmedAt ?? "Recently"}
                    tone="success"
                  />
                )}
                {appt.stage === "At Risk" && (
                  <TimelineItem
                    icon={ShieldAlert}
                    title="Drivee flagged at-risk"
                    detail={appt.riskReason ?? "Signals dropped below threshold."}
                    time="Just now"
                    tone="destructive"
                  />
                )}
              </ol>
            </section>

            <div className="h-2" />
          </div>
        </>
      )}
    </CustomerDrawerShell>
  );
}

/* ---------------- Status Footer ---------------- */

function StatusFooter({
  appt,
  onStatusChange,
}: {
  appt: Appointment;
  onStatusChange: (stage: ApptStage) => void;
}) {
  return (
    <div className="shrink-0 border-t border-border bg-card/80 px-5 pb-4 pt-3 backdrop-blur">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
          Status
        </span>
        <span className="hidden text-[10.5px] text-muted-foreground sm:inline">
          Updates the appointment in real time
        </span>
      </div>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
        {statusOptions.map((o) => {
          const active = appt.stage === o.key;
          return (
            <button
              key={o.key}
              onClick={() => onStatusChange(o.key)}
              className={`flex flex-col items-center gap-1 rounded-lg border px-2 py-2 text-[11px] font-semibold transition-all ${
                active ? o.activeTone : o.tone
              }`}
            >
              <o.icon className="h-3.5 w-3.5" />
              <span className="text-center leading-tight">{o.key}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- Small helpers ---------------- */

function Meta({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div>
      <div className="text-[9.5px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="mt-0.5 flex items-center gap-1 truncate text-[12.5px] font-medium text-foreground">
        {Icon && <Icon className="h-3 w-3 text-muted-foreground/70" />}
        {value}
      </div>
    </div>
  );
}

function TimelineItem({
  icon: Icon,
  title,
  detail,
  time,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  detail?: string;
  time: string;
  tone?: "ai" | "success" | "destructive";
}) {
  const toneCls =
    tone === "ai"
      ? "bg-ai-soft text-ai"
      : tone === "success"
        ? "bg-success/12 text-success"
        : tone === "destructive"
          ? "bg-destructive/12 text-destructive"
          : "bg-card text-muted-foreground";
  return (
    <li className="relative flex gap-3">
      <div
        className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ring-2 ring-background ${toneCls}`}
      >
        <Icon className="h-3 w-3" />
      </div>
      <div className="min-w-0 flex-1 pb-1">
        <div className="text-[12.5px] font-medium text-foreground">{title}</div>
        {detail && <div className="mt-0.5 text-[11.5px] text-muted-foreground">{detail}</div>}
        <div className="mt-1 text-[10.5px] text-muted-foreground/80">{time}</div>
      </div>
    </li>
  );
}

function OpenTextBtn({ children, className }: { children: React.ReactNode; className?: string }) {
  const { setComm } = useCustomerDrawer();
  return (
    <button
      onClick={() => setComm("text")}
      className={
        className ??
        "inline-flex items-center justify-center gap-1 rounded-md border border-border bg-card px-2 py-1.5 text-[11px] font-medium text-foreground transition-colors hover:bg-muted"
      }
    >
      {children}
    </button>
  );
}
