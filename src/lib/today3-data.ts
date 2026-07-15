export type Urgency = "HOT" | "SLIPPING" | "OVERDUE";
export type CardKind = "reply-ready" | "slipping" | "overdue";

export type LeadCard = {
  id: string;
  kind: CardKind;
  urgency: Urgency;
  customerName: string;
  contextLabel: string; // e.g. "Reply ready · Marcus Johnson · waiting 23 min"
  message?: { from: string; channel: "SMS" | "Email"; body: string };
  draft?: string;
  whyNow?: string;
  actions: string[];
};

const sarahChen: LeadCard = {
  id: "sarah-chen",
  kind: "reply-ready",
  urgency: "HOT",
  customerName: "Sarah Chen",
  contextLabel: "Reply ready · Sarah Chen · waiting 8 min",
  message: {
    from: "Sarah",
    channel: "SMS",
    body: "Hi! Is the silver RAV4 Hybrid still available? Can I come look at it tonight around 6?",
  },
  draft:
    "Hi Sarah! Yes, the silver RAV4 Hybrid is here. 6pm works great — I'll have it pulled up front for you. Anything specific you'd like to test?",
  whyNow: "returning visitor · viewed RAV4 4× · finance pre-qualified",
  actions: ["Send", "Edit", "Book", "Skip"],
};

const marcus: LeadCard = {
  id: "marcus-johnson",
  kind: "reply-ready",
  urgency: "HOT",
  customerName: "Marcus Johnson",
  contextLabel: "Reply ready · Marcus Johnson · waiting 23 min",
  message: {
    from: "Marcus",
    channel: "SMS",
    body: "What's the out-the-door price with the trade-in we discussed?",
  },
  draft:
    "Hi Marcus — with your 2019 Silverado trade at $24,800, your out-the-door on the F-150 Lariat is $52,340 including TT&L. Want me to send the worksheet?",
  whyNow: "in active negotiation · trade appraised yesterday · high intent",
  actions: ["Send", "Edit", "Book", "Skip"],
};

const priya: LeadCard = {
  id: "priya-patel",
  kind: "reply-ready",
  urgency: "HOT",
  customerName: "Priya Patel",
  contextLabel: "Reply ready · Priya Patel · waiting 1 hr",
  message: {
    from: "Priya",
    channel: "Email",
    body: "Do you offer extended test drives? I'd love to take it home overnight.",
  },
  draft:
    "Hi Priya — yes, we offer 24-hour test drives for qualified buyers. I can set one up for the CR-V Touring this weekend. What day works best?",
  actions: ["Send", "Edit", "Book", "Skip"],
};

const brian: LeadCard = {
  id: "brian-liu",
  kind: "slipping",
  urgency: "SLIPPING",
  customerName: "Brian Liu",
  contextLabel: "Slipping · Brian Liu · no reply 6 days",
  draft:
    "Hi Brian — wanted to circle back. We just got a 4Runner TRD Pro in the color you mentioned. Want me to hold it for you to see this weekend?",
  whyNow: "recent inventory match · returning visitor 2x · price-sensitive",
  actions: ["Send re-engagement", "Edit", "Mark cold"],
};

const carlos: LeadCard = {
  id: "carlos-mendez",
  kind: "overdue",
  urgency: "OVERDUE",
  customerName: "Carlos Mendez",
  contextLabel: "Overdue follow-up · Carlos Mendez · 3 days",
  draft:
    "Hi Carlos — checking in on the Tacoma TRD quote. Any questions on financing or terms? Happy to revise if needed.",
  actions: ["Send follow-up", "Edit", "Mark not interested"],
};

const megan: LeadCard = {
  id: "megan-clark",
  kind: "slipping",
  urgency: "SLIPPING",
  customerName: "Megan Clark",
  contextLabel: "Slipping · Megan Clark · 9 days",
  draft:
    "Hi Megan — wanted to make sure my last note didn't get buried. Still interested in the Camry XSE? Happy to set up a quick test drive.",
  actions: ["Send re-engagement", "Edit", "Mark cold"],
};

export type DriveeReply = {
  userText: string;
  replyText: string;
  cards: LeadCard[];
};

