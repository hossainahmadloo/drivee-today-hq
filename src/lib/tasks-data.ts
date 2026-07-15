import type { LucideIcon } from "lucide-react";
import { Bot, User, Users, Workflow } from "lucide-react";

export type TaskStatus = "open" | "completed" | "snoozed" | "cancelled";
export type TaskSource = "self" | "manager" | "sofia" | "workflow";
export type TaskEntityType = "lead" | "conversation" | "appointment";

export type TaskTag = "appointment" | "follow-up" | "coverage" | "approval" | "research" | "admin";

export const TASK_TAGS: { id: TaskTag; label: string; tint: string }[] = [
  {
    id: "appointment",
    label: "Appointment",
    tint: "bg-sky-500/15 text-sky-600 dark:text-sky-300 ring-sky-500/25",
  },
  {
    id: "follow-up",
    label: "Follow-up",
    tint: "bg-violet-500/15 text-violet-600 dark:text-violet-300 ring-violet-500/25",
  },
  {
    id: "coverage",
    label: "Coverage",
    tint: "bg-amber-500/15 text-amber-600 dark:text-amber-300 ring-amber-500/25",
  },
  {
    id: "approval",
    label: "Approval",
    tint: "bg-rose-500/15 text-rose-600 dark:text-rose-300 ring-rose-500/25",
  },
  {
    id: "research",
    label: "Research",
    tint: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 ring-emerald-500/25",
  },
  { id: "admin", label: "Admin", tint: "bg-muted text-foreground/70 ring-border" },
];

export type TaskKind = "regular" | "handoff";
export type HandoffTrigger = "ai_initiated" | "dealer_initiated";
export type HandoffStatus = "active" | "overdue" | "returned";
export type HandoffDisposition =
  | "appointment_set"
  | "still_working"
  | "sold"
  | "lost"
  | "no_contact"
  | "other";
export type HandoffSentiment = "hot" | "neutral" | "cold" | "frustrated";

export const HANDOFF_DISPOSITIONS: { value: HandoffDisposition; label: string }[] = [
  { value: "appointment_set", label: "Appointment set" },
  { value: "still_working", label: "Still working" },
  { value: "sold", label: "Sold" },
  { value: "lost", label: "Lost" },
  { value: "no_contact", label: "No contact" },
  { value: "other", label: "Other" },
];

export const HANDOFF_SENTIMENTS: { value: HandoffSentiment; label: string }[] = [
  { value: "hot", label: "Hot" },
  { value: "neutral", label: "Neutral" },
  { value: "cold", label: "Cold" },
  { value: "frustrated", label: "Frustrated" },
];

/** A handoff older than this auto-flips to overdue. */
export const HANDOFF_OVERDUE_MS = 24 * 60 * 60 * 1000;

export type HandbackData = {
  nextAction: string;
  nextActionDate?: string;
  disposition: HandoffDisposition;
  commitments?: string;
  constraints?: string;
  customerUpdates?: string;
  sentiment?: HandoffSentiment;
  summary?: string;
};

export type Task = {
  id: string;
  title: string;
  notes?: string;
  status: TaskStatus;
  source: TaskSource;
  createdBy: string;
  assignedTo: string;
  dueAt?: string;
  completedAt?: string;
  snoozedUntil?: string;
  entityType?: TaskEntityType;
  entityId?: string;
  entitySnapshot?: { name: string; subtext?: string };
  tags?: TaskTag[];
  createdAt: string;
  updatedAt: string;
  // Handoff fields (only present when kind === "handoff")
  kind?: TaskKind;
  conversationId?: string;
  handoffTrigger?: HandoffTrigger;
  handoffStatus?: HandoffStatus;
  handback?: HandbackData;
  returnedAt?: string;
  returnedBy?: string;
  /** When set, the task is archived and excluded from active views. */
  archivedAt?: string;
};

export function isArchived(t: Task): boolean {
  return !!t.archivedAt;
}

export function isHandoff(t: Task): boolean {
  return t.kind === "handoff";
}

