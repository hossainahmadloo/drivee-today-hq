export type Role = "bdc" | "manager" | "owner";

export type PriorityItem = {
  id: string;
  customer: string;
  initials: string;
  vehicle: string;
  waitTime: string;
  inbound: string;
  draft: string;
  reason: string;
  confidence: "Ready to send" | "Needs review" | "High-value lead";
  priority: "high" | "medium" | "low";
  channel: "SMS" | "Email" | "Web chat";
};

export const priorityQueue: PriorityItem[] = [
  {
    id: "q1",
    customer: "Sarah Chen",
    initials: "SC",
    vehicle: "2024 Toyota RAV4 Hybrid",
    waitTime: "8 min",
    inbound:
      "Hi! Is the silver RAV4 Hybrid still available? Can I come look at it tonight around 6?",
    draft:
      "Hi Sarah — yes, the 2024 RAV4 Hybrid in Silver Sky is still here. I have a 6:00 PM slot open tonight with Marcus. Want me to lock it in?",
    reason: "Returning visitor • viewed RAV4 page 4× this week • finance pre-qualified",
    confidence: "Ready to send",
    priority: "high",
    channel: "SMS",
  },
  {
    id: "q2",
    customer: "Marcus Johnson",
    initials: "MJ",
    vehicle: "2023 Ford F-150 Lariat",
    waitTime: "23 min",
    inbound: "What's the out-the-door price with the trade-in we discussed?",
    draft:
      "Hi Marcus — with your 2019 Silverado trade at $24,800, your out-the-door on the F-150 Lariat is $52,340 including TT&L. Want me to send the worksheet?",
    reason: "In active negotiation • trade appraised yesterday • high intent",
    confidence: "Needs review",
    priority: "high",
    channel: "SMS",
  },
  {
    id: "q3",
    customer: "Priya Patel",
    initials: "PP",
    vehicle: "2024 Honda CR-V Touring",
    waitTime: "1 hr",
    inbound: "Do you offer extended test drives? I'd love to take it home overnight.",
    draft:
      "Hi Priya — absolutely. We offer a 24-hour extended test drive. I just need a copy of your license and insurance. Could you swing by tomorrow morning?",
    reason: "First-time inquiry • visited 2× • premium trim interest",
    confidence: "Ready to send",
    priority: "medium",
    channel: "Email",
  },
  {
    id: "q4",
    customer: "David Kim",
    initials: "DK",
    vehicle: "2024 Tesla Model Y Long Range",
    waitTime: "2 hr",
    inbound: "What's your best price? I'm comparing with Carmax.",
    draft:
      "Hi David — happy to put together a competitive offer. Mind sharing the Carmax quote? I'll have my manager match or beat it on the Model Y today.",
    reason: "Price-shopping • cross-shopping competitor • $4k margin available",
    confidence: "High-value lead",
    priority: "high",
    channel: "Web chat",
  },
  {
    id: "q5",
    customer: "Emily Rodriguez",
    initials: "ER",
    vehicle: "2023 Chevy Equinox LT",
    waitTime: "3 hr",
    inbound: "Got the financing email — when can we sign?",
    draft:
      "Hi Emily — congrats on approval! I have openings tomorrow at 10 AM, 2 PM, or 5 PM. Which works best for signing?",
    reason: "Approved financing • ready to close • appointment overdue",
    confidence: "Ready to send",
    priority: "high",
    channel: "Email",
  },
  {
    id: "q6",
    customer: "Tom Whitaker",
    initials: "TW",
    vehicle: "2024 Honda Civic Sport",
    waitTime: "5 hr",
    inbound: "Can you tell me about the Civic Sport's gas mileage?",
    draft:
      "Hi Tom — the 2024 Civic Sport gets an EPA-estimated 33 city / 42 highway. Real-world drivers report ~37 mpg combined. Want to schedule a test drive?",
    reason: "Top of funnel • info-gathering • good follow-up candidate",
    confidence: "Ready to send",
    priority: "low",
    channel: "Web chat",
  },
];

