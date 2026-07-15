export type DealStatus =
  | "pre-desk"
  | "scenario-pending"
  | "manager-review"
  | "approved"
  | "presenting"
  | "countered"
  | "agreed"
  | "fni-handoff";

export type Urgency = "now" | "soon" | "watch";

export type Scenario = {
  id: string;
  label: string;
  vehiclePrice: number;
  msrp: number;
  discount: number;
  tradeAllowance: number;
  payoff: number;
  netEquity: number;
  cashDown: number;
  totalDown: number;
  apr: number;
  termMonths: number;
  monthlyPayment: number;
  totalDriveOff: number;
  estGross: number;
  closeProbability: number; // 0–1
  source: "AI" | "Manager" | "Salesperson";
  createdAt: string;
  note?: string;
};

export type AuditEntry = {
  id: string;
  at: string;
  actor: string;
  role: "Salesperson" | "Manager" | "AI" | "System";
  action: string;
};

export type Lender = {
  id: string;
  name: string;
  predictedRate: number;
  approvalConfidence: number; // 0–1
  tier: "A+" | "A" | "B" | "C";
  notes: string;
  preferred?: boolean;
};

export type Objection = {
  objection: string;
  response: string;
  likelihood: "high" | "medium" | "low";
};

export type Brief = {
  customer: {
    summary: string;
    creditTier: "A+" | "A" | "B" | "C";
    estIncome: string;
    household: string;
    pastVisits: number;
    sentiment: "warm" | "neutral" | "cool";
  };
  vehicle: {
    interest: string;
    msrp: number;
    daysOnLot: number;
    floorTraffic: "high" | "medium" | "low";
    notes: string;
  };
  trade?: {
    vehicle: string;
    estValue: number;
    payoff: number;
    netEquity: number;
    condition: "excellent" | "good" | "fair";
    notes: string;
  };
  preferences: string[];
  openingStructure: {
    headline: string;
    bullets: string[];
    why: string;
  };
  objections: Objection[];
  confidence: {
    closeProbability: number;
    intentSignals: string[];
    riskFlags: string[];
  };
};

export type Deal = {
  id: string;
  customer: {
    name: string;
    initials: string;
    phone: string;
    email: string;
  };
  vehicle: string;
  vehicleShort: string;
  stock: string;
  trade?: string;
  salesperson: { name: string; initials: string };
  manager: { name: string; initials: string };
  status: DealStatus;
  urgency: Urgency;
  timeOnDesk: string; // "23m"
  timeOnDeskMin: number;
  currentScenarioId: string;
  scenarios: Scenario[];
  brief: Brief;
  lenders: Lender[];
  audit: AuditEntry[];
  aiOneLiner: string;
  aiConfidence: number; // 0–1
  createdAt: string;
};

const statusLabel: Record<DealStatus, string> = {
  "pre-desk": "Pre-desk",
  "scenario-pending": "Scenario pending",
  "manager-review": "Needs review",
  approved: "Approved",
  presenting: "Presenting",
  countered: "Countered",
  agreed: "Agreed",
  "fni-handoff": "F&I handoff",
};

export function statusText(s: DealStatus) {
  return statusLabel[s];
}

export function statusTone(
  s: DealStatus,
): "neutral" | "ai" | "warning" | "success" | "destructive" {
  switch (s) {
    case "manager-review":
    case "countered":
      return "warning";
    case "approved":
    case "agreed":
    case "fni-handoff":
      return "success";
    case "scenario-pending":
    case "presenting":
      return "ai";
    default:
      return "neutral";
  }
}

export function urgencyTone(u: Urgency): "destructive" | "warning" | "neutral" {
  return u === "now" ? "destructive" : u === "soon" ? "warning" : "neutral";
}

export const fmtUSD = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export const fmtUSD2 = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

