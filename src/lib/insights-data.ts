export type Trend = "up" | "down" | "flat";
export type BenchVerdict = "above" | "at" | "below" | "way-below";

export type AnomalyType = "warning" | "info" | "win";

export type Anomaly = {
  id: string;
  severity: AnomalyType;
  title: string;
  detail: string;
  recommendation: string;
  metric?: string;
  delta?: string;
};

export type SourceRow = {
  name: string;
  leads: number;
  cost: number;
  cpl: number;
  appts: number;
  showed: number;
  sold: number;
  revenue: number;
  roi: number;
  trend: Trend;
  bench: BenchVerdict;
};

export type RepRow = {
  name: string;
  initials: string;
  responseTime: string;
  responseSec: number;
  leads: number;
  appts: number;
  showed: number;
  sold: number;
  closeRate: number;
  bench: BenchVerdict;
};

export type FunnelStage = {
  stage: string;
  value: number;
  conversion: number;
  benchmark: number;
  flag?: string;
};

export type WorkflowAttrib = {
  name: string;
  enrolled: number;
  influenced: number;
  attributedSales: number;
  attributedRevenue: number;
  hoursSaved: number;
};

export const briefMeta = {
  storeName: "Drivee Toyota of Cambridge",
  weekRange: "Apr 14 – Apr 20, 2026",
  generatedAt: "Mon, Apr 21 · 6:00 AM",
  storeCount: 1,
};

export const briefSummary = {
  headline: "A strong week — appointments up 18%, but Cars.com lead quality is slipping.",
  paragraphs: [
    "Your store had its best appointment week of the quarter — 124 appointments set, with a 71% show rate. Sold units climbed to 34, a 21% lift from last week, driven mostly by inbound F-150 demand and the new RAV4 Hybrid trim mix.",
    "The notable risk: Cars.com leads converted 38% below their 90-day average. Cost per appointment rose to $142 — up from $98. AutoTrader and walk-ins quietly outperformed, both above industry benchmark.",
    "Tony Russo had three appointments at risk this week and his average response time slipped to 34 minutes. Recommend a 1:1 review and adding him to the After-Hours AI handoff cohort.",
  ],
  highlights: [
    { label: "Appointments set", value: "124", delta: "+18%", positive: true },
    { label: "Show rate", value: "71%", delta: "+4 pts", positive: true },
    { label: "Sold units", value: "34", delta: "+21%", positive: true },
    { label: "Gross / unit", value: "$2,840", delta: "+$120", positive: true },
  ],
};

export const actionsThisWeek = [
  {
    id: "a1",
    title: "Re-evaluate Cars.com spend",
    why: "CPL up 44% WoW; quality score dropped from 7.2 to 5.4",
    impact: "≈ $4.8K monthly recoverable",
    owner: "Diane",
  },
  {
    id: "a2",
    title: "Coach Tony Russo on response time",
    why: "34 min avg vs 8 min team average; 3 at-risk appts",
    impact: "Likely +2 appts/week",
    owner: "Mike",
  },
  {
    id: "a3",
    title: "Restock F-150 inventory",
    why: "Below 5 units; 14 active F-150 conversations",
    impact: "≈ $86K exposed pipeline",
    owner: "Diane",
  },
];

export const topWins = [
  { title: "Best appointment week of the quarter", detail: "124 set · +18% WoW" },
  { title: "AI handled 612 conversations", detail: "Saved ≈ 38 staff hours" },
  { title: "RAV4 Hybrid sold-through hit 92%", detail: "Restock incoming Friday" },
];

export const topRisks = [
  { title: "Cars.com quality slipping", detail: "CPL $142, ROI down to 1.9x" },
  { title: "Tony Russo response time", detail: "34 min · 3 at-risk appts" },
  { title: "F-150 inventory under 5 units", detail: "Demand outpacing supply" },
];

