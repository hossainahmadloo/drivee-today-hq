export type WorkflowKind = "cadence" | "trigger" | "policy";
export type WorkflowStatus = "active" | "paused" | "draft";
export type StepChannel = "SMS" | "Email" | "Call" | "AI" | "Task";

export type CadenceStep = {
  id: string;
  channel: StepChannel;
  delay: string;
  title: string;
  preview: string;
  ai?: boolean;
};

export type Workflow = {
  id: string;
  name: string;
  description: string;
  kind: WorkflowKind;
  status: WorkflowStatus;
  category: string;
  enrolled: number;
  replyLift?: number;
  apptLift?: number;
  timeSavedHrs?: number;
  lastRun: string;
  steps?: CadenceStep[];
  triggerWhen?: string;
  triggerThen?: string[];
};

export type Template = {
  id: string;
  name: string;
  description: string;
  category: "Inbound" | "Service" | "Win-back" | "Appointment" | "Trade-in";
  steps: number;
  duration: string;
  replyLift: number;
  apptLift: number;
  usedBy: number;
  recommended?: boolean;
  preview: CadenceStep[];
};

export type AIPolicy = {
  id: string;
  name: string;
  description: string;
  state: "smart" | "always" | "never" | "after-hours";
  category: "handoff" | "response" | "permissions" | "escalation";
  details: string[];
};

export const workflowMetrics = {
  active: 14,
  performance: "+38%",
  performanceLabel: "vs. manual baseline",
  timeSavedHrs: 312,
  timeSavedDelta: "+42 hrs this week",
  automationsRun: 1842,
};