function makeScenario(p: Partial<Scenario> & { id: string; label: string }): Scenario {
  const msrp = p.msrp ?? 54_995;
  const discount = p.discount ?? 1_500;
  const vehiclePrice = p.vehiclePrice ?? msrp - discount;
  const tradeAllowance = p.tradeAllowance ?? 0;
  const payoff = p.payoff ?? 0;
  const netEquity = tradeAllowance - payoff;
  const cashDown = p.cashDown ?? 2_500;
  const totalDown = cashDown + Math.max(netEquity, 0);
  const apr = p.apr ?? 7.4;
  const termMonths = p.termMonths ?? 72;
  const principal = vehiclePrice - totalDown + Math.abs(Math.min(netEquity, 0));
  const monthlyRate = apr / 100 / 12;
  const monthlyPayment =
    p.monthlyPayment ??
    Math.round((principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -termMonths)));
  return {
    id: p.id,
    label: p.label,
    vehiclePrice,
    msrp,
    discount,
    tradeAllowance,
    payoff,
    netEquity,
    cashDown,
    totalDown,
    apr,
    termMonths,
    monthlyPayment,
    totalDriveOff: totalDown + 1_240,
    estGross: p.estGross ?? 2_840,
    closeProbability: p.closeProbability ?? 0.62,
    source: p.source ?? "AI",
    createdAt: p.createdAt ?? "10:42 AM",
    note: p.note,
  };
}