export function effectiveHandoffStatus(t: Task, nowMs: number = Date.now()): HandoffStatus | null {
  if (t.kind !== "handoff") return null;
  if (t.handoffStatus === "returned") return "returned";
  const age = nowMs - new Date(t.createdAt).getTime();
  if (age >= HANDOFF_OVERDUE_MS) return "overdue";
  return "active";
}

export const SOURCE_META: Record<
  TaskSource,
  { label: string; icon: LucideIcon; tint: string; ring: string }
> = {
  sofia: { label: "Sofia", icon: Bot, tint: "text-ai bg-ai-soft", ring: "ring-ai/20" },
  self: { label: "You", icon: User, tint: "text-muted-foreground bg-muted", ring: "ring-border" },
  manager: {
    label: "Manager",
    icon: Users,
    tint: "text-warning bg-warning/15",
    ring: "ring-warning/25",
  },
  workflow: {
    label: "Workflow",
    icon: Workflow,
    tint: "text-foreground bg-secondary",
    ring: "ring-border",
  },
};

const HOUR = 1000 * 60 * 60;
const DAY = HOUR * 24;

export function createInitialTasks(nowMs: number = Date.now()): Task[] {
  const iso = (offsetMs: number) => new Date(nowMs + offsetMs).toISOString();

  const todayAt = (h: number, m = 0) => {
    const d = new Date(nowMs);
    d.setHours(h, m, 0, 0);
    return d.toISOString();
  };

  const inDaysAt = (days: number, h: number, m = 0) => {
    const d = new Date(nowMs);
    d.setDate(d.getDate() + days);
    d.setHours(h, m, 0, 0);
    return d.toISOString();
  };

  return [
    // ---- Sarah (BDC) — open ----
    {
      id: "t1",
      title: "Pull comps for Henderson trade-in",
      status: "open",
      source: "sofia",
      createdBy: "sofia",
      assignedTo: "sarah",
      dueAt: todayAt(15, 0),
      entityType: "lead",
      entityId: "q2",
      entitySnapshot: { name: "Marcus Johnson", subtext: "2024 Tacoma · trade-in" },
      createdAt: iso(-2 * HOUR),
      updatedAt: iso(-2 * HOUR),
    },
    {
      id: "t2",
      title: "Confirm appointment with Ramirez family",
      status: "open",
      source: "self",
      createdBy: "sarah",
      assignedTo: "sarah",
      dueAt: inDaysAt(1, 9, 0),
      entityType: "appointment",
      entityId: "a1",
      entitySnapshot: { name: "Ramirez family", subtext: "Test drive · Tomorrow 10am" },
      createdAt: iso(-5 * HOUR),
      updatedAt: iso(-5 * HOUR),
    },
    {
      id: "t3",
      title: "Get manager approval on 3.9% rate",
      status: "open",
      source: "sofia",
      createdBy: "sofia",
      assignedTo: "sarah",
      dueAt: todayAt(17, 0),
      entityType: "lead",
      entityId: "q2",
      entitySnapshot: { name: "Marcus Johnson" },
      createdAt: iso(-1 * HOUR),
      updatedAt: iso(-1 * HOUR),
    },
    {
      id: "t4",
      title: "Send Sarah Chen the Highlander vs RAV4 comparison",
      status: "open",
      source: "sofia",
      createdBy: "sofia",
      assignedTo: "sarah",
      dueAt: inDaysAt(1, 11, 0),
      entityType: "lead",
      entityId: "q1",
      entitySnapshot: { name: "Sarah Chen", subtext: "RAV4 Hybrid inquiry" },
      createdAt: iso(-30 * 60 * 1000),
      updatedAt: iso(-30 * 60 * 1000),
    },
    {
      id: "t5",
      title: "Cover David's leads while he's at doctor (3pm–5pm)",
      status: "open",
      source: "manager",
      createdBy: "mike",
      assignedTo: "sarah",
      dueAt: todayAt(15, 0),
      createdAt: iso(-3 * HOUR),
      updatedAt: iso(-3 * HOUR),
    },
    {
      id: "t6",
      title: "Day-3 follow-up: Kim Henderson",
      status: "open",
      source: "workflow",
      createdBy: "workflow:nurture",
      assignedTo: "sarah",
      dueAt: inDaysAt(2, 10, 0),
      entityType: "lead",
      entityId: "q4",
      entitySnapshot: { name: "Kim Henderson", subtext: "Nurture cadence · day 3" },
      createdAt: iso(-1 * DAY),
      updatedAt: iso(-1 * DAY),
    },
    {
      id: "t7",
      title: "Update CRM notes from yesterday's calls",
      status: "open",
      source: "self",
      createdBy: "sarah",
      assignedTo: "sarah",
      createdAt: iso(-6 * HOUR),
      updatedAt: iso(-6 * HOUR),
    },
    {
      id: "t8",
      title: "Follow up with Henderson family on financing",
      status: "open",
      source: "sofia",
      createdBy: "sofia",
      assignedTo: "sarah",
      dueAt: iso(-2 * HOUR),
      entityType: "lead",
      entityId: "q4",
      entitySnapshot: { name: "Kim Henderson" },
      createdAt: iso(-1 * DAY),
      updatedAt: iso(-1 * DAY),
    },

    // ---- Sarah — completed ----
    {
      id: "t9",
      title: "Pulled trade-in comps for Ramirez",
      status: "completed",
      source: "sofia",
      createdBy: "sofia",
      assignedTo: "sarah",
      completedAt: iso(-2 * HOUR),
      createdAt: iso(-1 * DAY),
      updatedAt: iso(-2 * HOUR),
    },
    {
      id: "t10",
      title: "Sent inventory match to Kim",
      status: "completed",
      source: "self",
      createdBy: "sarah",
      assignedTo: "sarah",
      completedAt: iso(-4 * HOUR),
      entityType: "lead",
      entityId: "q4",
      entitySnapshot: { name: "Kim Henderson" },
      createdAt: iso(-1 * DAY),
      updatedAt: iso(-4 * HOUR),
    },
    {
      id: "t11",
      title: "Initial outreach sent",
      status: "completed",
      source: "workflow",
      createdBy: "workflow:welcome",
      assignedTo: "sarah",
      completedAt: iso(-2 * DAY),
      entityType: "lead",
      entityId: "q2",
      entitySnapshot: { name: "Marcus Johnson" },
      createdAt: iso(-2 * DAY),
      updatedAt: iso(-2 * DAY),
    },
    {
      id: "t9b",
      title: "Called Sarah Chen to confirm Saturday test drive",
      status: "completed",
      source: "self",
      createdBy: "sarah",
      assignedTo: "sarah",
      completedAt: iso(-30 * 60 * 1000),
      entityType: "lead",
      entityId: "q1",
      entitySnapshot: { name: "Sarah Chen", subtext: "RAV4 Hybrid" },
      tags: ["appointment"],
      createdAt: iso(-3 * HOUR),
      updatedAt: iso(-30 * 60 * 1000),
    },
    {
      id: "t9c",
      title: "Sent financing options to Henderson family",
      status: "completed",
      source: "sofia",
      createdBy: "sofia",
      assignedTo: "sarah",
      completedAt: iso(-1 * HOUR),
      entityType: "lead",
      entityId: "q4",
      entitySnapshot: { name: "Kim Henderson" },
      tags: ["follow-up"],
      createdAt: iso(-5 * HOUR),
      updatedAt: iso(-1 * HOUR),
    },
    {
      id: "t9d",
      title: "Covered David's 2pm walk-in (Patel family)",
      status: "completed",
      source: "manager",
      createdBy: "mike",
      assignedTo: "sarah",
      completedAt: iso(-3 * HOUR),
      tags: ["coverage"],
      createdAt: iso(-6 * HOUR),
      updatedAt: iso(-3 * HOUR),
    },
    {
      id: "t9e",
      title: "Logged yesterday's showroom visits in CRM",
      status: "completed",
      source: "self",
      createdBy: "sarah",
      assignedTo: "sarah",
      completedAt: iso(-1 * DAY + 2 * HOUR),
      tags: ["admin"],
      createdAt: iso(-1 * DAY),
      updatedAt: iso(-1 * DAY + 2 * HOUR),
    },
    {
      id: "t9f",
      title: "Got 3.9% rate approved for Marcus Johnson",
      status: "completed",
      source: "self",
      createdBy: "sarah",
      assignedTo: "sarah",
      completedAt: iso(-5 * HOUR),
      entityType: "lead",
      entityId: "q2",
      entitySnapshot: { name: "Marcus Johnson", subtext: "Tacoma trade-in" },
      tags: ["approval"],
      createdAt: iso(-8 * HOUR),
      updatedAt: iso(-5 * HOUR),
    },
    {
      id: "t9g",
      title: "Day-1 nurture sent to Jordan Blake",
      status: "completed",
      source: "workflow",
      createdBy: "workflow:nurture",
      assignedTo: "sarah",
      completedAt: iso(-1 * DAY - 1 * HOUR),
      entityType: "lead",
      entitySnapshot: { name: "Jordan Blake" },
      tags: ["follow-up"],
      createdAt: iso(-1 * DAY - 1 * HOUR),
      updatedAt: iso(-1 * DAY - 1 * HOUR),
    },

    // ---- Mike (Sales Manager) — completed ----
    {
      id: "t20",
      title: "Approved Q2 bonus structure",
      status: "completed",
      source: "self",
      createdBy: "mike",
      assignedTo: "mike",
      completedAt: iso(-2 * DAY + 3 * HOUR),
      tags: ["admin"],
      createdAt: iso(-3 * DAY),
      updatedAt: iso(-2 * DAY + 3 * HOUR),
    },
    {
      id: "t21",
      title: "Reviewed David's pipeline before 1:1",
      status: "completed",
      source: "self",
      createdBy: "mike",
      assignedTo: "mike",
      completedAt: iso(-1 * DAY + 4 * HOUR),
      tags: ["admin"],
      createdAt: iso(-2 * DAY),
      updatedAt: iso(-1 * DAY + 4 * HOUR),
    },
    {
      id: "t22",
      title: "Signed off on July ad spend increase",
      status: "completed",
      source: "manager",
      createdBy: "diane",
      assignedTo: "mike",
      completedAt: iso(-4 * HOUR),
      tags: ["approval"],
      createdAt: iso(-2 * DAY),
      updatedAt: iso(-4 * HOUR),
    },

    // ---- Diane (Owner) — completed ----
    {
      id: "t23",
      title: "Approved August inventory pre-order",
      status: "completed",
      source: "self",
      createdBy: "diane",
      assignedTo: "diane",
      completedAt: iso(-3 * DAY + 5 * HOUR),
      tags: ["approval"],
      createdAt: iso(-4 * DAY),
      updatedAt: iso(-3 * DAY + 5 * HOUR),
    },
    {
      id: "t24",
      title: "Met with Cars.com rep about Q3 rates",
      status: "completed",
      source: "self",
      createdBy: "diane",
      assignedTo: "diane",
      completedAt: iso(-1 * DAY + 6 * HOUR),
      tags: ["admin"],
      createdAt: iso(-2 * DAY),
      updatedAt: iso(-1 * DAY + 6 * HOUR),
    },
    {
      id: "t25",
      title: "Reviewed customer satisfaction scores",
      status: "completed",
      source: "sofia",
      createdBy: "sofia",
      assignedTo: "diane",
      completedAt: iso(-5 * HOUR),
      tags: ["research"],
      createdAt: iso(-2 * DAY),
      updatedAt: iso(-5 * HOUR),
    },

    // ---- Mike (Sales Manager) — open ----
    {
      id: "t12",
      title: "Review David's pipeline before 1:1",
      status: "open",
      source: "self",
      createdBy: "mike",
      assignedTo: "mike",
      dueAt: inDaysAt(2, 14, 0),
      createdAt: iso(-1 * DAY),
      updatedAt: iso(-1 * DAY),
    },
    {
      id: "t13",
      title: "Pull together the Q2 close numbers for ownership",
      status: "open",
      source: "self",
      createdBy: "mike",
      assignedTo: "mike",
      dueAt: inDaysAt(3, 17, 0),
      createdAt: iso(-2 * DAY),
      updatedAt: iso(-2 * DAY),
    },
    {
      id: "t14",
      title: "Review Jameson conversation — pricing question needs your eyes",
      status: "open",
      source: "sofia",
      createdBy: "sofia",
      assignedTo: "mike",
      dueAt: todayAt(16, 30),
      entityType: "conversation",
      entityId: "c1",
      entitySnapshot: { name: "Jameson Kim", subtext: "Pricing escalation" },
      createdAt: iso(-2 * HOUR),
      updatedAt: iso(-2 * HOUR),
    },
    {
      id: "t15",
      title: "Coordinate with service for Tuesday delivery",
      status: "open",
      source: "self",
      createdBy: "mike",
      assignedTo: "mike",
      dueAt: inDaysAt(1, 11, 0),
      createdAt: iso(-3 * HOUR),
      updatedAt: iso(-3 * HOUR),
    },

    // ---- Diane (Owner) — open ----
    {
      id: "t16",
      title: "Sign off on August inventory order",
      status: "open",
      source: "self",
      createdBy: "diane",
      assignedTo: "diane",
      dueAt: inDaysAt(1, 12, 0),
      createdAt: iso(-4 * HOUR),
      updatedAt: iso(-4 * HOUR),
    },
    {
      id: "t17",
      title: "Review Cars.com spend rebalance proposal",
      status: "open",
      source: "sofia",
      createdBy: "sofia",
      assignedTo: "diane",
      dueAt: inDaysAt(2, 10, 0),
      createdAt: iso(-1 * DAY),
      updatedAt: iso(-1 * DAY),
    },

    // ---- Snoozed ----
    {
      id: "t18",
      title: "Check email about August inventory orders",
      status: "snoozed",
      source: "self",
      createdBy: "sarah",
      assignedTo: "sarah",
      snoozedUntil: inDaysAt(1, 9, 0),
      dueAt: inDaysAt(1, 9, 0),
      createdAt: iso(-1 * DAY),
      updatedAt: iso(-2 * HOUR),
    },

    // ---- Sarah — handoff tasks (AI is paused, human in control) ----
    {
      id: "h1",
      kind: "handoff",
      title: "Bradford Klein — Sprinter 2500 OTD with trade",
      status: "open",
      source: "sofia",
      createdBy: "sofia",
      assignedTo: "sarah",
      conversationId: "c-bradford",
      entityType: "conversation",
      entityId: "c-bradford",
      entitySnapshot: {
        name: "Bradford Klein",
        subtext: "2024 Sprinter 2500 · pricing escalation",
      },
      handoffTrigger: "ai_initiated",
      handoffStatus: "active",
      createdAt: iso(-3 * HOUR),
      updatedAt: iso(-3 * HOUR),
    },
    {
      id: "h2",
      kind: "handoff",
      title: "Marcus Johnson — finance rate negotiation",
      status: "open",
      source: "self",
      createdBy: "sarah",
      assignedTo: "sarah",
      conversationId: "c-marcus",
      entityType: "conversation",
      entityId: "q2",
      entitySnapshot: { name: "Marcus Johnson", subtext: "2024 Tacoma TRD · trade-in + finance" },
      handoffTrigger: "dealer_initiated",
      handoffStatus: "active",
      createdAt: iso(-6 * HOUR),
      updatedAt: iso(-6 * HOUR),
    },
    {
      id: "h3",
      kind: "handoff",
      title: "Priya Patel — CR-V Touring color swap",
      status: "open",
      source: "sofia",
      createdBy: "sofia",
      assignedTo: "sarah",
      conversationId: "c-priya",
      entityType: "conversation",
      entityId: "priya-patel",
      entitySnapshot: { name: "Priya Patel", subtext: "2024 CR-V Touring · inventory check" },
      handoffTrigger: "ai_initiated",
      handoffStatus: "active",
      // Older than 24h → effective status flips to overdue
      createdAt: iso(-30 * HOUR),
      updatedAt: iso(-30 * HOUR),
    },
    {
      id: "h4",
      kind: "handoff",
      title: "David Kim — Tacoma payment options",
      status: "open",
      source: "self",
      createdBy: "sarah",
      assignedTo: "sarah",
      conversationId: "c-david",
      entityType: "conversation",
      entityId: "david-kim",
      entitySnapshot: { name: "David Kim", subtext: "2024 Tacoma TRD Off-Road" },
      handoffTrigger: "dealer_initiated",
      handoffStatus: "active",
      createdAt: iso(-45 * 60 * 1000),
      updatedAt: iso(-45 * 60 * 1000),
    },
    {
      id: "h5",
      kind: "handoff",
      title: "Jameson Kim — pricing escalation",
      status: "open",
      source: "sofia",
      createdBy: "sofia",
      assignedTo: "mike",
      conversationId: "c-jameson",
      entityType: "conversation",
      entityId: "c1",
      entitySnapshot: { name: "Jameson Kim", subtext: "2024 4Runner Limited · pricing dispute" },
      handoffTrigger: "ai_initiated",
      handoffStatus: "active",
      createdAt: iso(-2 * HOUR),
      updatedAt: iso(-2 * HOUR),
    },
    {
      id: "h6",
      kind: "handoff",
      title: "Fleet inquiry — Henderson Logistics",
      status: "open",
      source: "self",
      createdBy: "diane",
      assignedTo: "diane",
      conversationId: "c-fleet",
      entityType: "conversation",
      entityId: "c-fleet",
      entitySnapshot: { name: "Henderson Logistics", subtext: "Fleet of 8 · F-150 XLT" },
      handoffTrigger: "dealer_initiated",
      handoffStatus: "active",
      createdAt: iso(-28 * HOUR),
      updatedAt: iso(-28 * HOUR),
    },

    // ---- Archived (non-destructive: cleared from active views, restorable) ----
    {
      id: "ar1",
      title: "Old quote follow-up — Wilkins",
      status: "open",
      source: "sofia",
      createdBy: "sofia",
      assignedTo: "sarah",
      entityType: "lead",
      entitySnapshot: { name: "Jen Wilkins", subtext: "Stale lead · no reply 21d" },
      createdAt: iso(-22 * DAY),
      updatedAt: iso(-21 * DAY),
      archivedAt: iso(-7 * DAY),
    },
    {
      id: "ar2",
      title: "Day-7 nurture: cold inquiry",
      status: "open",
      source: "workflow",
      createdBy: "workflow:nurture",
      assignedTo: "sarah",
      entityType: "lead",
      entitySnapshot: { name: "Anthony Reyes" },
      createdAt: iso(-18 * DAY),
      updatedAt: iso(-18 * DAY),
      archivedAt: iso(-5 * DAY),
    },
    {
      id: "ar3",
      title: "Send brochure to walk-in (no contact info)",
      status: "open",
      source: "self",
      createdBy: "sarah",
      assignedTo: "sarah",
      createdAt: iso(-30 * DAY),
      updatedAt: iso(-30 * DAY),
      archivedAt: iso(-14 * DAY),
    },
    {
      id: "ar4",
      title: "Coverage for Tom (vacation week)",
      status: "completed",
      source: "manager",
      createdBy: "mike",
      assignedTo: "sarah",
      completedAt: iso(-12 * DAY),
      createdAt: iso(-15 * DAY),
      updatedAt: iso(-12 * DAY),
      archivedAt: iso(-10 * DAY),
    },
    {
      id: "ar5",
      title: "Q1 close report (superseded)",
      status: "open",
      source: "self",
      createdBy: "mike",
      assignedTo: "mike",
      createdAt: iso(-40 * DAY),
      updatedAt: iso(-40 * DAY),
      archivedAt: iso(-30 * DAY),
    },
    {
      id: "ar6",
      title: "Old vendor proposal review",
      status: "open",
      source: "self",
      createdBy: "diane",
      assignedTo: "diane",
      createdAt: iso(-25 * DAY),
      updatedAt: iso(-25 * DAY),
      archivedAt: iso(-9 * DAY),
    },
  ];
}