export const storeHealth = {
  score: 84,
  band: "Healthy",
  trend: "up" as Trend,
  trendDelta: "+3 pts WoW",
  pillars: [
    {
      name: "Lead response",
      score: 88,
      bench: "above" as BenchVerdict,
      detail: "8 min avg · industry 24 min",
    },
    {
      name: "Appointment conversion",
      score: 81,
      bench: "above" as BenchVerdict,
      detail: "30% set rate · industry 22%",
    },
    { name: "Show rate", score: 87, bench: "above" as BenchVerdict, detail: "71% · industry 58%" },
    { name: "Close rate", score: 76, bench: "at" as BenchVerdict, detail: "38% · industry 36%" },
    {
      name: "Source ROI",
      score: 72,
      bench: "below" as BenchVerdict,
      detail: "Cars.com dragging avg",
    },
  ],
};

export const anomalies: Anomaly[] = [
  {
    id: "an1",
    severity: "warning",
    title: "Cars.com CPL up 44% WoW",
    detail:
      "Spend rose to $4.2K with no lift in appointment volume. Quality score dropped from 7.2 to 5.4.",
    recommendation: "Pause underperforming ad sets or reduce daily budget by 30%.",
    metric: "CPL",
    delta: "+44%",
  },
  {
    id: "an2",
    severity: "warning",
    title: "Response time degrading after 6 PM",
    detail: "Median response time after hours is 41 min vs 8 min during business hours.",
    recommendation: "Enable AI After-Hours handoff for inbound SMS leads.",
    metric: "After-hours response",
    delta: "+33 min",
  },
  {
    id: "an3",
    severity: "win",
    title: "Walk-ins outperforming forecast",
    detail: "Walk-in close rate climbed to 52%, well above 38% target.",
    recommendation:
      "Allocate Saturday floor coverage earlier — first hour generated 30% of walk-in deals.",
    metric: "Walk-in close",
    delta: "+14 pts",
  },
  {
    id: "an4",
    severity: "info",
    title: "RAV4 Hybrid demand shifting younger",
    detail:
      "Median RAV4 Hybrid lead age dropped from 47 to 39 over the last 30 days. Inbound mix now 38% under-40.",
    recommendation: "Test a Reels-first creative variant on Facebook for the RAV4 Hybrid trim.",
    metric: "Lead age",
    delta: "−8 yrs",
  },
  {
    id: "an5",
    severity: "warning",
    title: "Quote follow-up cadence stalling at day 3",
    detail: "62% of quotes go cold between touch 2 and touch 3. Touch 3 reply rate dropped to 9%.",
    recommendation: "Swap touch 3 from email to SMS and personalize with vehicle photo.",
    metric: "Touch 3 reply",
    delta: "−11 pts",
  },
  {
    id: "an6",
    severity: "win",
    title: "AI handoff acceptance up to 91%",
    detail: "Reps accepted 91% of AI-drafted replies this week — up from 78% three weeks ago.",
    recommendation: "Roll the same prompt set out to the BDC after-hours team.",
    metric: "AI accept",
    delta: "+13 pts",
  },
];

export const trafficSeries = [
  { day: "Apr 14", leads: 52, appts: 16, sold: 4 },
  { day: "Apr 15", leads: 61, appts: 19, sold: 5 },
  { day: "Apr 16", leads: 58, appts: 17, sold: 4 },
  { day: "Apr 17", leads: 66, appts: 21, sold: 6 },
  { day: "Apr 18", leads: 71, appts: 22, sold: 7 },
  { day: "Apr 19", leads: 54, appts: 14, sold: 4 },
  { day: "Apr 20", leads: 50, appts: 15, sold: 4 },
];