export const deals: Deal[] = [
  {
    id: "d1",
    customer: {
      name: "Sarah Chen",
      initials: "SC",
      phone: "(415) 555-0118",
      email: "sarah.chen@hey.com",
    },
    vehicle: "2024 Toyota RAV4 Hybrid XLE Premium · Silver Sky",
    vehicleShort: "RAV4 Hybrid XLE",
    stock: "T24-8814",
    trade: "2019 Honda CR-V EX",
    salesperson: { name: "Marcus Webb", initials: "MW" },
    manager: { name: "Diane Foster", initials: "DF" },
    status: "manager-review",
    urgency: "now",
    timeOnDesk: "23m",
    timeOnDeskMin: 23,
    currentScenarioId: "s1b",
    aiConfidence: 0.84,
    aiOneLiner:
      "Customer seated, finance pre-qualified. Counter at $489/mo holds $2,640 gross — recommend approve.",
    createdAt: "10:19 AM",
    scenarios: [
      makeScenario({
        id: "s1a",
        label: "Opening offer",
        msrp: 38_995,
        discount: 750,
        vehiclePrice: 38_245,
        tradeAllowance: 18_500,
        payoff: 12_400,
        cashDown: 3_000,
        apr: 6.9,
        termMonths: 72,
        monthlyPayment: 512,
        estGross: 3_180,
        closeProbability: 0.48,
        source: "AI",
        createdAt: "10:21 AM",
        note: "AI opening — protects gross, leaves room to move on payment.",
      }),
      makeScenario({
        id: "s1b",
        label: "Counter · $489/mo",
        msrp: 38_995,
        discount: 1_250,
        vehiclePrice: 37_745,
        tradeAllowance: 19_000,
        payoff: 12_400,
        cashDown: 3_000,
        apr: 6.9,
        termMonths: 72,
        monthlyPayment: 489,
        estGross: 2_640,
        closeProbability: 0.78,
        source: "Manager",
        createdAt: "10:38 AM",
        note: "Hits her stated $490 target. Recommended approval.",
      }),
    ],
    lenders: [
      {
        id: "l1",
        name: "Toyota Financial",
        predictedRate: 6.9,
        approvalConfidence: 0.92,
        tier: "A+",
        notes: "Existing relationship · captive incentive available",
        preferred: true,
      },
      {
        id: "l2",
        name: "Ally Bank",
        predictedRate: 7.4,
        approvalConfidence: 0.88,
        tier: "A+",
        notes: "Strong on hybrids, fast funding",
      },
      {
        id: "l3",
        name: "Capital One Auto",
        predictedRate: 7.9,
        approvalConfidence: 0.81,
        tier: "A",
        notes: "Backup — slower decisioning",
      },
    ],
    audit: [
      {
        id: "a1",
        at: "10:19 AM",
        actor: "Marcus Webb",
        role: "Salesperson",
        action: "Created Deal from lead",
      },
      {
        id: "a2",
        at: "10:20 AM",
        actor: "Drivee AI",
        role: "AI",
        action: "Generated Pre-Desk Brief",
      },
      {
        id: "a3",
        at: "10:21 AM",
        actor: "Drivee AI",
        role: "AI",
        action: "Suggested opening scenario",
      },
      {
        id: "a4",
        at: "10:32 AM",
        actor: "Marcus Webb",
        role: "Salesperson",
        action: "Requested manager review",
      },
      {
        id: "a5",
        at: "10:38 AM",
        actor: "Diane Foster",
        role: "Manager",
        action: "Updated scenario · $489/mo",
      },
    ],
    brief: {
      customer: {
        summary:
          "Returning visitor, 4 RAV4 page views this week. Pre-qualified at 6.9% with Toyota Financial. Mentioned $490/mo target.",
        creditTier: "A+",
        estIncome: "$118k household",
        household: "Married, 1 child",
        pastVisits: 2,
        sentiment: "warm",
      },
      vehicle: {
        interest: "2024 RAV4 Hybrid XLE Premium · Silver Sky",
        msrp: 38_995,
        daysOnLot: 11,
        floorTraffic: "high",
        notes: "Most-shopped trim this month. Three other active inquiries.",
      },
      trade: {
        vehicle: "2019 Honda CR-V EX · 62k mi",
        estValue: 19_200,
        payoff: 12_400,
        netEquity: 6_800,
        condition: "good",
        notes: "Single owner, service records present. Minor curb rash on rear wheel.",
      },
      preferences: [
        "Stated payment target: ~$490/mo",
        "Wants Silver Sky exterior — flexible on interior",
        "Plans to take delivery this weekend",
        "Asked about extended warranty pricing",
      ],
      openingStructure: {
        headline: "Lead with payment, anchor on captive rate",
        bullets: [
          "Open at $512/mo · 72mo · $3k down",
          "Hold MSRP, $750 dealer discount visible",
          "Trade @ $18,500 (room to $19,500)",
          "Position Toyota Financial 6.9% as the captive advantage",
        ],
        why: "She's payment-driven and pre-qualified. Anchoring high on payment with a small visible discount preserves $3,180 gross while leaving a clean path to her $490 target on the second pass.",
      },
      objections: [
        {
          objection: '"My credit union quoted me 6.4%"',
          response:
            "Acknowledge, then frame Toyota Financial 6.9% with the $750 captive cash — net cost is lower than the CU rate without the rebate.",
          likelihood: "high",
        },
        {
          objection: '"My trade is worth more on Carvana"',
          response:
            "Show the side-by-side: Carvana offer minus tax savings on trade ($1,440 in CA) — our $19,000 allowance is effectively higher.",
          likelihood: "medium",
        },
        {
          objection: '"I want to think about it overnight"',
          response:
            "Offer 24-hour hold + extended test drive home. Two other active inquiries on this exact stock — note urgency without pressure.",
          likelihood: "medium",
        },
      ],
      confidence: {
        closeProbability: 0.78,
        intentSignals: [
          "Pre-qualified financing",
          "Specific payment target stated",
          "Asked about delivery timing",
          "Brought spouse to appointment",
        ],
        riskFlags: [
          "Cross-shopping local Honda dealer",
          "Trade payoff verified but not yet signed",
        ],
      },
    },
  },
  {
    id: "d2",
    customer: {
      name: "Marcus Johnson",
      initials: "MJ",
      phone: "(415) 555-0142",
      email: "mjohnson@gmail.com",
    },
    vehicle: "2023 Ford F-150 Lariat SuperCrew · Antimatter Blue",
    vehicleShort: "F-150 Lariat",
    stock: "F23-2210",
    trade: "2019 Chevy Silverado 1500",
    salesperson: { name: "Sarah Allen", initials: "SA" },
    manager: { name: "Diane Foster", initials: "DF" },
    status: "scenario-pending",
    urgency: "now",
    timeOnDesk: "8m",
    timeOnDeskMin: 8,
    currentScenarioId: "s2a",
    aiConfidence: 0.71,
    aiOneLiner:
      "High-intent. Trade appraised yesterday. Build at $748/mo · 75mo to clear $4,100 gross target.",
    createdAt: "11:14 AM",
    scenarios: [
      makeScenario({
        id: "s2a",
        label: "AI opening",
        msrp: 62_400,
        discount: 1_800,
        vehiclePrice: 60_600,
        tradeAllowance: 24_800,
        payoff: 18_200,
        cashDown: 4_000,
        apr: 7.9,
        termMonths: 75,
        monthlyPayment: 748,
        estGross: 4_120,
        closeProbability: 0.66,
        source: "AI",
        createdAt: "11:15 AM",
      }),
    ],
    lenders: [
      {
        id: "l1",
        name: "Ford Credit",
        predictedRate: 7.4,
        approvalConfidence: 0.9,
        tier: "A",
        notes: "Captive · best on Lariat trim",
        preferred: true,
      },
      {
        id: "l2",
        name: "Chase Auto",
        predictedRate: 7.9,
        approvalConfidence: 0.84,
        tier: "A",
        notes: "Existing depositor relationship",
      },
      {
        id: "l3",
        name: "Westlake Financial",
        predictedRate: 9.4,
        approvalConfidence: 0.78,
        tier: "B",
        notes: "Backup if income docs slow",
      },
    ],
    audit: [
      {
        id: "a1",
        at: "11:14 AM",
        actor: "Sarah Allen",
        role: "Salesperson",
        action: "Created Deal",
      },
      {
        id: "a2",
        at: "11:15 AM",
        actor: "Drivee AI",
        role: "AI",
        action: "Generated brief + opening scenario",
      },
    ],
    brief: {
      customer: {
        summary:
          "Active negotiation. Trade appraised yesterday at $24,800. Asked for out-the-door pricing this morning.",
        creditTier: "A",
        estIncome: "$142k self-reported",
        household: "Single, 2 kids weekends",
        pastVisits: 3,
        sentiment: "warm",
      },
      vehicle: {
        interest: "2023 F-150 Lariat SuperCrew",
        msrp: 62_400,
        daysOnLot: 38,
        floorTraffic: "medium",
        notes: "Aged unit, $1,800 floor plan exposure remaining.",
      },
      trade: {
        vehicle: "2019 Silverado 1500 LT · 78k mi",
        estValue: 24_800,
        payoff: 18_200,
        netEquity: 6_600,
        condition: "good",
        notes: "Aftermarket lift kit — neutral on wholesale value.",
      },
      preferences: [
        "Wants tow package confirmed",
        "Asked about 75-month terms",
        "Open to 2024 model if pricing is right",
      ],
      openingStructure: {
        headline: "Move the aged unit, push to OTD number",
        bullets: [
          "Lead with $52,340 OTD (already discussed)",
          "$748/mo · 75mo · $4k down · Ford Credit 7.4%",
          "Trade hold at $24,800 — confirmed appraisal",
          "Bundle bed liner + 2yr maintenance to differentiate",
        ],
        why: "He already has the OTD number. Anchor on the bundled value rather than re-negotiating price. Aged unit + floor exposure means we can hold this gross without a lender bump.",
      },
      objections: [
        {
          objection: '"Can you do 6.9% like the captive ad?"',
          response:
            "Confirm tier, then offer captive 6.9% with $1,000 less rebate — math is neutral but rate looks better on paper.",
          likelihood: "high",
        },
        {
          objection: '"My trade is worth $26k on KBB"',
          response:
            "Show wholesale auction comps from this week — KBB private-party isn't realistic given the lift kit.",
          likelihood: "high",
        },
      ],
      confidence: {
        closeProbability: 0.66,
        intentSignals: ["3 visits in 10 days", "Trade fully appraised", "Asked OTD math"],
        riskFlags: ["Comparing to Carmax F-150 inventory"],
      },
    },
  },
  {
    id: "d3",
    customer: {
      name: "Priya Patel",
      initials: "PP",
      phone: "(650) 555-0188",
      email: "priya.p@outlook.com",
    },
    vehicle: "2024 Honda CR-V Touring Hybrid · Urban Gray",
    vehicleShort: "CR-V Touring",
    stock: "H24-4419",
    salesperson: { name: "Jamal Reed", initials: "JR" },
    manager: { name: "Diane Foster", initials: "DF" },
    status: "approved",
    urgency: "soon",
    timeOnDesk: "1h 12m",
    timeOnDeskMin: 72,
    currentScenarioId: "s3a",
    aiConfidence: 0.69,
    aiOneLiner:
      "Approved scenario sent to salesperson. Awaiting customer reply on extended test drive.",
    createdAt: "9:48 AM",
    scenarios: [
      makeScenario({
        id: "s3a",
        label: "Approved · $522/mo",
        msrp: 41_500,
        discount: 900,
        vehiclePrice: 40_600,
        tradeAllowance: 0,
        payoff: 0,
        cashDown: 4_500,
        apr: 7.2,
        termMonths: 72,
        monthlyPayment: 522,
        estGross: 2_980,
        closeProbability: 0.69,
        source: "Manager",
        createdAt: "10:30 AM",
      }),
    ],
    lenders: [
      {
        id: "l1",
        name: "Honda Financial",
        predictedRate: 7.2,
        approvalConfidence: 0.91,
        tier: "A+",
        notes: "Captive",
        preferred: true,
      },
      {
        id: "l2",
        name: "Ally Bank",
        predictedRate: 7.6,
        approvalConfidence: 0.86,
        tier: "A+",
        notes: "Backup",
      },
    ],
    audit: [
      { id: "a1", at: "9:48 AM", actor: "Jamal Reed", role: "Salesperson", action: "Created Deal" },
      {
        id: "a2",
        at: "10:30 AM",
        actor: "Diane Foster",
        role: "Manager",
        action: "Approved scenario",
      },
    ],
    brief: {
      customer: {
        summary: "First-time inquiry, premium trim interest. Asked about overnight test drive.",
        creditTier: "A",
        estIncome: "Unverified",
        household: "Single",
        pastVisits: 2,
        sentiment: "neutral",
      },
      vehicle: {
        interest: "2024 CR-V Touring Hybrid",
        msrp: 41_500,
        daysOnLot: 6,
        floorTraffic: "high",
        notes: "Fresh inventory.",
      },
      preferences: ["Wants overnight test drive", "Premium trim only"],
      openingStructure: {
        headline: "Open with confidence, structure around test drive close",
        bullets: [
          "$522/mo · 72mo · $4,500 down",
          "Honda Financial 7.2%",
          "Offer 24-hour test drive as the closer",
        ],
        why: "She hasn't committed yet — the overnight test drive is the highest-leverage close mechanism for first-time premium-trim shoppers.",
      },
      objections: [
        {
          objection: '"I want to see what Toyota offers"',
          response: "Acknowledge, offer to hold the unit 48 hours with refundable deposit.",
          likelihood: "medium",
        },
      ],
      confidence: {
        closeProbability: 0.69,
        intentSignals: ["Premium trim", "Overnight test drive request"],
        riskFlags: ["Cross-shopping Toyota", "Income unverified"],
      },
    },
  },
  {
    id: "d4",
    customer: {
      name: "David Kim",
      initials: "DK",
      phone: "(408) 555-0173",
      email: "dkim@stanford.edu",
    },
    vehicle: "2024 Tesla Model Y Long Range · Pearl White",
    vehicleShort: "Model Y LR",
    stock: "TY-9981",
    salesperson: { name: "Priya Singh", initials: "PS" },
    manager: { name: "Diane Foster", initials: "DF" },
    status: "countered",
    urgency: "now",
    timeOnDesk: "41m",
    timeOnDeskMin: 41,
    currentScenarioId: "s4b",
    aiConfidence: 0.58,
    aiOneLiner:
      "Customer countered with Carmax quote. Match within $400 to keep $1,800 gross — high risk of walk.",
    createdAt: "10:34 AM",
    scenarios: [
      makeScenario({
        id: "s4a",
        label: "Opening",
        msrp: 51_990,
        discount: 0,
        vehiclePrice: 51_990,
        cashDown: 5_000,
        apr: 6.4,
        termMonths: 60,
        monthlyPayment: 921,
        estGross: 2_400,
        closeProbability: 0.52,
        source: "AI",
        createdAt: "10:36 AM",
      }),
      makeScenario({
        id: "s4b",
        label: "Counter · match Carmax",
        msrp: 51_990,
        discount: 1_400,
        vehiclePrice: 50_590,
        cashDown: 5_000,
        apr: 6.4,
        termMonths: 60,
        monthlyPayment: 894,
        estGross: 1_810,
        closeProbability: 0.61,
        source: "Manager",
        createdAt: "11:02 AM",
        note: "Matches Carmax within $200/mo. Below floor — needs your call.",
      }),
    ],
    lenders: [
      {
        id: "l1",
        name: "Chase Auto",
        predictedRate: 6.4,
        approvalConfidence: 0.93,
        tier: "A+",
        notes: "Banking relationship",
        preferred: true,
      },
      {
        id: "l2",
        name: "BofA",
        predictedRate: 6.6,
        approvalConfidence: 0.89,
        tier: "A+",
        notes: "Strong on EVs",
      },
    ],
    audit: [
      {
        id: "a1",
        at: "10:34 AM",
        actor: "Priya Singh",
        role: "Salesperson",
        action: "Created Deal",
      },
      {
        id: "a2",
        at: "10:55 AM",
        actor: "Priya Singh",
        role: "Salesperson",
        action: "Customer countered with Carmax quote",
      },
      {
        id: "a3",
        at: "11:02 AM",
        actor: "Diane Foster",
        role: "Manager",
        action: "Built counter scenario",
      },
    ],
    brief: {
      customer: {
        summary: "Cross-shopping Carmax. Brought printed quote. High intent but price-driven.",
        creditTier: "A+",
        estIncome: "$165k verified",
        household: "Single",
        pastVisits: 1,
        sentiment: "cool",
      },
      vehicle: {
        interest: "2024 Model Y Long Range",
        msrp: 51_990,
        daysOnLot: 22,
        floorTraffic: "medium",
        notes: "Strong demand color.",
      },
      preferences: ["Best price wins", "Wants delivery this week"],
      openingStructure: {
        headline: "Match without matching — bundle to win",
        bullets: [
          "Match Carmax within $200/mo",
          "Bundle home charger install ($1,200 value)",
          "Position immediate delivery vs. Carmax 5-day wait",
        ],
        why: "He'll walk on a pure price war. Bundling tangible value at our cost (charger ~$400) preserves more margin than a flat $1,400 discount.",
      },
      objections: [
        {
          objection: '"Carmax is $895/mo"',
          response:
            "Counter at $894/mo + free home charger install. Net better deal at our gross floor.",
          likelihood: "high",
        },
      ],
      confidence: {
        closeProbability: 0.61,
        intentSignals: ["Brought printed competitor quote", "Wants this week"],
        riskFlags: ["Will walk on pure price", "No emotional attachment yet"],
      },
    },
  },
  {
    id: "d5",
    customer: {
      name: "Emily Rodriguez",
      initials: "ER",
      phone: "(415) 555-0149",
      email: "emily.r@yahoo.com",
    },
    vehicle: "2023 Chevy Equinox LT AWD · Mosaic Black",
    vehicleShort: "Equinox LT",
    stock: "C23-7741",
    salesperson: { name: "Marcus Webb", initials: "MW" },
    manager: { name: "Diane Foster", initials: "DF" },
    status: "agreed",
    urgency: "watch",
    timeOnDesk: "2h 14m",
    timeOnDeskMin: 134,
    currentScenarioId: "s5a",
    aiConfidence: 0.94,
    aiOneLiner: "Customer agreed. Ready for F&I handoff. Predicted F&I gross: $1,420.",
    createdAt: "9:02 AM",
    scenarios: [
      makeScenario({
        id: "s5a",
        label: "Agreed",
        msrp: 33_900,
        discount: 1_100,
        vehiclePrice: 32_800,
        cashDown: 3_500,
        apr: 7.9,
        termMonths: 72,
        monthlyPayment: 461,
        estGross: 2_210,
        closeProbability: 0.94,
        source: "Manager",
        createdAt: "11:11 AM",
      }),
    ],
    lenders: [
      {
        id: "l1",
        name: "GM Financial",
        predictedRate: 7.9,
        approvalConfidence: 0.96,
        tier: "A",
        notes: "Captive · approved",
        preferred: true,
      },
    ],
    audit: [
      {
        id: "a1",
        at: "9:02 AM",
        actor: "Marcus Webb",
        role: "Salesperson",
        action: "Created Deal",
      },
      { id: "a2", at: "11:11 AM", actor: "Diane Foster", role: "Manager", action: "Marked Agreed" },
    ],
    brief: {
      customer: {
        summary: "Approved financing, ready to sign.",
        creditTier: "A",
        estIncome: "$84k verified",
        household: "Married, 2 kids",
        pastVisits: 4,
        sentiment: "warm",
      },
      vehicle: {
        interest: "2023 Equinox LT AWD",
        msrp: 33_900,
        daysOnLot: 28,
        floorTraffic: "low",
        notes: "",
      },
      preferences: ["Family vehicle", "Sign today"],
      openingStructure: {
        headline: "Close out, hand off to F&I",
        bullets: ["Confirm trade docs", "Schedule F&I"],
        why: "Already agreed — execution mode.",
      },
      objections: [],
      confidence: { closeProbability: 0.94, intentSignals: ["Agreed", "Approved"], riskFlags: [] },
    },
  },
  {
    id: "d6",
    customer: {
      name: "Tom Whitaker",
      initials: "TW",
      phone: "(510) 555-0102",
      email: "tom.w@gmail.com",
    },
    vehicle: "2024 Honda Civic Sport · Sonic Gray Pearl",
    vehicleShort: "Civic Sport",
    stock: "H24-1102",
    salesperson: { name: "Tony Russo", initials: "TR" },
    manager: { name: "Diane Foster", initials: "DF" },
    status: "pre-desk",
    urgency: "watch",
    timeOnDesk: "4m",
    timeOnDeskMin: 4,
    currentScenarioId: "s6a",
    aiConfidence: 0.42,
    aiOneLiner: "Top-of-funnel. No urgency yet — let salesperson qualify before scenario.",
    createdAt: "11:38 AM",
    scenarios: [
      makeScenario({
        id: "s6a",
        label: "Placeholder",
        msrp: 27_400,
        discount: 500,
        vehiclePrice: 26_900,
        cashDown: 2_500,
        apr: 7.4,
        termMonths: 60,
        monthlyPayment: 487,
        estGross: 1_640,
        closeProbability: 0.42,
        source: "AI",
        createdAt: "11:39 AM",
      }),
    ],
    lenders: [
      {
        id: "l1",
        name: "Honda Financial",
        predictedRate: 7.4,
        approvalConfidence: 0.78,
        tier: "B",
        notes: "Pending credit pull",
      },
    ],
    audit: [
      {
        id: "a1",
        at: "11:38 AM",
        actor: "Tony Russo",
        role: "Salesperson",
        action: "Created Deal",
      },
    ],
    brief: {
      customer: {
        summary: "Asking general MPG questions. Top of funnel.",
        creditTier: "B",
        estIncome: "Unverified",
        household: "Unknown",
        pastVisits: 1,
        sentiment: "neutral",
      },
      vehicle: {
        interest: "2024 Civic Sport",
        msrp: 27_400,
        daysOnLot: 9,
        floorTraffic: "medium",
        notes: "",
      },
      preferences: ["Asking about MPG"],
      openingStructure: {
        headline: "Qualify before desking",
        bullets: ["Confirm budget range", "Schedule test drive", "Pull credit"],
        why: "Not ready for scenario — qualify first.",
      },
      objections: [],
      confidence: {
        closeProbability: 0.42,
        intentSignals: ["Visited dealership"],
        riskFlags: ["Unqualified", "No payment target stated"],
      },
    },
  },
];

