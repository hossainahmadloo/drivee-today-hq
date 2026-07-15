export type SkillKey = "discovery" | "objection" | "followup" | "appointment" | "trade" | "tone";

export type Skill = {
  key: SkillKey;
  label: string;
  level: number; // 1-5
  progress: number; // 0-100 toward next level
  trend: "up" | "flat" | "down";
  delta: string;
  summary: string;
};

export const repSkills: Skill[] = [
  {
    key: "discovery",
    label: "Discovery questions",
    level: 4,
    progress: 72,
    trend: "up",
    delta: "+6 this week",
    summary: "You're surfacing budget and timing earlier in the conversation.",
  },
  {
    key: "objection",
    label: "Objection handling",
    level: 3,
    progress: 48,
    trend: "up",
    delta: "+3 this week",
    summary: "Stronger reframes on price — keep leaning on value language.",
  },
  {
    key: "followup",
    label: "Follow-up consistency",
    level: 5,
    progress: 92,
    trend: "flat",
    delta: "Steady",
    summary: "Top of team — nobody slipped past 24h this week.",
  },
  {
    key: "appointment",
    label: "Appointment setting",
    level: 4,
    progress: 66,
    trend: "up",
    delta: "+2 set rate",
    summary: "Confirmation language is landing — fewer no-shows.",
  },
  {
    key: "trade",
    label: "Trade-in conversations",
    level: 2,
    progress: 34,
    trend: "up",
    delta: "Growing",
    summary: "Practice anchoring on equity, not payment.",
  },
  {
    key: "tone",
    label: "Warmth & tone",
    level: 4,
    progress: 80,
    trend: "up",
    delta: "+9 sentiment",
    summary: "Customers responded warmer this week — keep using their first name.",
  },
];

export type GrowthMoment = {
  id: string;
  when: string;
  customer: string;
  skill: SkillKey;
  skillLabel: string;
  positive: boolean;
  headline: string;
  what: string;
  better: string;
  excerpt: string;
};

export const growthMoments: GrowthMoment[] = [
  {
    id: "g1",
    when: "Yesterday · 4:12 PM",
    customer: "Sarah Chen",
    skill: "discovery",
    skillLabel: "Discovery",
    positive: true,
    headline: "Strong open — you anchored on her timeline first",
    what: "You asked about her need-by date before pricing. That set the entire conversation up well.",
    better:
      "Next time, follow with a soft budget question in the same beat — most leads will share when timing is already on the table.",
    excerpt: '"When are you hoping to be in something new?" — great move before talking trim.',
  },
  {
    id: "g2",
    when: "Tuesday · 11:40 AM",
    customer: "Marcus Johnson",
    skill: "objection",
    skillLabel: "Objection handling",
    positive: false,
    headline: "Price objection — try reframing on monthly value",
    what: 'When Marcus said "that\'s a lot", the reply jumped straight to a discount.',
    better:
      "Try acknowledging first (\"That makes sense — it's a real number\"), then reframe on what's included vs. the comparable.",
    excerpt: '"I can knock $500 off" — works, but trains buyers to keep pushing.',
  },
  {
    id: "g3",
    when: "Monday · 9:02 AM",
    customer: "Priya Patel",
    skill: "tone",
    skillLabel: "Warmth & tone",
    positive: true,
    headline: "Beautifully warm follow-up after the test drive",
    what: "Personal, specific, no template feel. Priya replied within 8 minutes.",
    better: "Use this as your template for post-test-drive notes — it's working.",
    excerpt: '"Loved that you noticed the panoramic roof — it\'s my favorite part too."',
  },
];

export type Goal = {
  id: string;
  label: string;
  target: string;
  progress: number;
  on: "track" | "ahead" | "behind";
  source: "self" | "ai";
};

export const repGoals: Goal[] = [
  {
    id: "go1",
    label: "Set 18 appointments this week",
    target: "14 / 18",
    progress: 78,
    on: "track",
    source: "self",
  },
  {
    id: "go2",
    label: "Reply to every hot lead under 5 minutes",
    target: "92% met",
    progress: 92,
    on: "ahead",
    source: "self",
  },
  {
    id: "go3",
    label: "Practice trade-in conversations 3× this week",
    target: "1 / 3 sessions",
    progress: 33,
    on: "behind",
    source: "ai",
  },
];

export type PracticeDrill = {
  id: string;
  title: string;
  skill: SkillKey;
  skillLabel: string;
  minutes: number;
  why: string;
};

export const practiceLibrary: PracticeDrill[] = [
  {
    id: "p1",
    title: "Anchoring on equity, not payment",
    skill: "trade",
    skillLabel: "Trade-in",
    minutes: 6,
    why: "Recommended — your trade conversations dropped value language this week.",
  },
  {
    id: "p2",
    title: "The acknowledge → reframe → ask sequence",
    skill: "objection",
    skillLabel: "Objections",
    minutes: 8,
    why: "Pairs with your Tuesday call with Marcus.",
  },
  {
    id: "p3",
    title: "Setting confirmed appointments over SMS",
    skill: "appointment",
    skillLabel: "Appointments",
    minutes: 5,
    why: "Quick win — your confirmation rate is already trending up.",
  },
];

export type ReviewItem = {
  id: string;
  rep: string;
  initials: string;
  customer: string;
  channel: "Call" | "SMS" | "Email";
  when: string;
  skill: SkillKey;
  skillLabel: string;
  severity: "celebrate" | "coach" | "watch";
  headline: string;
  note: string;
  excerpt: string;
};

