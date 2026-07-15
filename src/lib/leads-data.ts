export type LeadStatus =
  | "New"
  | "Working"
  | "Appt set"
  | "Showed"
  | "Negotiating"
  | "Sold"
  | "Lost";

export type LeadSource =
  | "Cars.com"
  | "AutoTrader"
  | "Walk-in"
  | "Facebook"
  | "Website"
  | "Referral";

export type SegmentKey =
  | "unclaimed"
  | "hot"
  | "slipping"
  | "revival"
  | "high-value"
  | "trade-in"
  | "financed"
  | "appt-unconfirmed"
  | "warming";

export type Lead = {
  id: string;
  customer: string;
  initials: string;
  email?: string;
  phone?: string;
  vehicle: string;
  trim?: string;
  budget: number;
  status: LeadStatus;
  source: LeadSource;
  rep: string;
  lastActivity: string;
  lastActivityRel: string;
  channel: "SMS" | "Email" | "Web chat" | "Phone";
  score: number; // 0–100
  scoreReasons: string[];
  scoreBreakdown: { label: string; weight: number }[]; // sums roughly to score
  nextAction: string;
  segments: SegmentKey[];
  tradeIn?: { vehicle: string; appraised: number };
  preApproved?: boolean;
  unread?: number;
  createdAt: string;
  notes?: string;
  bestContactMethod?: "call" | "text" | "email";
};

export const segments: {
  key: SegmentKey;
  label: string;
  hint: string;
  count: number;
  tone: "ai" | "warning" | "success" | "muted";
  rationale: string;
  delta?: number; // change in count over the last few hours (live feel)
  impact?: string; // short estimated impact / value statement
}[] = [
  {
    key: "unclaimed",
    label: "Unclaimed",
    hint: "No rep assigned yet",
    count: 5,
    tone: "ai",
    rationale: "New inbound leads waiting for a rep to pick them up.",
    delta: 2,
    impact: "Assign before they cool",
  },
  {
    key: "slipping",
    label: "Slipping",
    hint: "Active leads going quiet",
    count: 12,
    tone: "warning",
    rationale: "Engagement dropped after a strong start. Worth a nudge.",
    delta: 3,
    impact: "Recover before 48h mark",
  },
  {
    key: "appt-unconfirmed",
    label: "Appt Set, Not Confirmed",
    hint: "Appointments at risk",
    count: 5,
    tone: "warning",
    rationale: "Unconfirmed appointments no-show 3× more often.",
    impact: "Confirm to cut no-shows 3×",
  },
  {
    key: "hot",
    label: "Hot Leads",
    hint: "High intent, ready to act",
    count: 7,
    tone: "ai",
    rationale: "Drivee detected purchase signals in the last 24 hours.",
    delta: 2,
    impact: "≈ $14K at risk today",
  },
];