export function getDeal(id: string): Deal | undefined {
  return deals.find((d) => d.id === id);
}

export function currentScenario(d: Deal): Scenario {
  return d.scenarios.find((s) => s.id === d.currentScenarioId) ?? d.scenarios[0];
}

// Roll-up KPIs for the ROI top bar
export const todayKpis = {
  deskedToday: 14,
  atDeskNow: deals.filter((d) => !["agreed", "fni-handoff"].includes(d.status)).length,
  closedToday: 4,
  avgGross: 2_640,
  avgGrossDelta: 0.082, // +8.2% vs 30-day avg
  closedDelta: 0.14,
  deskedDelta: -0.03,
};

// "What Matters Now" — top 3 by urgency × confidence × time on desk
export function whatMattersNow(): { deal: Deal; reason: string }[] {
  return [
    {
      deal: deals[1], // Marcus Johnson
      reason: "High-intent buyer, scenario not built yet. AI opening ready — 1 click to send.",
    },
    {
      deal: deals[0], // Sarah Chen
      reason: "Counter sitting 23m. Salesperson waiting on your approval to close at $489/mo.",
    },
    {
      deal: deals[3], // David Kim
      reason: "Customer countered with Carmax quote. Below-floor scenario needs your sign-off.",
    },
  ];
}
