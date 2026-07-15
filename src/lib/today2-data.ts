export type Urgency = "new-reply" | "slipping" | "overdue" | "hot";
export type Priority = "high" | "medium" | "low";

export type QueueLead = {
  id: string;
  customer: string;
  initials: string;
  vehicle: string;
  channel: "SMS" | "Email" | "Phone" | "Web chat";
  priority: Priority;
  urgency: Urgency;
  hot?: boolean;
  mine?: boolean;
  score: number;
  meta: string; // subline e.g. "waiting 8 min" or "last contact 6d ago"
  bodyLabel: string;
  bodyText: string;
  draftLabel: string;
  draft: string;
  why: string;
  actionLabel: string;
};

export const queueLeads: QueueLead[] = [
  {
    id: "l1",
    customer: "Sarah Chen",
    initials: "SC",
    vehicle: "2024 Toyota RAV4 Hybrid",
    channel: "SMS",
    priority: "high",
    urgency: "new-reply",
    hot: true,
    mine: true,
    score: 96,
    meta: "waiting 8 min",
    bodyLabel: "Customer message · Sarah via SMS",
    bodyText:
      "Hi! Is the silver RAV4 Hybrid still available? Can I come look at it tonight around 6?",
    draftLabel: "Drivee suggested reply",
    draft:
      "Hi Sarah — yes, the 2024 RAV4 Hybrid in Silver Sky is here. I have a 6:00 PM slot tonight with Marcus. Want me to lock it in?",
    why: "Returning visitor · viewed RAV4 4× this week · finance pre-qualified",
    actionLabel: "Send reply",
  },
  {
    id: "l2",
    customer: "Marcus Johnson",
    initials: "MJ",
    vehicle: "2023 Ford F-150 Lariat",
    channel: "SMS",
    priority: "high",
    urgency: "new-reply",
    hot: true,
    mine: true,
    score: 93,
    meta: "waiting 23 min",
    bodyLabel: "Customer message · Marcus via SMS",
    bodyText: "What's the out-the-door price with the trade-in we discussed?",
    draftLabel: "Drivee suggested reply",
    draft:
      "Hi Marcus — with your 2019 Silverado trade at $24,800, your out-the-door on the F-150 Lariat is $52,340 including TT&L. Want the worksheet?",
    why: "In active negotiation · trade appraised yesterday · high intent",
    actionLabel: "Send reply",
  },
  {
    id: "l3",
    customer: "Carlos Mendez",
    initials: "CM",
    vehicle: "Tacoma TRD",
    channel: "Email",
    priority: "high",
    urgency: "overdue",
    mine: true,
    score: 89,
    meta: "quote sent 3d ago",
    bodyLabel: "Follow-up due · Carlos Mendez",
    bodyText: "Quote on Tacoma TRD sent Monday. No response since. Drivee suggests a gentle nudge.",
    draftLabel: "Drivee suggested follow-up",
    draft:
      "Hey Carlos — circling back on the Tacoma TRD quote. Happy to walk through the numbers or set up a time this weekend. What works?",
    why: "Quoted but no response · pre-approved financing · weekend opportunity",
    actionLabel: "Send follow-up",
  },
  {
    id: "l4",
    customer: "Brian Liu",
    initials: "BL",
    vehicle: "2024 4Runner",
    channel: "SMS",
    priority: "high",
    urgency: "slipping",
    mine: true,
    score: 86,
    meta: "last contact 6d ago",
    bodyLabel: "Last activity · Brian Liu",
    bodyText: "No reply to last 2 messages. Quote sent on 2024 4Runner.",
    draftLabel: "Drivee suggested re-engagement",
    draft:
      "Hi Brian — wanted to circle back. We just got a 4Runner that matches what you wanted, and the OEM lease cash refreshed this week. Worth a quick look?",
    why: "Recent inventory match · returning visitor 2× · price-sensitive",
    actionLabel: "Send re-engagement",
  },
  {
    id: "l5",
    customer: "Ravi Shah",
    initials: "RS",
    vehicle: "Bolt EUV",
    channel: "Phone",
    priority: "medium",
    urgency: "overdue",
    mine: true,
    score: 78,
    meta: "awaiting trade decision · due today",
    bodyLabel: "Follow-up due · Ravi Shah",
    bodyText: "Trade appraisal shared Tuesday. Ravi said he'd decide by today. No response yet.",
    draftLabel: "Drivee suggested nudge",
    draft:
      "Hi Ravi — checking in on the Bolt EUV. The trade number we discussed is good through end of day. Want to lock it in?",
    why: "Verbal commitment · trade window closing · medium intent",
    actionLabel: "Send nudge",
  },
  {
    id: "l6",
    customer: "Priya Patel",
    initials: "PP",
    vehicle: "2024 Honda CR-V Touring",
    channel: "Email",
    priority: "medium",
    urgency: "new-reply",
    mine: true,
    score: 72,
    meta: "waiting 1 hr",
    bodyLabel: "Customer message · Priya via Email",
    bodyText: "Do you offer extended test drives? I'd love to take it home overnight.",
    draftLabel: "Drivee suggested reply",
    draft:
      "Hi Priya — yes, we offer 24-hour extended test drives. Just need a copy of your license and insurance. Could you swing by tomorrow morning?",
    why: "First-time inquiry · visited 2× · premium trim interest",
    actionLabel: "Send reply",
  },
  {
    id: "l7",
    customer: "Olivia Bennett",
    initials: "OB",
    vehicle: "Highlander",
    channel: "SMS",
    priority: "medium",
    urgency: "slipping",
    mine: true,
    score: 64,
    meta: "test drove last week",
    bodyLabel: "Last activity · Olivia Bennett",
    bodyText: "Test drove the Highlander 8 days ago. Promised a follow-up — none logged.",
    draftLabel: "Drivee suggested re-engagement",
    draft:
      "Hi Olivia — wanted to follow up after your Highlander test drive. We just got a Limited trim in the color you liked. Want to come take a look?",
    why: "Hand-raiser · drove unit · matching inventory just landed",
    actionLabel: "Send re-engagement",
  },
  {
    id: "l8",
    customer: "Megan Clark",
    initials: "MC",
    vehicle: "Camry XSE",
    channel: "Email",
    priority: "low",
    urgency: "slipping",
    mine: true,
    score: 48,
    meta: "quote never opened",
    bodyLabel: "Last activity · Megan Clark",
    bodyText: "Quote on Camry XSE sent 9 days ago. Never opened.",
    draftLabel: "Drivee suggested re-engagement",
    draft:
      "Hi Megan — want to make sure you saw our Camry XSE quote. Happy to resend or rework the numbers if helpful.",
    why: "Stale lead · low engagement · last attempt before archive",
    actionLabel: "Send re-engagement",
  },
];