export const leads: Lead[] = [
  {
    id: "L-2041",
    customer: "Sarah Chen",
    initials: "SC",
    vehicle: "2024 Toyota RAV4",
    trim: "Hybrid XLE",
    budget: 38500,
    status: "Working",
    source: "Website",
    rep: "Sarah Allen",
    lastActivity: "Replied to SMS",
    lastActivityRel: "8 min ago",
    channel: "SMS",
    score: 94,
    scoreReasons: ["Pre-qualified", "4 page views this week", "Asked to come in tonight"],
    scoreBreakdown: [
      { label: "Engagement velocity", weight: 28 },
      { label: "Financing approved", weight: 24 },
      { label: "Inventory match", weight: 22 },
      { label: "Recency of activity", weight: 20 },
    ],
    nextAction: "Confirm 6:00 PM test drive",
    segments: ["hot", "unclaimed", "high-value", "financed"],
    preApproved: true,
    unread: 1,
    createdAt: "2 days ago",
    bestContactMethod: "text",
    notes: "Wants Silver Sky exterior, browsed financing calculator twice.",
  },
  {
    id: "L-2039",
    customer: "Marcus Johnson",
    initials: "MJ",
    vehicle: "2023 Ford F-150",
    trim: "Lariat 4×4",
    budget: 62000,
    status: "Negotiating",
    source: "Cars.com",
    rep: "Marcus Webb",
    lastActivity: "Asked OTD price",
    lastActivityRel: "23 min ago",
    channel: "SMS",
    score: 91,
    scoreReasons: ["Trade appraised yesterday", "Active negotiation", "High intent"],
    scoreBreakdown: [
      { label: "Active negotiation", weight: 30 },
      { label: "Trade-in submitted", weight: 24 },
      { label: "Engagement velocity", weight: 20 },
      { label: "Source quality", weight: 17 },
    ],
    nextAction: "Send OTD worksheet",
    segments: ["hot", "unclaimed", "trade-in", "high-value"],
    tradeIn: { vehicle: "2019 Silverado 1500", appraised: 24800 },
    createdAt: "5 days ago",
    bestContactMethod: "call",
    notes: "Approved at 6.4% APR. Wants payment under $780/mo.",
  },
  {
    id: "L-2034",
    customer: "Priya Patel",
    initials: "PP",
    vehicle: "2024 Honda CR-V",
    trim: "Touring",
    budget: 39000,
    status: "Working",
    source: "AutoTrader",
    rep: "Priya Singh",
    lastActivity: "Asked about extended test drive",
    lastActivityRel: "1 hr ago",
    channel: "Email",
    score: 82,
    scoreReasons: ["Returning visitor", "Premium trim interest", "Polite, fast replies"],
    scoreBreakdown: [
      { label: "Trim premium", weight: 26 },
      { label: "Engagement quality", weight: 22 },
      { label: "Repeat visits", weight: 20 },
      { label: "Recency", weight: 14 },
    ],
    nextAction: "Offer 24-hr test drive slot",
    segments: ["warming", "high-value"],
    createdAt: "3 days ago",
    bestContactMethod: "text",
  },
  {
    id: "L-2031",
    customer: "David Kim",
    initials: "DK",
    vehicle: "2024 Tesla Model Y",
    trim: "Long Range",
    budget: 54000,
    status: "Working",
    source: "Website",
    rep: "Jamal Reed",
    lastActivity: "Asked best price",
    lastActivityRel: "2 hr ago",
    channel: "Web chat",
    score: 79,
    scoreReasons: ["Cross-shopping Carmax", "$4k margin available", "Decision this week"],
    scoreBreakdown: [
      { label: "Purchase timeline", weight: 24 },
      { label: "Margin available", weight: 22 },
      { label: "Cross-shop signal", weight: 18 },
      { label: "Engagement", weight: 15 },
    ],
    nextAction: "Match Carmax quote",
    segments: ["hot", "unclaimed", "high-value"],
    unread: 2,
    createdAt: "1 day ago",
    bestContactMethod: "email",
  },
  {
    id: "L-2027",
    customer: "Emily Rodriguez",
    initials: "ER",
    vehicle: "2023 Chevy Equinox",
    trim: "LT",
    budget: 31000,
    status: "Appt set",
    source: "Facebook",
    rep: "Sarah Allen",
    lastActivity: "Approved for financing",
    lastActivityRel: "3 hr ago",
    channel: "Email",
    score: 88,
    scoreReasons: ["Approved", "Picked time", "Awaiting confirmation"],
    scoreBreakdown: [
      { label: "Financing approved", weight: 30 },
      { label: "Appt scheduled", weight: 24 },
      { label: "Lead recency", weight: 18 },
      { label: "Source quality", weight: 16 },
    ],
    nextAction: "Confirm signing time",
    segments: ["financed", "appt-unconfirmed"],
    preApproved: true,
    createdAt: "6 days ago",
    bestContactMethod: "call",
  },
  {
    id: "L-1998",
    customer: "Tom Whitaker",
    initials: "TW",
    vehicle: "2024 Honda Civic",
    trim: "Sport",
    budget: 27000,
    status: "Working",
    source: "Website",
    rep: "Sarah Allen",
    lastActivity: "Asked about MPG",
    lastActivityRel: "5 hr ago",
    channel: "Web chat",
    score: 58,
    scoreReasons: ["Top of funnel", "Info gathering", "First inquiry"],
    scoreBreakdown: [
      { label: "Inventory match", weight: 18 },
      { label: "Engagement", weight: 16 },
      { label: "Channel quality", weight: 14 },
      { label: "Recency", weight: 10 },
    ],
    nextAction: "Offer test drive next week",
    segments: ["warming"],
    createdAt: "1 day ago",
    bestContactMethod: "text",
  },
  {
    id: "L-1972",
    customer: "Brian Liu",
    initials: "BL",
    vehicle: "2023 Toyota 4Runner",
    trim: "TRD Off-Road",
    budget: 49000,
    status: "Working",
    source: "Cars.com",
    rep: "Tony Russo",
    lastActivity: "No reply to last 2 messages",
    lastActivityRel: "6 days ago",
    channel: "SMS",
    score: 41,
    scoreReasons: ["Going dark", "Strong start, weak follow-through", "Inventory still matches"],
    scoreBreakdown: [
      { label: "Inventory match", weight: 18 },
      { label: "Original intent", weight: 14 },
      { label: "Lead recency", weight: -6 },
      { label: "Engagement decay", weight: -10 },
    ],
    nextAction: "Drivee revival message",
    segments: ["slipping", "revival"],
    createdAt: "12 days ago",
    bestContactMethod: "email",
  },
  {
    id: "L-1965",
    customer: "Megan Clark",
    initials: "MC",
    vehicle: "2024 Toyota Camry",
    trim: "XSE",
    budget: 33500,
    status: "Working",
    source: "Walk-in",
    rep: "Tony Russo",
    lastActivity: "Quote sent, never opened",
    lastActivityRel: "9 days ago",
    channel: "Email",
    score: 36,
    scoreReasons: ["Quote unopened", "No reply to follow-up", "Original budget aligned"],
    scoreBreakdown: [
      { label: "Original intent", weight: 20 },
      { label: "Inventory match", weight: 14 },
      { label: "Engagement decay", weight: -12 },
    ],
    nextAction: "Re-engage via SMS",
    segments: ["slipping"],
    createdAt: "16 days ago",
    bestContactMethod: "text",
  },
  {
    id: "L-1948",
    customer: "Jordan Blake",
    initials: "JB",
    vehicle: "2024 Toyota RAV4",
    trim: "Hybrid",
    budget: 36000,
    status: "Appt set",
    source: "Referral",
    rep: "Sarah Allen",
    lastActivity: "Confirmed test drive",
    lastActivityRel: "30 min ago",
    channel: "SMS",
    score: 86,
    scoreReasons: ["Confirmed appt", "Referral source", "Picked premium trim"],
    scoreBreakdown: [
      { label: "Confirmed appt", weight: 30 },
      { label: "Referral source", weight: 22 },
      { label: "Trim premium", weight: 18 },
      { label: "Recency", weight: 16 },
    ],
    nextAction: "Prep test drive at 10:00 AM",
    segments: ["high-value"],
    createdAt: "4 days ago",
    bestContactMethod: "call",
  },
  {
    id: "L-1932",
    customer: "Hana Suzuki",
    initials: "HS",
    vehicle: "2024 Honda CR-V",
    trim: "Touring",
    budget: 40000,
    status: "Appt set",
    source: "Cars.com",
    rep: "Priya Singh",
    lastActivity: "Booked 4:30 PM",
    lastActivityRel: "2 hr ago",
    channel: "SMS",
    score: 81,
    scoreReasons: ["Booked appt", "Awaiting confirmation", "High budget"],
    scoreBreakdown: [
      { label: "Appt scheduled", weight: 26 },
      { label: "Budget", weight: 22 },
      { label: "Channel responsiveness", weight: 18 },
      { label: "Recency", weight: 15 },
    ],
    nextAction: "Send confirmation reminder",
    segments: ["appt-unconfirmed", "unclaimed", "high-value"],
    createdAt: "5 days ago",
    bestContactMethod: "text",
  },
  {
    id: "L-1918",
    customer: "Alex Romano",
    initials: "AR",
    vehicle: "2024 Tesla Model Y",
    trim: "Performance",
    budget: 61000,
    status: "Showed",
    source: "Website",
    rep: "Marcus Webb",
    lastActivity: "Test drove yesterday",
    lastActivityRel: "1 day ago",
    channel: "Email",
    score: 89,
    scoreReasons: ["Test drove", "Large budget", "Mentioned trade"],
    scoreBreakdown: [
      { label: "Showed for appt", weight: 30 },
      { label: "Budget high", weight: 22 },
      { label: "Trade mentioned", weight: 20 },
      { label: "Engagement", weight: 17 },
    ],
    nextAction: "Appraise trade and quote",
    segments: ["hot", "unclaimed", "trade-in", "high-value"],
    tradeIn: { vehicle: "2021 Audi Q5", appraised: 31200 },
    createdAt: "8 days ago",
    bestContactMethod: "email",
  },
  {
    id: "L-1901",
    customer: "Carlos Mendez",
    initials: "CM",
    vehicle: "2023 Toyota Tacoma",
    trim: "TRD Sport",
    budget: 42000,
    status: "Working",
    source: "AutoTrader",
    rep: "Jamal Reed",
    lastActivity: "Quote sent 3 days ago",
    lastActivityRel: "3 days ago",
    channel: "Email",
    score: 64,
    scoreReasons: ["Quote pending", "Engaged early", "Now quiet"],
    scoreBreakdown: [
      { label: "Quote sent", weight: 22 },
      { label: "Inventory match", weight: 20 },
      { label: "Engagement decay", weight: -8 },
      { label: "Channel quality", weight: 14 },
    ],
    nextAction: "Follow up with rebate offer",
    segments: ["slipping", "revival"],
    createdAt: "10 days ago",
    bestContactMethod: "text",
  },
  {
    id: "L-1889",
    customer: "Olivia Bennett",
    initials: "OB",
    vehicle: "2024 Toyota Highlander",
    trim: "Limited",
    budget: 51000,
    status: "Working",
    source: "Walk-in",
    rep: "Sarah Allen",
    lastActivity: "Test drove last week",
    lastActivityRel: "7 days ago",
    channel: "Phone",
    score: 71,
    scoreReasons: ["Test drove", "Premium trim", "Awaiting trade decision"],
    scoreBreakdown: [
      { label: "Trim premium", weight: 22 },
      { label: "Test drove", weight: 24 },
      { label: "Trade pending", weight: 14 },
      { label: "Recency", weight: 11 },
    ],
    nextAction: "Push for trade decision",
    segments: ["high-value", "trade-in"],
    tradeIn: { vehicle: "2018 Honda Pilot", appraised: 18900 },
    createdAt: "11 days ago",
    bestContactMethod: "call",
  },
  {
    id: "L-1872",
    customer: "Ravi Shah",
    initials: "RS",
    vehicle: "2024 Chevy Bolt EUV",
    trim: "LT",
    budget: 29000,
    status: "Working",
    source: "Facebook",
    rep: "Priya Singh",
    lastActivity: "Asked about rebates",
    lastActivityRel: "2 days ago",
    channel: "SMS",
    score: 67,
    scoreReasons: ["EV intent", "Federal rebate eligible", "Returning visitor"],
    scoreBreakdown: [
      { label: "EV inventory match", weight: 20 },
      { label: "Rebate eligibility", weight: 18 },
      { label: "Repeat visits", weight: 16 },
      { label: "Engagement", weight: 13 },
    ],
    nextAction: "Send rebate-adjusted quote",
    segments: ["warming"],
    createdAt: "9 days ago",
    bestContactMethod: "text",
  },
  {
    id: "L-1858",
    customer: "Diane Foster",
    initials: "DF",
    vehicle: "2024 Chevy Tahoe",
    trim: "LT",
    budget: 68000,
    status: "Sold",
    source: "Cars.com",
    rep: "Marcus Webb",
    lastActivity: "Closed 12 min ago",
    lastActivityRel: "12 min ago",
    channel: "Phone",
    score: 100,
    scoreReasons: ["Closed", "Repeat customer", "Large deal"],
    scoreBreakdown: [{ label: "Sold", weight: 100 }],
    nextAction: "Schedule delivery",
    segments: [],
    createdAt: "14 days ago",
    bestContactMethod: "text",
  },
];

export const repList = ["Sarah Allen", "Marcus Webb", "Jamal Reed", "Priya Singh", "Tony Russo"];

export const sourceList: LeadSource[] = [
  "Cars.com",
  "AutoTrader",
  "Walk-in",
  "Facebook",
  "Website",
  "Referral",
];

export const statusList: LeadStatus[] = [
  "New",
  "Working",
  "Appt set",
  "Showed",
  "Negotiating",
  "Sold",
  "Lost",
];