export const QUICK_START_REPLIES: Record<string, DriveeReply> = {
  highest: {
    userText: "Show me the 12 cold leads to re-engage",
    replyText: "I found 12 leads worth re-opening. Top 3 here — ask for more.",
    cards: [brian, megan, carlos],
  },
  drafts: {
    userText: "Show me the 6 drafts",
    replyText: "Here are your 6 ready replies, ranked by waiting time.",
    cards: [sarahChen, marcus, priya, brian, carlos, megan],
  },
  hot: {
    userText: "Show me hot leads from overnight",
    replyText: "Here are 2 leads that came in after 11pm with high engagement signals.",
    cards: [marcus, priya],
  },
  priority: {
    userText: "Who needs me most right now?",
    replyText:
      "Sarah Chen has been waiting 8 minutes and is your highest-intent lead. Start there.",
    cards: [sarahChen, carlos, brian],
  },
};

export type QuickStart = {
  key: keyof typeof QUICK_START_REPLIES | string;
  emoji: string;
  category: string;
  action: string;
  emphasis?: boolean;
};

export const QUICK_STARTS_BDC: QuickStart[] = [
  {
    key: "highest",
    emoji: "⚡",
    category: "Highest-value",
    action: "Re-engage 12 cold leads",
    emphasis: true,
  },
  { key: "drafts", emoji: "📝", category: "Drafts", action: "Review my 6 replies" },
  { key: "hot", emoji: "🔥", category: "Hot", action: "Show overnight hot leads" },
  { key: "priority", emoji: "📞", category: "Priority", action: "Who needs me most now?" },
];

export const QUICK_STARTS_MANAGER: QuickStart[] = [
  {
    key: "highest",
    emoji: "⚡",
    category: "Coaching",
    action: "Where is the team behind?",
    emphasis: true,
  },
  { key: "drafts", emoji: "📊", category: "Performance", action: "Show reps at risk" },
  { key: "hot", emoji: "🔄", category: "Reassignment", action: "What needs reassigning?" },
  { key: "priority", emoji: "📈", category: "Trends", action: "Compare vs last week" },
];

export const QUICK_STARTS_OWNER: QuickStart[] = [
  { key: "highest", emoji: "⚡", category: "Health", action: "Store snapshot", emphasis: true },
  { key: "drafts", emoji: "💰", category: "ROI", action: "Source ROI this week" },
  { key: "hot", emoji: "📉", category: "Losses", action: "Where are we losing deals?" },
  { key: "priority", emoji: "📈", category: "Trends", action: "Compare vs last week" },
];

export const SUGGESTION_CHIPS = ["Show slipping leads", "Plan my afternoon", "Draft my follow-ups"];

