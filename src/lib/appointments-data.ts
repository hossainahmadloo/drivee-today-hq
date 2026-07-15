export type ApptStage = "Not confirmed" | "Confirmed" | "At Risk" | "Showed" | "No-Show";
export type ApptOutcome = "Sold" | "Still shopping" | "Walked" | "No-show" | "Rescheduled";
export type ApptPurpose =
  | "Test drive"
  | "Trade appraisal"
  | "Delivery"
  | "Finance signing"
  | "Service consult";

export type Intervention = {
  id: string;
  label: string;
  description: string;
  channel: "SMS" | "Email" | "Call";
  expectedLift: number; // pts of show probability
  recommended?: boolean;
};

export type RecoveryAttempt = {
  channel: "SMS" | "Email" | "Call" | "AI";
  label: string;
  rel: string;
  by: "AI" | "Rep";
};

export type RecoveryStatus =
  | "Awaiting outreach"
  | "AI cadence active"
  | "AI text drafted"
  | "Awaiting customer reply"
  | "Reschedule offered"
  | "Recovered";

export type Appointment = {
  id: string;
  customer: string;
  initials: string;
  vehicle: string;
  purpose: ApptPurpose;
  rep: string;
  repInitials: string;
  dayOffset: number; // 0 = today
  time: string;
  durationMin: number;
  stage: ApptStage;
  showProbability: number; // 0–100
  showSignals: { label: string; positive: boolean }[];
  confirmed: boolean;
  confirmedAt?: string;
  leadScore: number;
  priority: "high" | "medium" | "low";
  nextAction: string;
  riskReason?: string;
  interventions?: Intervention[];
  outcome?: ApptOutcome;
  outcomeNote?: string;
  prepChecklist: { label: string; done: boolean }[];
  lastMessage?: { from: "customer" | "rep" | "ai"; text: string; rel: string };
  notes?: string;
  budget: number;
  createdRel: string;
  // No-show / recovery context
  noShowAt?: string; // e.g. "Yesterday 5:00 PM"
  noShowReason?: string;
  recoveryStatus?: RecoveryStatus;
  recoveryRecommendation?: string;
  recoveryAttempts?: RecoveryAttempt[];
  recoveryValue?: number; // pipeline $ exposed if recovered
};