export const templates: Template[] = [
  {
    id: "tpl-new-lead",
    name: "New lead · 7-day welcome",
    description:
      "Greet a new web lead in <1 minute, qualify intent, and book a test drive within 7 days.",
    category: "Inbound",
    steps: 6,
    duration: "7 days",
    replyLift: 41,
    apptLift: 22,
    usedBy: 1240,
    recommended: true,
    preview: [
      {
        id: "s1",
        channel: "AI",
        delay: "Instant",
        title: "AI greeting + qualify intent",
        preview:
          "Hi {{first_name}} — thanks for reaching out about the {{vehicle}}. Quick question to get you the right info…",
        ai: true,
      },
      {
        id: "s2",
        channel: "SMS",
        delay: "+15 min",
        title: "Confirm best time to chat",
        preview: "Are you free for a 5-min call today between 2–4 PM?",
      },
      {
        id: "s3",
        channel: "Email",
        delay: "Day 1",
        title: "Send vehicle brochure + financing",
        preview:
          "Attached: {{vehicle}} brochure, current incentives, and a quick payment estimate.",
      },
      {
        id: "s4",
        channel: "AI",
        delay: "Day 3",
        title: "AI nudge if no reply",
        preview: "Still thinking it over? Happy to hold one for a quick test drive this weekend.",
        ai: true,
      },
      {
        id: "s5",
        channel: "Task",
        delay: "Day 5",
        title: "Rep call task",
        preview: "Hand off to assigned rep for a personal call.",
      },
      {
        id: "s6",
        channel: "SMS",
        delay: "Day 7",
        title: "Final offer + book",
        preview: "Last one in this trim left — want me to hold it for a Saturday test drive?",
      },
    ],
  },
  {
    id: "tpl-no-show",
    name: "No-show recovery",
    description:
      "Re-engage missed appointments within 24 hours and reschedule before they go cold.",
    category: "Appointment",
    steps: 4,
    duration: "3 days",
    replyLift: 58,
    apptLift: 34,
    usedBy: 890,
    recommended: true,
    preview: [
      {
        id: "s1",
        channel: "AI",
        delay: "+2 hrs",
        title: "Soft check-in",
        preview:
          "Hey {{first_name}} — we missed you today. Everything ok? Happy to find a better time.",
        ai: true,
      },
      {
        id: "s2",
        channel: "SMS",
        delay: "Day 1",
        title: "Reschedule offer",
        preview: "Two slots open tomorrow: 10 AM or 4 PM. Reply with one and I'll lock it in.",
      },
      {
        id: "s3",
        channel: "Email",
        delay: "Day 2",
        title: "Vehicle still available",
        preview: "Quick update — the {{vehicle}} is still here. Want to come by this weekend?",
      },
      {
        id: "s4",
        channel: "Task",
        delay: "Day 3",
        title: "Manager outreach",
        preview: "Escalate to sales manager for a personal call.",
      },
    ],
  },
  {
    id: "tpl-service-up",
    name: "Service-to-sales upgrade",
    description: "Identify high-equity service customers and offer a trade-in upgrade path.",
    category: "Service",
    steps: 5,
    duration: "10 days",
    replyLift: 33,
    apptLift: 19,
    usedBy: 612,
    recommended: true,
    preview: [
      {
        id: "s1",
        channel: "AI",
        delay: "Day 0",
        title: "Equity check + offer",
        preview:
          "Good news — your {{current_vehicle}} has strong trade value right now. Curious what an upgrade looks like?",
        ai: true,
      },
      {
        id: "s2",
        channel: "Email",
        delay: "Day 2",
        title: "Personalized upgrade options",
        preview: "Three vehicles matched to your driving profile, with payment estimates.",
      },
      {
        id: "s3",
        channel: "SMS",
        delay: "Day 5",
        title: "Test drive invite",
        preview: "Want to swing by this weekend? I can have one warmed up for you.",
      },
      {
        id: "s4",
        channel: "AI",
        delay: "Day 7",
        title: "AI follow-up",
        preview: "Just checking — any of those vehicles catch your eye?",
        ai: true,
      },
      {
        id: "s5",
        channel: "Task",
        delay: "Day 10",
        title: "Rep handoff",
        preview: "Personal outreach from service advisor + sales rep.",
      },
    ],
  },
  {
    id: "tpl-winback",
    name: "60-day win-back",
    description: "Reactivate cold leads with a personalized incentive and AI-led conversation.",
    category: "Win-back",
    steps: 4,
    duration: "14 days",
    replyLift: 26,
    apptLift: 12,
    usedBy: 478,
    preview: [
      {
        id: "s1",
        channel: "AI",
        delay: "Day 0",
        title: "Re-introduction",
        preview:
          "Hi {{first_name}} — circling back. New inventory + incentives just dropped on the {{vehicle}}.",
        ai: true,
      },
      {
        id: "s2",
        channel: "Email",
        delay: "Day 3",
        title: "Limited-time offer",
        preview: "$1,500 in additional incentives this month only.",
      },
      {
        id: "s3",
        channel: "SMS",
        delay: "Day 7",
        title: "Quick check-in",
        preview: "Still in the market? Happy to send fresh options.",
      },
      {
        id: "s4",
        channel: "AI",
        delay: "Day 14",
        title: "Last touch",
        preview: "If timing isn't right, no worries. I'll close the loop here.",
        ai: true,
      },
    ],
  },
  {
    id: "tpl-trade",
    name: "Trade-in appraisal nurture",
    description: "Convert online trade-in requests into in-store appointments.",
    category: "Trade-in",
    steps: 4,
    duration: "5 days",
    replyLift: 47,
    apptLift: 28,
    usedBy: 534,
    preview: [
      {
        id: "s1",
        channel: "AI",
        delay: "Instant",
        title: "Confirm details",
        preview: "Got your trade request. A few quick details to give you an accurate range…",
        ai: true,
      },
      {
        id: "s2",
        channel: "Email",
        delay: "+1 hr",
        title: "Estimated value",
        preview: "Based on what you shared, here's an estimated range.",
      },
      {
        id: "s3",
        channel: "SMS",
        delay: "Day 2",
        title: "Book in-person appraisal",
        preview: "Final value needs a 15-min look. Pick a time that works.",
      },
      {
        id: "s4",
        channel: "Task",
        delay: "Day 5",
        title: "Rep follow-up",
        preview: "Handoff to appraiser if no booking yet.",
      },
    ],
  },
  {
    id: "tpl-delivery",
    name: "Delivery + 30-day follow-up",
    description: "Smooth delivery experience and capture reviews + referrals after the sale.",
    category: "Service",
    steps: 4,
    duration: "30 days",
    replyLift: 62,
    apptLift: 0,
    usedBy: 1102,
    preview: [
      {
        id: "s1",
        channel: "Email",
        delay: "Day 0",
        title: "Welcome + owner resources",
        preview: "Welcome to the family. Here's everything you need for week one.",
      },
      {
        id: "s2",
        channel: "AI",
        delay: "Day 3",
        title: "Check-in",
        preview: "How's the {{vehicle}} treating you? Anything I can help with?",
        ai: true,
      },
      {
        id: "s3",
        channel: "SMS",
        delay: "Day 14",
        title: "Review request",
        preview: "If you're loving it, would you mind sharing a quick review?",
      },
      {
        id: "s4",
        channel: "Email",
        delay: "Day 30",
        title: "Referral offer",
        preview: "$500 referral bonus when a friend buys from us.",
      },
    ],
  },
];