export const initialTasks: Task[] = [];

export function roleUserId(role: "bdc" | "manager" | "owner"): string {
  return role === "bdc" ? "sarah" : role === "manager" ? "mike" : "diane";
}

export type DueBucket = "overdue" | "today" | "tomorrow" | "thisWeek" | "later" | "none";

export function dueBucket(t: Task, ref = new Date()): DueBucket {
  if (!t.dueAt) return "none";
  const d = new Date(t.dueAt);
  const startOfToday = new Date(ref);
  startOfToday.setHours(0, 0, 0, 0);
  const startOfTomorrow = new Date(startOfToday);
  startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);
  const startOfDayAfter = new Date(startOfTomorrow);
  startOfDayAfter.setDate(startOfDayAfter.getDate() + 1);
  const endOfWeek = new Date(startOfToday);
  endOfWeek.setDate(endOfWeek.getDate() + 7);

  if (d.getTime() < ref.getTime() && d.toDateString() !== ref.toDateString()) return "overdue";
  if (d >= startOfToday && d < startOfTomorrow) return "today";
  if (d >= startOfTomorrow && d < startOfDayAfter) return "tomorrow";
  if (d >= startOfDayAfter && d < endOfWeek) return "thisWeek";
  return "later";
}

export function bucketLabel(b: DueBucket): string {
  return (
    {
      overdue: "Overdue",
      today: "Today",
      tomorrow: "Tomorrow",
      thisWeek: "This week",
      later: "Later",
      none: "No due date",
    } as const
  )[b];
}