export const sourceRows: SourceRow[] = [
  {
    name: "Cars.com",
    leads: 142,
    cost: 4200,
    cpl: 30,
    appts: 38,
    showed: 24,
    sold: 9,
    revenue: 26100,
    roi: 1.9,
    trend: "down",
    bench: "below",
  },
  {
    name: "AutoTrader",
    leads: 89,
    cost: 3100,
    cpl: 35,
    appts: 32,
    showed: 24,
    sold: 11,
    revenue: 31900,
    roi: 2.4,
    trend: "up",
    bench: "above",
  },
  {
    name: "Facebook",
    leads: 67,
    cost: 1800,
    cpl: 27,
    appts: 18,
    showed: 12,
    sold: 5,
    revenue: 14500,
    roi: 1.6,
    trend: "flat",
    bench: "at",
  },
  {
    name: "Walk-in",
    leads: 38,
    cost: 0,
    cpl: 0,
    appts: 36,
    showed: 36,
    sold: 19,
    revenue: 55100,
    roi: 99,
    trend: "up",
    bench: "above",
  },
  {
    name: "Website chat",
    leads: 76,
    cost: 900,
    cpl: 12,
    appts: 22,
    showed: 17,
    sold: 7,
    revenue: 20300,
    roi: 4.1,
    trend: "up",
    bench: "above",
  },
];

export const repRows: RepRow[] = [
  {
    name: "Marcus Webb",
    initials: "MW",
    responseTime: "8m",
    responseSec: 480,
    leads: 41,
    appts: 14,
    showed: 11,
    sold: 7,
    closeRate: 64,
    bench: "above",
  },
  {
    name: "Sarah Allen",
    initials: "SA",
    responseTime: "2m",
    responseSec: 120,
    leads: 38,
    appts: 12,
    showed: 10,
    sold: 6,
    closeRate: 60,
    bench: "above",
  },
  {
    name: "Priya Singh",
    initials: "PS",
    responseTime: "4m",
    responseSec: 240,
    leads: 33,
    appts: 10,
    showed: 8,
    sold: 5,
    closeRate: 63,
    bench: "above",
  },
  {
    name: "Jamal Reed",
    initials: "JR",
    responseTime: "21m",
    responseSec: 1260,
    leads: 26,
    appts: 6,
    showed: 4,
    sold: 2,
    closeRate: 50,
    bench: "at",
  },
  {
    name: "Tony Russo",
    initials: "TR",
    responseTime: "34m",
    responseSec: 2040,
    leads: 22,
    appts: 3,
    showed: 1,
    sold: 0,
    closeRate: 0,
    bench: "way-below",
  },
];

export const funnelStages: FunnelStage[] = [
  { stage: "Leads", value: 412, conversion: 100, benchmark: 100 },
  { stage: "Engaged", value: 287, conversion: 70, benchmark: 62, flag: "Above industry" },
  { stage: "Appts set", value: 124, conversion: 43, benchmark: 35, flag: "Above industry" },
  { stage: "Showed", value: 89, conversion: 72, benchmark: 60, flag: "Above industry" },
  { stage: "Sold", value: 34, conversion: 38, benchmark: 36 },
];

export const workflowAttribution: WorkflowAttrib[] = [
  {
    name: "Speed-to-Lead < 5 min",
    enrolled: 412,
    influenced: 287,
    attributedSales: 18,
    attributedRevenue: 52000,
    hoursSaved: 14,
  },
  {
    name: "After-Hours AI Handoff",
    enrolled: 96,
    influenced: 78,
    attributedSales: 7,
    attributedRevenue: 21300,
    hoursSaved: 11,
  },
  {
    name: "No-Show Recovery",
    enrolled: 31,
    influenced: 24,
    attributedSales: 5,
    attributedRevenue: 14800,
    hoursSaved: 6,
  },
  {
    name: "Quote Follow-Up Cadence",
    enrolled: 88,
    influenced: 71,
    attributedSales: 4,
    attributedRevenue: 11900,
    hoursSaved: 7,
  },
];

export const aiImpact = {
  conversationsHandled: 612,
  hoursSaved: 38,
  costAvoided: 4750,
  attributedRevenue: 99800,
  responseTimeImprovement: "−61%",
  customerSat: 4.7,
};

export const aiImpactSeries = [
  { week: "W1", ai: 412, manual: 320 },
  { week: "W2", ai: 478, manual: 296 },
  { week: "W3", ai: 540, manual: 281 },
  { week: "W4", ai: 612, manual: 264 },
];