export const appointments = [
  {
    time: "10:00 AM",
    customer: "Jordan Blake",
    vehicle: "RAV4 Hybrid",
    type: "Test drive",
    status: "confirmed" as const,
  },
  {
    time: "11:30 AM",
    customer: "Lena Park",
    vehicle: "F-150 Lariat",
    type: "Trade appraisal",
    status: "confirmed" as const,
  },
  {
    time: "2:00 PM",
    customer: "Alex Romano",
    vehicle: "Model Y",
    type: "Delivery",
    status: "needs-confirm" as const,
  },
  {
    time: "4:30 PM",
    customer: "Hana Suzuki",
    vehicle: "CR-V Touring",
    type: "Test drive",
    status: "confirmed" as const,
  },
];

export const followUps = [
  { name: "Carlos Mendez", note: "Quote sent 3 days ago", vehicle: "Tacoma TRD" },
  { name: "Olivia Bennett", note: "Test drove last week", vehicle: "Highlander" },
  { name: "Ravi Shah", note: "Awaiting trade decision", vehicle: "Bolt EUV" },
];

export const wins = [
  {
    rep: "Marcus",
    action: "closed",
    customer: "Diane Foster",
    vehicle: "Tahoe LT",
    time: "12 min ago",
  },
  {
    rep: "Sarah",
    action: "booked",
    customer: "Kyle Patterson",
    vehicle: "Mustang GT",
    time: "34 min ago",
  },
  { rep: "Jamal", action: "closed", customer: "Nina Brooks", vehicle: "CX-5", time: "1 hr ago" },
];

export const slipping = [
  { name: "Brian Liu", days: 6, vehicle: "4Runner", reason: "No reply to last 2 messages" },
  { name: "Megan Clark", days: 9, vehicle: "Camry XSE", reason: "Quote sent, never opened" },
];

// Sales Manager mock
export const reps = [
  {
    name: "Sarah Allen",
    initials: "SA",
    responseTime: "2m",
    queue: 4,
    appts: 3,
    replies: 28,
    status: "on-pace" as const,
  },
  {
    name: "Marcus Webb",
    initials: "MW",
    responseTime: "8m",
    queue: 11,
    appts: 5,
    replies: 41,
    status: "ahead" as const,
  },
  {
    name: "Jamal Reed",
    initials: "JR",
    responseTime: "21m",
    queue: 9,
    appts: 1,
    replies: 12,
    status: "needs-help" as const,
  },
  {
    name: "Priya Singh",
    initials: "PS",
    responseTime: "4m",
    queue: 6,
    appts: 4,
    replies: 33,
    status: "on-pace" as const,
  },
  {
    name: "Tony Russo",
    initials: "TR",
    responseTime: "34m",
    queue: 14,
    appts: 0,
    replies: 7,
    status: "slipping" as const,
  },
];

export const coachingFlags = [
  { rep: "Tony Russo", issue: "3 leads waiting > 30 min", severity: "high" as const },
  { rep: "Jamal Reed", issue: "Missed callback at 9:30 AM", severity: "medium" as const },
];

export const apptsAtRisk = [
  { customer: "Nora Chen", time: "3:00 PM", rep: "Tony", risk: "Unconfirmed" },
  { customer: "Sam Hayes", time: "5:30 PM", rep: "Jamal", risk: "No reminder sent" },
];

// GM/Owner mock
export const funnelData = [
  { stage: "Leads", value: 412 },
  { stage: "Engaged", value: 287 },
  { stage: "Appts set", value: 124 },
  { stage: "Showed", value: 89 },
  { stage: "Sold", value: 34 },
];

export const sources = [
  { name: "Cars.com", leads: 142, cost: "$4.2k", roi: "3.8x" },
  { name: "Walk-in", leads: 38, cost: "—", roi: "∞" },
  { name: "AutoTrader", leads: 89, cost: "$3.1k", roi: "2.4x" },
  { name: "Facebook", leads: 67, cost: "$1.8k", roi: "1.9x" },
];

export const alerts = [
  {
    title: "Lead volume down 14% WoW",
    severity: "warning" as const,
    hint: "Cars.com underperforming",
  },
  {
    title: "F-150 inventory below 5 units",
    severity: "info" as const,
    hint: "High demand, restock recommended",
  },
];