const dayLabels = ["Today", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export function dayLabel(offset: number) {
  return dayLabels[offset] ?? `+${offset}d`;
}

export const appointments: Appointment[] = [
  {
    id: "A-3001",
    customer: "Jordan Blake",
    initials: "JB",
    vehicle: "2024 Toyota RAV4 Hybrid",
    purpose: "Test drive",
    rep: "Sarah Allen",
    repInitials: "SA",
    dayOffset: 0,
    time: "10:00 AM",
    durationMin: 45,
    stage: "Confirmed",
    showProbability: 92,
    showSignals: [
      { label: "Confirmed via SMS 30m ago", positive: true },
      { label: "Replied within 4 min historically", positive: true },
      { label: "Referral source", positive: true },
    ],
    confirmed: true,
    confirmedAt: "30 min ago",
    leadScore: 86,
    priority: "high",
    nextAction: "Prep vehicle at bay 2",
    prepChecklist: [
      { label: "Pull RAV4 Hybrid XLE from lot", done: true },
      { label: "Print buyer's order draft", done: true },
      { label: "Charge to full + clean cabin", done: false },
      { label: "Confirm route for test drive", done: false },
    ],
    lastMessage: {
      from: "customer",
      text: "Confirmed — see you at 10!",
      rel: "30 min ago",
    },
    budget: 36000,
    createdRel: "4 days ago",
  },
  {
    id: "A-3002",
    customer: "Lena Park",
    initials: "LP",
    vehicle: "2023 Ford F-150 Lariat",
    purpose: "Trade appraisal",
    rep: "Marcus Webb",
    repInitials: "MW",
    dayOffset: 0,
    time: "11:30 AM",
    durationMin: 30,
    stage: "Confirmed",
    showProbability: 88,
    showSignals: [
      { label: "Trade photos uploaded", positive: true },
      { label: "Confirmed yesterday", positive: true },
      { label: "First-time visitor", positive: false },
    ],
    confirmed: true,
    confirmedAt: "Yesterday 4:12 PM",
    leadScore: 78,
    priority: "medium",
    nextAction: "Have appraiser ready by 11:20",
    prepChecklist: [
      { label: "Pre-screen VIN report", done: true },
      { label: "Block appraiser calendar", done: true },
      { label: "Pull comparable F-150 inventory", done: false },
    ],
    lastMessage: { from: "rep", text: "See you at 11:30 — ask for Marcus.", rel: "1 hr ago" },
    budget: 62000,
    createdRel: "6 days ago",
  },
  {
    id: "A-3003",
    customer: "Alex Romano",
    initials: "AR",
    vehicle: "2024 Tesla Model Y Performance",
    purpose: "Delivery",
    rep: "Marcus Webb",
    repInitials: "MW",
    dayOffset: 0,
    time: "2:00 PM",
    durationMin: 60,
    stage: "At Risk",
    showProbability: 42,
    showSignals: [
      { label: "Unconfirmed — 0 replies in 18h", positive: false },
      { label: "Read receipt seen yesterday", positive: true },
      { label: "Trade still pending", positive: false },
    ],
    confirmed: false,
    leadScore: 89,
    priority: "high",
    nextAction: "Call to confirm + offer Uber credit",
    riskReason:
      "Customer hasn't confirmed delivery, and trade-in question from Friday is still unanswered.",
    interventions: [
      {
        id: "i1",
        label: "AI confirm call",
        description: "Drivee places a 30-second confirmation call with one-tap reschedule.",
        channel: "Call",
        expectedLift: 28,
        recommended: true,
      },
      {
        id: "i2",
        label: "Send personal SMS",
        description: "Marcus sends a short, personal note with the trade answer attached.",
        channel: "SMS",
        expectedLift: 22,
      },
      {
        id: "i3",
        label: "Offer Uber credit",
        description: "Send a $25 ride credit if transportation is the blocker.",
        channel: "SMS",
        expectedLift: 14,
      },
    ],
    prepChecklist: [
      { label: "PDI complete", done: true },
      { label: "Plates + paperwork ready", done: true },
      { label: "Trade payoff confirmed", done: false },
    ],
    lastMessage: {
      from: "rep",
      text: "Hey Alex — still on for 2 PM today? Wanted to lock the delivery slot.",
      rel: "18 hr ago",
    },
    budget: 61000,
    createdRel: "8 days ago",
  },
  {
    id: "A-3004",
    customer: "Hana Suzuki",
    initials: "HS",
    vehicle: "2024 Honda CR-V Touring",
    purpose: "Test drive",
    rep: "Priya Singh",
    repInitials: "PS",
    dayOffset: 0,
    time: "4:30 PM",
    durationMin: 45,
    stage: "Confirmed",
    showProbability: 81,
    showSignals: [
      { label: "Confirmed 2 hr ago", positive: true },
      { label: "Booked through self-serve link", positive: true },
      { label: "Long drive (28 mi)", positive: false },
    ],
    confirmed: true,
    confirmedAt: "2 hr ago",
    leadScore: 81,
    priority: "medium",
    nextAction: "Send reminder w/ parking instructions",
    prepChecklist: [
      { label: "CR-V Touring detailed", done: true },
      { label: "Reserve parking spot 4", done: false },
    ],
    lastMessage: { from: "customer", text: "Booked the 4:30 PM slot, thanks!", rel: "2 hr ago" },
    budget: 40000,
    createdRel: "5 days ago",
  },
  {
    id: "A-3005",
    customer: "Sam Hayes",
    initials: "SH",
    vehicle: "2023 Chevy Equinox LT",
    purpose: "Test drive",
    rep: "Jamal Reed",
    repInitials: "JR",
    dayOffset: 0,
    time: "5:30 PM",
    durationMin: 45,
    stage: "At Risk",
    showProbability: 38,
    showSignals: [
      { label: "No reminder sent yet", positive: false },
      { label: "Booked 9 days ago", positive: false },
      { label: "Engaged on Cars.com listing", positive: true },
    ],
    confirmed: false,
    leadScore: 64,
    priority: "medium",
    nextAction: "Send reminder + confirmation ask",
    riskReason: "No reminder went out, and the booking is over a week old.",
    interventions: [
      {
        id: "i1",
        label: "Send AI reminder + confirm",
        description: "Drivee sends a friendly reminder with one-tap confirm and reschedule.",
        channel: "SMS",
        expectedLift: 31,
        recommended: true,
      },
      {
        id: "i2",
        label: "Email recap + directions",
        description: "Send vehicle recap, directions, and your business card via email.",
        channel: "Email",
        expectedLift: 18,
      },
    ],
    prepChecklist: [
      { label: "Pull Equinox LT", done: false },
      { label: "Check insurance scan", done: false },
    ],
    budget: 31000,
    createdRel: "10 days ago",
  },
  {
    id: "A-3006",
    customer: "Nora Chen",
    initials: "NC",
    vehicle: "2024 Toyota Highlander Limited",
    purpose: "Finance signing",
    rep: "Tony Russo",
    repInitials: "TR",
    dayOffset: 0,
    time: "3:00 PM",
    durationMin: 60,
    stage: "At Risk",
    showProbability: 51,
    showSignals: [
      { label: "Approval expires Friday", positive: true },
      { label: "Asked about rates yesterday", positive: false },
      { label: "Hasn't picked exact trim", positive: false },
    ],
    confirmed: false,
    leadScore: 73,
    priority: "high",
    nextAction: "Lock trim + reconfirm signing",
    riskReason:
      "Customer is wavering on rate. Without a quick re-confirm, signing slips to next week.",
    interventions: [
      {
        id: "i1",
        label: "Manager rate review call",
        description: "Have GM call with a 0.4% buy-down option to lock the deal.",
        channel: "Call",
        expectedLift: 26,
        recommended: true,
      },
      {
        id: "i2",
        label: "AI confirmation + rate sheet",
        description: "Drivee sends current rate sheet with a confirm-or-reschedule prompt.",
        channel: "SMS",
        expectedLift: 19,
      },
    ],
    prepChecklist: [
      { label: "Print final paperwork", done: false },
      { label: "F&I menu prepared", done: true },
    ],
    budget: 51000,
    createdRel: "12 days ago",
  },
  {
    id: "A-3007",
    customer: "Diane Foster",
    initials: "DF",
    vehicle: "2024 Chevy Tahoe LT",
    purpose: "Delivery",
    rep: "Marcus Webb",
    repInitials: "MW",
    dayOffset: 0,
    time: "9:00 AM",
    durationMin: 60,
    stage: "Showed",
    showProbability: 100,
    showSignals: [
      { label: "Arrived on time", positive: true },
      { label: "Walked the lot", positive: true },
    ],
    confirmed: true,
    confirmedAt: "Yesterday",
    leadScore: 92,
    priority: "high",
    nextAction: "Log outcome",
    prepChecklist: [{ label: "Delivery complete", done: true }],
    budget: 68000,
    createdRel: "9 days ago",
  },
  {
    id: "A-3008",
    customer: "Kyle Patterson",
    initials: "KP",
    vehicle: "2024 Ford Mustang GT",
    purpose: "Test drive",
    rep: "Sarah Allen",
    repInitials: "SA",
    dayOffset: 0,
    time: "8:30 AM",
    durationMin: 30,
    stage: "Showed",
    showProbability: 100,
    showSignals: [{ label: "Showed and engaged 38 min", positive: true }],
    confirmed: true,
    leadScore: 84,
    priority: "high",
    nextAction: "Send pricing follow-up",
    outcome: "Still shopping",
    outcomeNote: "Comparing against Camaro SS at Westside. Wants OTD by Wednesday.",
    prepChecklist: [{ label: "Test drive logged", done: true }],
    budget: 46000,
    createdRel: "3 days ago",
  },
  {
    id: "A-3009",
    customer: "Priya Patel",
    initials: "PP",
    vehicle: "2024 Honda CR-V Touring",
    purpose: "Test drive",
    rep: "Priya Singh",
    repInitials: "PS",
    dayOffset: 1,
    time: "10:30 AM",
    durationMin: 45,
    stage: "Not confirmed",
    showProbability: 74,
    showSignals: [
      { label: "Booked 1 hr ago", positive: true },
      { label: "Awaiting confirmation", positive: false },
    ],
    confirmed: false,
    leadScore: 82,
    priority: "medium",
    nextAction: "Send confirmation SMS tonight",
    prepChecklist: [{ label: "Hold CR-V Touring", done: true }],
    budget: 39000,
    createdRel: "3 days ago",
  },
  {
    id: "A-3010",
    customer: "Sarah Chen",
    initials: "SC",
    vehicle: "2024 Toyota RAV4 Hybrid XLE",
    purpose: "Test drive",
    rep: "Sarah Allen",
    repInitials: "SA",
    dayOffset: 0,
    time: "6:00 PM",
    durationMin: 45,
    stage: "Not confirmed",
    showProbability: 87,
    showSignals: [
      { label: "Booked tonight, replied <5 min", positive: true },
      { label: "Pre-qualified financing", positive: true },
    ],
    confirmed: false,
    leadScore: 94,
    priority: "high",
    nextAction: "Auto-confirm 2 hrs prior",
    prepChecklist: [
      { label: "Hold Silver Sky RAV4 XLE", done: true },
      { label: "Print pre-qual snapshot", done: false },
    ],
    budget: 38500,
    createdRel: "2 days ago",
  },
  {
    id: "A-3011",
    customer: "Marcus Johnson",
    initials: "MJ",
    vehicle: "2023 Ford F-150 Lariat",
    purpose: "Finance signing",
    rep: "Marcus Webb",
    repInitials: "MW",
    dayOffset: 2,
    time: "1:00 PM",
    durationMin: 60,
    stage: "Not confirmed",
    showProbability: 79,
    showSignals: [
      { label: "Active negotiation", positive: true },
      { label: "OTD worksheet pending", positive: false },
    ],
    confirmed: false,
    leadScore: 91,
    priority: "high",
    nextAction: "Send worksheet then confirm",
    prepChecklist: [{ label: "Finalize OTD", done: false }],
    budget: 62000,
    createdRel: "5 days ago",
  },
  {
    id: "A-3012",
    customer: "Brian Liu",
    initials: "BL",
    vehicle: "2023 Toyota 4Runner TRD",
    purpose: "Test drive",
    rep: "Tony Russo",
    repInitials: "TR",
    dayOffset: 3,
    time: "11:00 AM",
    durationMin: 45,
    stage: "At Risk",
    showProbability: 33,
    showSignals: [
      { label: "Hasn't replied in 6 days", positive: false },
      { label: "Inventory still matches", positive: true },
    ],
    confirmed: false,
    leadScore: 41,
    priority: "low",
    nextAction: "Drivee revival + reconfirm",
    riskReason: "Lead has gone dark for 6 days; appointment likely needs to be rebooked.",
    interventions: [
      {
        id: "i1",
        label: "AI revival message",
        description: "Send a personalized 'still interested?' note with new inventory match.",
        channel: "SMS",
        expectedLift: 24,
        recommended: true,
      },
      {
        id: "i2",
        label: "Reschedule offer",
        description: "Offer two new time slots and a no-pressure walk-around.",
        channel: "SMS",
        expectedLift: 17,
      },
    ],
    prepChecklist: [{ label: "Pending revival", done: false }],
    budget: 49000,
    createdRel: "12 days ago",
  },
  {
    id: "A-3013",
    customer: "Olivia Bennett",
    initials: "OB",
    vehicle: "2024 Toyota Highlander Limited",
    purpose: "Trade appraisal",
    rep: "Sarah Allen",
    repInitials: "SA",
    dayOffset: 4,
    time: "9:30 AM",
    durationMin: 30,
    stage: "Not confirmed",
    showProbability: 70,
    showSignals: [
      { label: "Returning customer", positive: true },
      { label: "Long lead time (7d)", positive: false },
    ],
    confirmed: false,
    leadScore: 71,
    priority: "medium",
    nextAction: "Send reminder 24h prior",
    prepChecklist: [{ label: "Pull Pilot comps", done: false }],
    budget: 51000,
    createdRel: "11 days ago",
  },
  {
    id: "A-3014",
    customer: "Carlos Mendez",
    initials: "CM",
    vehicle: "2023 Toyota Tacoma TRD Sport",
    purpose: "Test drive",
    rep: "Jamal Reed",
    repInitials: "JR",
    dayOffset: -1,
    time: "3:30 PM",
    durationMin: 45,
    stage: "Showed",
    showProbability: 100,
    showSignals: [{ label: "Showed", positive: true }],
    confirmed: true,
    leadScore: 64,
    priority: "medium",
    nextAction: "Sold — kick off delivery",
    outcome: "Sold",
    outcomeNote: "Bought TRD Sport, picking up Saturday.",
    prepChecklist: [{ label: "Closed", done: true }],
    budget: 42000,
    createdRel: "10 days ago",
  },
  {
    id: "A-3015",
    customer: "Megan Clark",
    initials: "MC",
    vehicle: "2024 Toyota Camry XSE",
    purpose: "Test drive",
    rep: "Tony Russo",
    repInitials: "TR",
    dayOffset: -2,
    time: "5:00 PM",
    durationMin: 30,
    stage: "No-Show",
    showProbability: 100,
    showSignals: [],
    confirmed: false,
    leadScore: 36,
    priority: "low",
    nextAction: "Send AI recovery text + reschedule offer",
    outcome: "No-show",
    outcomeNote: "Never opened the quote. Has actively browsed Camry inventory since.",
    noShowAt: "2 days ago · 5:00 PM",
    noShowReason: "No reply to day-of reminder. Likely got tied up at work.",
    recoveryStatus: "AI cadence active",
    recoveryRecommendation: "Send a low-pressure reschedule text with two evening slots this week.",
    recoveryAttempts: [
      { channel: "AI", label: "Drivee day-after recovery text", rel: "1 day ago", by: "AI" },
      { channel: "Email", label: "AI sent reschedule offer (2 slots)", rel: "8 hr ago", by: "AI" },
    ],
    recoveryValue: 33500,
    prepChecklist: [{ label: "Closed as no-show", done: true }],
    budget: 33500,
    createdRel: "16 days ago",
  },
  {
    id: "A-3016",
    customer: "Ravi Shah",
    initials: "RS",
    vehicle: "2024 Chevy Bolt EUV LT",
    purpose: "Test drive",
    rep: "Priya Singh",
    repInitials: "PS",
    dayOffset: 1,
    time: "2:00 PM",
    durationMin: 45,
    stage: "Confirmed",
    showProbability: 76,
    showSignals: [
      { label: "Replied within 2 min", positive: true },
      { label: "Asked about rebates", positive: true },
    ],
    confirmed: true,
    confirmedAt: "1 hr ago",
    leadScore: 67,
    priority: "medium",
    nextAction: "Send rebate-adjusted pricing",
    prepChecklist: [{ label: "Charge Bolt EUV to 80%", done: false }],
    budget: 29000,
    createdRel: "9 days ago",
  },
  {
    id: "A-3017",
    customer: "Devon Walsh",
    initials: "DW",
    vehicle: "2024 Ford Bronco Outer Banks",
    purpose: "Test drive",
    rep: "Sarah Allen",
    repInitials: "SA",
    dayOffset: -1,
    time: "11:00 AM",
    durationMin: 45,
    stage: "No-Show",
    showProbability: 100,
    showSignals: [],
    confirmed: true,
    leadScore: 78,
    priority: "high",
    nextAction: "AI recovery call — high intent, missed once",
    outcome: "No-show",
    outcomeNote: "Confirmed yesterday morning, then went silent.",
    noShowAt: "Yesterday · 11:00 AM",
    noShowReason: "Last-minute work conflict (mentioned in earlier text).",
    recoveryStatus: "Awaiting customer reply",
    recoveryRecommendation:
      "Drivee suggests an AI recovery call — Devon prefers voice and replies same day.",
    recoveryAttempts: [
      { channel: "SMS", label: "Sarah sent personal reschedule note", rel: "20 hr ago", by: "Rep" },
      {
        channel: "AI",
        label: "Drivee follow-up text with 3 evening slots",
        rel: "4 hr ago",
        by: "AI",
      },
    ],
    recoveryValue: 52000,
    prepChecklist: [{ label: "Hold Outer Banks for 48h", done: true }],
    budget: 52000,
    createdRel: "8 days ago",
  },
  {
    id: "A-3018",
    customer: "Ana Reyes",
    initials: "AR",
    vehicle: "2024 Hyundai Tucson SEL",
    purpose: "Trade appraisal",
    rep: "Priya Singh",
    repInitials: "PS",
    dayOffset: -3,
    time: "1:30 PM",
    durationMin: 30,
    stage: "No-Show",
    showProbability: 100,
    showSignals: [],
    confirmed: false,
    leadScore: 58,
    priority: "medium",
    nextAction: "Send recovery text with new trade estimate",
    outcome: "No-show",
    outcomeNote: "Never confirmed; KBB value dropped $400 since booking.",
    noShowAt: "3 days ago · 1:30 PM",
    noShowReason: "Likely got cold feet on trade value.",
    recoveryStatus: "AI text drafted",
    recoveryRecommendation: "Send updated trade range + a 15-min express appraisal slot.",
    recoveryAttempts: [
      {
        channel: "AI",
        label: "Drivee drafted recovery text — awaiting approval",
        rel: "1 hr ago",
        by: "AI",
      },
    ],
    recoveryValue: 31000,
    prepChecklist: [{ label: "Refresh KBB trade range", done: false }],
    budget: 31000,
    createdRel: "11 days ago",
  },
];

// Aggregated metrics for hero
export const apptMetrics = {
  aiSaveRate: 73, // % of at-risk appointments saved by Drivee in last 30d
  aiSaveDelta: "+11 pts vs last 30d",
  aiSavesThisWeek: 14,
  todayCount: appointments.filter((a) => a.dayOffset === 0).length,
  todayConfirmed: appointments.filter((a) => a.dayOffset === 0 && a.confirmed).length,
  atRiskWeek: appointments.filter(
    (a) => a.dayOffset >= 0 && a.dayOffset <= 6 && a.stage === "At Risk",
  ).length,
  atRiskValue: 184,
  showRate30d: 81,
  showRateDelta: "+4 pts vs prior 30d",
  noShowWeek: appointments.filter((a) => a.stage === "No-Show").length,
  noShowNeedsRecovery: appointments.filter(
    (a) =>
      a.stage === "No-Show" &&
      (a.recoveryStatus === "Awaiting outreach" ||
        a.recoveryStatus === "AI text drafted" ||
        a.recoveryStatus === "Awaiting customer reply"),
  ).length,
  noShowRecoverableValue: Math.round(
    appointments
      .filter((a) => a.stage === "No-Show")
      .reduce((sum, a) => sum + (a.recoveryValue ?? a.budget), 0) / 1000,
  ),
};

export const weekTimeline = Array.from({ length: 7 }).map((_, i) => {
  const dayAppts = appointments.filter((a) => a.dayOffset === i);
  const atRisk = dayAppts.filter((a) => a.stage === "At Risk").length;
  const confirmed = dayAppts.filter((a) => a.confirmed).length;
  return {
    offset: i,
    label: dayLabel(i),
    total: dayAppts.length,
    atRisk,
    confirmed,
    isToday: i === 0,
  };
});

export const stageOrder: ApptStage[] = [
  "Not confirmed",
  "Confirmed",
  "At Risk",
  "Showed",
  "No-Show",
];
export const stageDescriptions: Record<ApptStage, string> = {
  "Not confirmed": "Booked, awaiting confirmation",
  Confirmed: "Customer confirmed",
  "At Risk": "Needs intervention to save",
  Showed: "Customer arrived",
  "No-Show": "Missed — actively recovering",
};