export const upNextAppointments = [
  {
    time: "10:00 AM",
    customer: "Jordan Blake",
    vehicle: "RAV4 Hybrid",
    status: "confirmed" as const,
  },
  {
    time: "11:30 AM",
    customer: "Lena Park",
    vehicle: "F-150 Lariat",
    status: "confirmed" as const,
  },
  {
    time: "2:00 PM",
    customer: "Alex Romano",
    vehicle: "Model Y",
    status: "needs-confirm" as const,
  },
  {
    time: "4:30 PM",
    customer: "Hana Suzuki",
    vehicle: "CR-V Touring",
    status: "confirmed" as const,
  },
];

export type RoleBrief = {
  headline: string;
  pills: { label: string; tone: "purple" | "amber" | "indigo" | "emerald" | "slate" }[];
  body: string;
  chips: { icon: string; label: string }[];
};

export const roleBriefs: Record<"bdc" | "manager" | "owner", RoleBrief> = {
  bdc: {
    headline: "Your morning is in good shape.",
    pills: [
      { label: "6 priority replies", tone: "purple" },
      { label: "2 hot overnight leads", tone: "amber" },
      { label: "4 appointments today", tone: "indigo" },
      { label: "4 min avg response · ↓ 2m", tone: "emerald" },
      { label: "Lighter than yesterday", tone: "slate" },
    ],
    body: "Drivee reviewed 47 conversations overnight, drafted 6 replies, and surfaced the leads most likely to book today. You can clear the queue before lunch.",
    chips: [
      { icon: "✨", label: "What's my highest-value move?" },
      { icon: "📝", label: "Draft all my follow-ups" },
      { icon: "🔥", label: "Show hot leads from overnight" },
      { icon: "📞", label: "Who needs me most right now?" },
    ],
  },
  manager: {
    headline: "Two interventions worth your time.",
    pills: [
      { label: "Tony — 3 SLA breaches", tone: "amber" },
      { label: "Marcus ahead of pace", tone: "emerald" },
      { label: "2 appts need confirm", tone: "indigo" },
    ],
    body: "Drivee scanned the team's morning activity. Coaching and confirmation are the two highest-leverage moves before noon.",
    chips: [
      { icon: "📊", label: "Where is my team behind?" },
      { icon: "🎯", label: "Coaching opportunities today" },
      { icon: "⚠️", label: "Reps at risk this week" },
      { icon: "🔄", label: "What needs reassignment?" },
    ],
  },
  owner: {
    headline: "Store is steady, with one signal to investigate.",
    pills: [
      { label: "Health 86", tone: "emerald" },
      { label: "Cars.com −14%", tone: "amber" },
      { label: "F-150 stock low", tone: "indigo" },
    ],
    body: "Drivee analyzed yesterday's funnel and source mix. Revenue pace is on plan; one source is underperforming and worth a closer look.",
    chips: [
      { icon: "🏪", label: "Store health snapshot" },
      { icon: "💰", label: "Source ROI this week" },
      { icon: "📉", label: "Where are we losing deals?" },
      { icon: "📅", label: "Compare vs. last week" },
    ],
  },
};