export const reviewQueue: ReviewItem[] = [
  {
    id: "r1",
    rep: "Sarah Chen",
    initials: "SC",
    customer: "Marcus Johnson · F-150 Lariat",
    channel: "SMS",
    when: "Yesterday · 4:12 PM",
    skill: "objection",
    skillLabel: "Objection handling",
    severity: "coach",
    headline: "Jumped to discount on first price pushback",
    note: "Sarah offered $500 off within 90 seconds of Marcus saying 'that's a lot'. No reframe attempt. Worth a 5-min coach — she handles this well in person, just defaults to discount over SMS.",
    excerpt:
      'Marcus: "That\'s a lot honestly." Sarah: "I can knock $500 off if you can come by today."',
  },
  {
    id: "r2",
    rep: "Tony Reyes",
    initials: "TR",
    customer: "Priya Patel · CR-V Touring",
    channel: "Call",
    when: "Yesterday · 2:30 PM",
    skill: "discovery",
    skillLabel: "Discovery",
    severity: "celebrate",
    headline: "Beautifully run discovery — flag for the team",
    note: "Tony spent the first 6 minutes on Priya's needs before any product talk. Surfaced timing, budget, and trade-in without it feeling like a survey. Worth sharing in Friday's huddle.",
    excerpt:
      '"Before we get into trims, what would make this car feel like a win for your family?"',
  },
  {
    id: "r3",
    rep: "Marcus Lee",
    initials: "ML",
    customer: "David Kim · Tacoma TRD",
    channel: "SMS",
    when: "Monday · 10:15 AM",
    skill: "followup",
    skillLabel: "Follow-up",
    severity: "watch",
    headline: "32-hour gap on a hot lead",
    note: "David asked about availability Sunday night. Marcus replied Tuesday morning. Lead went cold — competitor likely. Pattern for Marcus on weekend leads — third time this month.",
    excerpt: 'Lead: Sun 8:42 PM — "Is the TRD Off-Road still on the lot?" Reply: Tue 9:14 AM.',
  },
  {
    id: "r4",
    rep: "Diane Park",
    initials: "DP",
    customer: "Jenna Holt · 4Runner",
    channel: "Call",
    when: "Monday · 3:45 PM",
    skill: "tone",
    skillLabel: "Warmth & tone",
    severity: "celebrate",
    headline: "Recovered a frustrated customer with one line",
    note: "Jenna came in hot about a service mix-up. Diane opened with empathy first, no defensiveness. Lead is now scheduled to look at a 4Runner this Saturday.",
    excerpt:
      '"That sounds frustrating, and I\'d be annoyed too. Can I just understand what happened from your side first?"',
  },
];

export type SkillMatrixRow = {
  rep: string;
  initials: string;
  scores: Record<SkillKey, number>; // 1-5
};

export const skillMatrix: SkillMatrixRow[] = [
  {
    rep: "Sarah Chen",
    initials: "SC",
    scores: { discovery: 4, objection: 2, followup: 5, appointment: 4, trade: 2, tone: 4 },
  },
  {
    rep: "Tony Reyes",
    initials: "TR",
    scores: { discovery: 5, objection: 4, followup: 3, appointment: 4, trade: 4, tone: 4 },
  },
  {
    rep: "Marcus Lee",
    initials: "ML",
    scores: { discovery: 3, objection: 3, followup: 2, appointment: 3, trade: 3, tone: 3 },
  },
  {
    rep: "Diane Park",
    initials: "DP",
    scores: { discovery: 4, objection: 4, followup: 4, appointment: 5, trade: 3, tone: 5 },
  },
  {
    rep: "James Park",
    initials: "JP",
    scores: { discovery: 3, objection: 3, followup: 4, appointment: 3, trade: 2, tone: 4 },
  },
];

export type OneOnOneBrief = {
  rep: string;
  initials: string;
  when: string;
  celebrate: string[];
  coach: string[];
  ask: string[];
};

export const oneOnOnes: OneOnOneBrief[] = [
  {
    rep: "Sarah Chen",
    initials: "SC",
    when: "Thursday · 2:00 PM",
    celebrate: [
      "Top follow-up consistency on the team — nobody slipped past 24h",
      "Set 14 appointments already this week (target: 18)",
    ],
    coach: [
      "Defaults to discount on first price pushback — see Marcus Johnson SMS",
      "Trade-in conversations stay on payment, not equity",
    ],
    ask: [
      "How's she feeling about weekend volume?",
      "Would she pair with Diane on a trade-in shadow?",
    ],
  },
  {
    rep: "Marcus Lee",
    initials: "ML",
    when: "Friday · 10:30 AM",
    celebrate: ["Strongest in-person close rate on the floor this month"],
    coach: [
      "Weekend SMS gap pattern — 3rd time this month a hot lead waited >24h",
      "Discovery often skipped on returning visitors",
    ],
    ask: [
      "What does his weekend coverage actually look like?",
      "Would a Saturday text rotation help?",
    ],
  },
];

export type TeamWin = {
  id: string;
  rep: string;
  initials: string;
  what: string;
  when: string;
};

export const teamWins: TeamWin[] = [
  {
    id: "w1",
    rep: "Diane Park",
    initials: "DP",
    what: "Recovered a frustrated service customer into a 4Runner appointment",
    when: "Mon",
  },
  {
    id: "w2",
    rep: "Tony Reyes",
    initials: "TR",
    what: "Ran a textbook discovery call on Priya Patel — worth sharing in huddle",
    when: "Tue",
  },
  {
    id: "w3",
    rep: "Sarah Chen",
    initials: "SC",
    what: "7-day response streak — fastest on the team",
    when: "Today",
  },
];