export function formatDue(t: Task): string | null {
  if (!t.dueAt) return null;
  const d = new Date(t.dueAt);
  const bucket = dueBucket(t);
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const hasTime = !(d.getHours() === 0 && d.getMinutes() === 0);
  if (bucket === "overdue") {
    const hrs = Math.round((Date.now() - d.getTime()) / HOUR);
    if (hrs < 24) return `Overdue · ${hrs}h ago`;
    return `Overdue · ${Math.round(hrs / 24)}d`;
  }
  if (bucket === "today") return hasTime ? `Today, ${time}` : "Today";
  if (bucket === "tomorrow") return hasTime ? `Tomorrow, ${time}` : "Tomorrow";
  const weekday = d.toLocaleDateString([], { weekday: "short" });
  return hasTime ? `${weekday}, ${time}` : weekday;
}

export function dueColor(t: Task): string {
  const b = dueBucket(t);
  if (b === "overdue") return "text-destructive";
  if (b === "today") return "text-warning";
  if (b === "tomorrow") return "text-ai";
  if (b === "none") return "text-muted-foreground/60";
  return "text-muted-foreground";
}

export function newId(): string {
  return "t" + Math.random().toString(36).slice(2, 9);
}

export function parseQuickInput(raw: string): { title: string; dueAt?: string; hint?: string } {
  let title = raw.trim();
  let dueAt: string | undefined;
  let hint: string | undefined;
  const lower = title.toLowerCase();

  let hour: number | undefined;
  let minute = 0;
  const tm = lower.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
  if (tm) {
    hour = parseInt(tm[1], 10);
    minute = tm[2] ? parseInt(tm[2], 10) : 0;
    if (/pm/i.test(tm[3]) && hour < 12) hour += 12;
    if (/am/i.test(tm[3]) && hour === 12) hour = 0;
    title = title
      .replace(new RegExp(tm[0], "i"), "")
      .replace(/\bat\s*$/i, "")
      .trim();
  }

  const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  const dayShort = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

  let dayOffset: number | null = null;
  if (/\btoday\b/i.test(title)) {
    dayOffset = 0;
    title = title.replace(/\btoday\b/i, "").trim();
  } else if (/\btomorrow\b/i.test(title)) {
    dayOffset = 1;
    title = title.replace(/\btomorrow\b/i, "").trim();
  } else if (/\bnext week\b/i.test(title)) {
    dayOffset = 7;
    title = title.replace(/\bnext week\b/i, "").trim();
  } else {
    for (let i = 0; i < days.length; i++) {
      const re = new RegExp(`\\b(${days[i]}|${dayShort[i]})\\b`, "i");
      if (re.test(title)) {
        const today = new Date().getDay();
        const diff = (i - today + 7) % 7 || 7;
        dayOffset = diff;
        title = title.replace(re, "").trim();
        break;
      }
    }
  }

  if (dayOffset !== null) {
    const d = new Date();
    d.setDate(d.getDate() + dayOffset);
    if (hour !== undefined) d.setHours(hour, minute, 0, 0);
    else d.setHours(0, 0, 0, 0);
    dueAt = d.toISOString();
  } else if (hour !== undefined) {
    const d = new Date();
    d.setHours(hour, minute, 0, 0);
    if (d.getTime() < Date.now()) d.setDate(d.getDate() + 1);
    dueAt = d.toISOString();
  }

  title = title.replace(/\bremind me( to)?\b/i, "").trim();
  title = title.replace(/\b(at|on|by)\s*$/i, "").trim();
  title = title.replace(/^[,\-\s]+|[,\-\s]+$/g, "");
  const mention = title.match(/@([A-Z][a-z]+)/);
  if (mention) hint = mention[1];
  return { title: title || raw, dueAt, hint };
}