export function greetingForNow(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export function timeLabel(): string {
  return new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

/* ---------------- Category data (replies, slipping, appointments, top-move) ---------------- */

export type CategoryKey = "replies" | "slipping" | "handoffs" | "appointments" | "top-move";

export type ReplyTag = "HOT" | "WARM" | null;

export type ReplyItem = {
  id: string;
  name: string;
  vehicle: string;
  waiting: string;
  tag: ReplyTag;
  channel: "SMS" | "Email";
  message: string;
  draft: string;
  whyNow?: string;
};

export const REPLIES: ReplyItem[] = [
  {
    id: "sarah-chen",
    name: "Sarah Chen",
    vehicle: "2024 RAV4 Hybrid",
    waiting: "8 min",
    tag: "HOT",
    channel: "SMS",
    message:
      "Hi! Is the silver RAV4 Hybrid still available? Can I come look at it tonight around 6?",
    draft:
      "Hi Sarah! Yes, the silver RAV4 Hybrid is here. 6pm works great — I'll have it pulled up front for you. Anything specific you'd like to test?",
    whyNow: "returning visitor · viewed RAV4 4× · finance pre-qualified",
  },
  {
    id: "marcus-johnson",
    name: "Marcus Johnson",
    vehicle: "F-150 Lariat",
    waiting: "23 min",
    tag: "HOT",
    channel: "SMS",
    message: "What's the out-the-door price with the trade-in we discussed?",
    draft:
      "Hi Marcus — with your 2019 Silverado trade at $24,800, your out-the-door on the F-150 Lariat is $52,340 including TT&L. Want me to send the worksheet?",
    whyNow: "in active negotiation · trade appraised yesterday · high intent",
  },
  {
    id: "priya-patel",
    name: "Priya Patel",
    vehicle: "CR-V Touring",
    waiting: "1 hr",
    tag: "WARM",
    channel: "Email",
    message: "Do you offer extended test drives? I'd love to take it home overnight.",
    draft:
      "Hi Priya — yes, we offer 24-hour test drives for qualified buyers. I can set one up for the CR-V Touring this weekend. What day works best?",
  },
  {
    id: "hana-park",
    name: "Hana Park",
    vehicle: "Highlander",
    waiting: "1 hr 12 min",
    tag: "WARM",
    channel: "SMS",
    message: "Is the Highlander Platinum still available in white?",
    draft:
      "Hi Hana — yes, the white Highlander Platinum is still on the lot. Want me to send a few photos and reserve it for a test drive this week?",
  },
  {
    id: "diego-ramos",
    name: "Diego Ramos",
    vehicle: "Tacoma TRD",
    waiting: "32 min",
    tag: null,
    channel: "SMS",
    message: "Any chance you can do $44k out the door on the Tacoma?",
    draft:
      "Hi Diego — let me run the numbers with my manager. Can you tell me which Tacoma TRD trim you're looking at and whether you have a trade?",
  },
  {
    id: "olivia-bennett",
    name: "Olivia Bennett",
    vehicle: "Camry XSE",
    waiting: "47 min",
    tag: null,
    channel: "Email",
    message: "What financing rates are you seeing this month for well-qualified buyers?",
    draft:
      "Hi Olivia — for tier-1 credit on the Camry XSE we're seeing 4.9% for 60 months this month. Want me to pull a quick payment estimate?",
  },
];

export type SlippingTag = "SLIPPING" | "OVERDUE";

export type SlippingItem = {
  id: string;
  name: string;
  vehicle: string;
  context: string; // "last contact 6 days ago"
  tag: SlippingTag;
  channel: "SMS" | "Email";
  messageDate: string;
  message: string;
  draft: string;
  whyNow?: string;
};

export const SLIPPING: SlippingItem[] = [
  {
    id: "brian-liu",
    name: "Brian Liu",
    vehicle: "2024 4Runner",
    context: "last contact 6 days ago",
    tag: "SLIPPING",
    channel: "SMS",
    messageDate: "6 days ago",
    message: "Let me think on it. Will get back to you.",
    draft:
      "Hi Brian — wanted to circle back. We just got a 4Runner TRD Pro in the color you mentioned. Want me to hold it for you to see this weekend?",
    whyNow: "recent inventory match · returning visitor 2× · price-sensitive",
  },
  {
    id: "carlos-mendez",
    name: "Carlos Mendez",
    vehicle: "Tacoma TRD",
    context: "quote sent 3 days ago",
    tag: "OVERDUE",
    channel: "Email",
    messageDate: "3 days ago",
    message: "Thanks, will review and get back to you.",
    draft:
      "Hi Carlos — checking in on the Tacoma TRD quote. Any questions on financing or terms? Happy to revise if needed.",
    whyNow: "quote opened twice · pre-approved financing · weekend opportunity",
  },
  {
    id: "olivia-b",
    name: "Olivia Bennett",
    vehicle: "Highlander",
    context: "test drove last week",
    tag: "SLIPPING",
    channel: "SMS",
    messageDate: "7 days ago",
    message: "Loved the drive — need to talk to my husband.",
    draft:
      "Hi Olivia — just checking in! Did you get a chance to chat with your husband about the Highlander? Happy to answer any questions you both have.",
  },
  {
    id: "megan-clark",
    name: "Megan Clark",
    vehicle: "Camry XSE",
    context: "quote never opened, 9 days ago",
    tag: "SLIPPING",
    channel: "Email",
    messageDate: "9 days ago",
    message: "Can you send pricing on the XSE?",
    draft:
      "Hi Megan — wanted to make sure my last note didn't get buried. Still interested in the Camry XSE? Happy to set up a quick test drive.",
  },
];

export type AppointmentItem = {
  time: string;
  name: string;
  vehicle: string;
  status: "Confirmed" | "Confirm";
};

export const APPOINTMENTS: AppointmentItem[] = [
  { time: "10:00 AM", name: "Jordan Blake", vehicle: "RAV4 Hybrid", status: "Confirmed" },
  { time: "11:30 AM", name: "Lena Park", vehicle: "F-150 Lariat", status: "Confirmed" },
  { time: "2:00 PM", name: "Alex Romano", vehicle: "Model Y", status: "Confirm" },
  { time: "4:30 PM", name: "Hana Suzuki", vehicle: "CR-V Touring", status: "Confirmed" },
];

export const CATEGORY_COUNTS = {
  replies: REPLIES.length,
  slipping: SLIPPING.length,
  appointments: APPOINTMENTS.length,
};