export const workflows: Workflow[] = [
  {
    id: "wf-1",
    name: "New lead · 7-day welcome",
    description: "Active across all web sources. Handles greeting, qualification, and booking.",
    kind: "cadence",
    status: "active",
    category: "Inbound",
    enrolled: 247,
    replyLift: 41,
    apptLift: 22,
    timeSavedHrs: 38,
    lastRun: "2 min ago",
    steps: templates[0].preview,
  },
  {
    id: "wf-2",
    name: "No-show recovery",
    description: "Triggers automatically when an appointment is marked no-show.",
    kind: "cadence",
    status: "active",
    category: "Appointment",
    enrolled: 18,
    replyLift: 58,
    apptLift: 34,
    timeSavedHrs: 12,
    lastRun: "14 min ago",
    steps: templates[1].preview,
  },
  {
    id: "wf-3",
    name: "Service-to-sales upgrade",
    description: "Targets high-equity service customers monthly.",
    kind: "cadence",
    status: "active",
    category: "Service",
    enrolled: 92,
    replyLift: 33,
    apptLift: 19,
    timeSavedHrs: 21,
    lastRun: "1 hr ago",
    steps: templates[2].preview,
  },
  {
    id: "wf-4",
    name: "60-day win-back",
    description: "Quarterly campaign for cold leads with new incentives.",
    kind: "cadence",
    status: "paused",
    category: "Win-back",
    enrolled: 0,
    replyLift: 26,
    apptLift: 12,
    timeSavedHrs: 0,
    lastRun: "Paused 4 days ago",
    steps: templates[3].preview,
  },
  {
    id: "wf-5",
    name: "Hot lead alert",
    description: "Notify rep + manager when AI detects high buying intent.",
    kind: "trigger",
    status: "active",
    category: "Alerts",
    enrolled: 0,
    timeSavedHrs: 6,
    lastRun: "Just now",
    triggerWhen: 'AI score ≥ 85 OR keyword match ("today", "this weekend", "financing")',
    triggerThen: [
      "Notify assigned rep via SMS + push",
      "CC sales manager on next reply",
      "Pin lead to top of rep queue for 2 hours",
    ],
  },
  {
    id: "wf-6",
    name: "Inventory match",
    description: "Alert leads when their saved vehicle becomes available.",
    kind: "trigger",
    status: "active",
    category: "Inventory",
    enrolled: 0,
    timeSavedHrs: 4,
    lastRun: "32 min ago",
    triggerWhen: "New inventory matches lead saved-vehicle filters",
    triggerThen: [
      "AI sends personalized SMS with photo + link",
      "Email rep with lead context",
      "Add lead to priority queue",
    ],
  },
  {
    id: "wf-7",
    name: "Stalled deal escalation",
    description: "Escalate to manager when a hot lead goes silent for 48 hrs.",
    kind: "trigger",
    status: "draft",
    category: "Escalation",
    enrolled: 0,
    timeSavedHrs: 0,
    lastRun: "Never",
    triggerWhen: "Hot lead with no reply in 48 hours",
    triggerThen: [
      "Notify sales manager",
      "Suggest personal call from manager",
      "Pause AI follow-ups until reviewed",
    ],
  },
];

export const aiPolicies: AIPolicy[] = [
  {
    id: "pol-handoff",
    name: "AI Handoff Policy",
    description: "Controls when Drivee responds on its own vs. hands off to a human rep.",
    state: "smart",
    category: "handoff",
    details: [
      "AI handles greetings, qualification, scheduling, and FAQs autonomously.",
      "Hands off to rep on: pricing negotiation, financing terms, complaints, or low-confidence replies.",
      "Always loops in rep within 5 minutes of any handoff.",
    ],
  },
  {
    id: "pol-response",
    name: "Response behavior",
    description: "How Drivee writes replies — tone, length, and brand voice.",
    state: "smart",
    category: "response",
    details: [
      "Tone: warm, concise, dealership-professional.",
      "Max length: 2 short sentences for SMS, 4 for email.",
      "Always uses customer's first name and references their vehicle.",
    ],
  },
  {
    id: "pol-after-hours",
    name: "After-hours behavior",
    description: "What AI is allowed to do outside dealership hours.",
    state: "after-hours",
    category: "response",
    details: [
      "Replies to inbound leads instantly, even at night.",
      "Books tentative appointments for next-day confirmation.",
      'Sets expectation: "A rep will follow up first thing tomorrow."',
    ],
  },
  {
    id: "pol-permissions",
    name: "AI permissions",
    description: "What actions Drivee can take without human approval.",
    state: "smart",
    category: "permissions",
    details: [
      "Allowed: send SMS/email, book appointments, send brochures, log notes.",
      "Requires approval: pricing offers, trade values, financing pre-qualification.",
      "Never: contracts, deposits, or final pricing commitments.",
    ],
  },
  {
    id: "pol-escalation",
    name: "Escalation rules",
    description: "When AI alerts a human and how urgency is communicated.",
    state: "always",
    category: "escalation",
    details: [
      "Hot lead (score ≥ 85): notify rep within 2 minutes.",
      "Complaint detected: notify manager immediately.",
      "No-show predicted ≥ 70%: trigger Intervene workflow.",
    ],
  },
];

export const stateLabel: Record<AIPolicy["state"], { label: string; tone: string }> = {
  smart: { label: "Smart mode", tone: "bg-ai-soft text-ai ring-ai/25" },
  always: { label: "Always on", tone: "bg-success/12 text-success ring-success/25" },
  never: { label: "Off", tone: "bg-muted text-muted-foreground ring-border" },
  "after-hours": { label: "After hours only", tone: "bg-warning/15 text-warning ring-warning/30" },
};