export function sortByDue(a: Task, b: Task): number {
  if (!a.dueAt && !b.dueAt) return 0;
  if (!a.dueAt) return 1;
  if (!b.dueAt) return -1;
  return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
}

/** Friendlier datetime: "Today at 3pm", "Tomorrow at 9am", "Fri at 10am", "Apr 25". */
export function formatDueFriendly(t: Pick<Task, "dueAt">): string | null {
  if (!t.dueAt) return null;
  const d = new Date(t.dueAt);
  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const startOfTomorrow = new Date(startOfToday);
  startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);
  const startOfDayAfter = new Date(startOfTomorrow);
  startOfDayAfter.setDate(startOfDayAfter.getDate() + 1);
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);
  const endOfWeek = new Date(startOfToday);
  endOfWeek.setDate(endOfWeek.getDate() + 7);

  const hasTime = !(d.getHours() === 0 && d.getMinutes() === 0);
  const fmtTime = (date: Date) => {
    let h = date.getHours();
    const m = date.getMinutes();
    const ampm = h >= 12 ? "pm" : "am";
    h = h % 12 || 12;
    return m === 0 ? `${h}${ampm}` : `${h}:${String(m).padStart(2, "0")}${ampm}`;
  };

  if (d >= startOfToday && d < startOfTomorrow) return hasTime ? `Today at ${fmtTime(d)}` : "Today";
  if (d >= startOfTomorrow && d < startOfDayAfter)
    return hasTime ? `Tomorrow at ${fmtTime(d)}` : "Tomorrow";
  if (d >= startOfYesterday && d < startOfToday)
    return hasTime ? `Yesterday at ${fmtTime(d)}` : "Yesterday";
  if (d < startOfYesterday) {
    const monthDay = d.toLocaleDateString([], { month: "short", day: "numeric" });
    return monthDay;
  }
  if (d >= startOfDayAfter && d < endOfWeek) {
    const wd = d.toLocaleDateString([], { weekday: "short" });
    return hasTime ? `${wd} at ${fmtTime(d)}` : wd;
  }
  const monthDay = d.toLocaleDateString([], { month: "short", day: "numeric" });
  return hasTime ? `${monthDay} at ${fmtTime(d)}` : monthDay;
}
