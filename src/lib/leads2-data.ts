export type Lead2Status =
  | "New"
  | "Working"
  | "Negotiating"
  | "Appt Set"
  | "Showed"
  | "Sold"
  | "Lost";

export type Lead2Channel = "sms" | "email" | "phone" | "web";

export type Lead2SegmentKey =
  | "unassigned"
  | "slipping"
  | "unconfirmed"
  | "pre-qualified"
  | "trade-in";

export type Lead2 = {
  id: string;
  customerName: string;
  score: number;
  aiInsights: string[];
  vehicleName: string;
  vehicleTrim: string;
  vehiclePrice: number;
  status: Lead2Status;
  assignedSalespersonId: string | null;
  assignedSalespersonName: string | null;
  lastActivityAt: Date;
  lastActivityChannel: Lead2Channel;
  hasInboundMessage?: boolean;
  hasUnconfirmedAppt?: boolean;
  isOverdueHandoff?: boolean;
  handoffType?: string;
  isSlipping?: boolean;
  segments: Lead2SegmentKey[];
};

const m = (mins: number) => new Date(Date.now() - mins * 60_000);
const h = (hrs: number) => m(hrs * 60);
const d = (days: number) => h(days * 24);

export const leads2: Lead2[] = [
  {
    id: "L2-001",
    customerName: "Sarah Chen",
    score: 94,
    aiInsights: ["Pre-approved", "Returning visitor 4×"],
    vehicleName: "2024 RAV4 Hybrid",
    vehicleTrim: "Hybrid XLE",
    vehiclePrice: 39000,
    status: "Working",
    assignedSalespersonId: "sa1",
    assignedSalespersonName: "Sarah Allen",
    lastActivityAt: m(8),
    lastActivityChannel: "sms",
    hasInboundMessage: true,
    segments: ["pre-qualified"],
  },
  {
    id: "L2-002",
    customerName: "Marcus Johnson",
    score: 91,
    aiInsights: ["High intent", "Trade mentioned"],
    vehicleName: "2023 Ford F-150 Lariat",
    vehicleTrim: "4×4",
    vehiclePrice: 62000,
    status: "Negotiating",
    assignedSalespersonId: "mw1",
    assignedSalespersonName: "Marcus Webb",
    lastActivityAt: m(23),
    lastActivityChannel: "sms",
    hasInboundMessage: true,
    segments: ["trade-in"],
  },
  {
    id: "L2-003",
    customerName: "Diane Foster",
    score: 100,
    aiInsights: ["Pre-approved"],
    vehicleName: "2024 Chevy Tahoe",
    vehicleTrim: "LT",
    vehiclePrice: 68000,
    status: "Sold",
    assignedSalespersonId: "mw1",
    assignedSalespersonName: "Marcus Webb",
    lastActivityAt: m(12),
    lastActivityChannel: "phone",
    segments: [],
  },
  {
    id: "L2-004",
    customerName: "Alex Romano",
    score: 89,
    aiInsights: ["Test drove yesterday"],
    vehicleName: "2024 Tesla Model Y",
    vehicleTrim: "Performance",
    vehiclePrice: 61000,
    status: "Appt Set",
    assignedSalespersonId: "mw1",
    assignedSalespersonName: "Marcus Webb",
    lastActivityAt: d(1),
    lastActivityChannel: "email",
    hasUnconfirmedAppt: true,
    segments: ["unconfirmed"],
  },
  {
    id: "L2-005",
    customerName: "Brian Liu",
    score: 72,
    aiInsights: ["Returning visitor 2×", "Inventory match"],
    vehicleName: "2024 Toyota 4Runner",
    vehicleTrim: "TRD Off-Road",
    vehiclePrice: 52000,
    status: "Working",
    assignedSalespersonId: "sa1",
    assignedSalespersonName: "Sarah Allen",
    lastActivityAt: d(6),
    lastActivityChannel: "sms",
    isSlipping: true,
    segments: ["slipping"],
  },
  {
    id: "L2-006",
    customerName: "Carlos Mendez",
    score: 68,
    aiInsights: ["Quote opened 2×"],
    vehicleName: "2024 Toyota Tacoma",
    vehicleTrim: "TRD Off-Road",
    vehiclePrice: 47000,
    status: "Working",
    assignedSalespersonId: "dm1",
    assignedSalespersonName: "David Martinez",
    lastActivityAt: d(3),
    lastActivityChannel: "email",
    isOverdueHandoff: true,
    handoffType: "Carfax",
    segments: ["slipping"],
  },
  {
    id: "L2-007",
    customerName: "Megan Clark",
    score: 41,
    aiInsights: ["Quote never opened"],
    vehicleName: "2024 Toyota Camry",
    vehicleTrim: "XSE",
    vehiclePrice: 35000,
    status: "Working",
    assignedSalespersonId: "sa1",
    assignedSalespersonName: "Sarah Allen",
    lastActivityAt: d(9),
    lastActivityChannel: "email",
    isSlipping: true,
    segments: ["slipping"],
  },
  {
    id: "L2-008",
    customerName: "Olivia Bennett",
    score: 58,
    aiInsights: ["Test drove last week"],
    vehicleName: "2024 Toyota Highlander",
    vehicleTrim: "Platinum",
    vehiclePrice: 54000,
    status: "Working",
    assignedSalespersonId: "dm1",
    assignedSalespersonName: "David Martinez",
    lastActivityAt: d(5),
    lastActivityChannel: "sms",
    isSlipping: true,
    segments: ["slipping"],
  },
  {
    id: "L2-009",
    customerName: "Jordan Blake",
    score: 86,
    aiInsights: ["Confirmed appt"],
    vehicleName: "2024 Toyota RAV4 Hybrid",
    vehicleTrim: "LE",
    vehiclePrice: 36000,
    status: "Appt Set",
    assignedSalespersonId: "sa1",
    assignedSalespersonName: "Sarah Allen",
    lastActivityAt: m(30),
    lastActivityChannel: "sms",
    segments: ["pre-qualified"],
  },
  {
    id: "L2-010",
    customerName: "Priya Patel",
    score: 78,
    aiInsights: ["Asked about extended test drive"],
    vehicleName: "2024 Honda CR-V",
    vehicleTrim: "Touring",
    vehiclePrice: 38000,
    status: "Working",
    assignedSalespersonId: "sa1",
    assignedSalespersonName: "Sarah Allen",
    lastActivityAt: h(1),
    lastActivityChannel: "email",
    hasInboundMessage: true,
    segments: [],
  },
  {
    id: "L2-011",
    customerName: "Jamie Foster",
    score: 84,
    aiInsights: ["Hot lead from Cars.com"],
    vehicleName: "2024 Mazda CX-5",
    vehicleTrim: "Premium",
    vehiclePrice: 34000,
    status: "New",
    assignedSalespersonId: null,
    assignedSalespersonName: null,
    lastActivityAt: m(22),
    lastActivityChannel: "web",
    segments: ["unassigned"],
  },
  {
    id: "L2-012",
    customerName: "Hana Park",
    score: 76,
    aiInsights: ["Trade mentioned"],
    vehicleName: "2024 Toyota Highlander Hybrid",
    vehicleTrim: "Limited",
    vehiclePrice: 51000,
    status: "New",
    assignedSalespersonId: null,
    assignedSalespersonName: null,
    lastActivityAt: m(47),
    lastActivityChannel: "web",
    segments: ["unassigned", "trade-in"],
  },
  {
    id: "L2-013",
    customerName: "Diego Ramos",
    score: 81,
    aiInsights: ["Financing inquiry"],
    vehicleName: "2024 Toyota Tacoma",
    vehicleTrim: "SR5",
    vehiclePrice: 42000,
    status: "New",
    assignedSalespersonId: null,
    assignedSalespersonName: null,
    lastActivityAt: h(1),
    lastActivityChannel: "web",
    segments: ["unassigned"],
  },
  {
    id: "L2-014",
    customerName: "Emily Rodriguez",
    score: 88,
    aiInsights: ["Pre-approved", "Returning"],
    vehicleName: "2023 Chevy Equinox",
    vehicleTrim: "LT",
    vehiclePrice: 31000,
    status: "Appt Set",
    assignedSalespersonId: "sa1",
    assignedSalespersonName: "Sarah Allen",
    lastActivityAt: h(3),
    lastActivityChannel: "email",
    segments: ["pre-qualified"],
  },
  {
    id: "L2-015",
    customerName: "Ravi Shah",
    score: 65,
    aiInsights: ["Awaiting trade decision"],
    vehicleName: "2024 Chevy Bolt EUV",
    vehicleTrim: "LT",
    vehiclePrice: 28000,
    status: "Working",
    assignedSalespersonId: "mw1",
    assignedSalespersonName: "Marcus Webb",
    lastActivityAt: d(2),
    lastActivityChannel: "phone",
    segments: ["trade-in"],
  },
  {
    id: "L2-016",
    customerName: "Tom Whitaker",
    score: 55,
    aiInsights: ["Asked about MPG"],
    vehicleName: "2024 Honda Civic",
    vehicleTrim: "Sport",
    vehiclePrice: 27000,
    status: "Working",
    assignedSalespersonId: "dm1",
    assignedSalespersonName: "David Martinez",
    lastActivityAt: h(5),
    lastActivityChannel: "web",
    segments: [],
  },
  {
    id: "L2-017",
    customerName: "Hana Suzuki",
    score: 81,
    aiInsights: ["Booked appt", "High budget"],
    vehicleName: "2024 Honda CR-V",
    vehicleTrim: "Touring",
    vehiclePrice: 40000,
    status: "Appt Set",
    assignedSalespersonId: "mw1",
    assignedSalespersonName: "Marcus Webb",
    lastActivityAt: h(2),
    lastActivityChannel: "sms",
    hasUnconfirmedAppt: true,
    segments: ["unconfirmed"],
  },
  {
    id: "L2-018",
    customerName: "Kevin Ortiz",
    score: 73,
    aiInsights: ["Trade-in mentioned", "Cash buyer"],
    vehicleName: "2024 Subaru Outback",
    vehicleTrim: "Limited",
    vehiclePrice: 41000,
    status: "Working",
    assignedSalespersonId: "sa1",
    assignedSalespersonName: "Sarah Allen",
    lastActivityAt: d(2),
    lastActivityChannel: "sms",
    segments: ["trade-in"],
  },
  {
    id: "L2-019",
    customerName: "Linda Park",
    score: 38,
    aiInsights: ["Lost to competitor"],
    vehicleName: "2023 Nissan Altima",
    vehicleTrim: "SV",
    vehiclePrice: 26000,
    status: "Lost",
    assignedSalespersonId: "dm1",
    assignedSalespersonName: "David Martinez",
    lastActivityAt: d(14),
    lastActivityChannel: "email",
    segments: [],
  },
  {
    id: "L2-020",
    customerName: "Aiden Clarke",
    score: 79,
    aiInsights: ["Showed", "Trade appraised"],
    vehicleName: "2024 Hyundai Santa Fe",
    vehicleTrim: "Calligraphy",
    vehiclePrice: 46000,
    status: "Showed",
    assignedSalespersonId: "mw1",
    assignedSalespersonName: "Marcus Webb",
    lastActivityAt: h(4),
    lastActivityChannel: "phone",
    segments: ["trade-in"],
  },
];

export type Lead2SegmentMeta = {
  key: Lead2SegmentKey | "all";
  label: string;
  emoji?: string;
  dotClass?: string;
  tooltip: string;
  adminOnly?: boolean;
};

export const lead2SegmentMeta: Lead2SegmentMeta[] = [
  {
    key: "all",
    label: "All",
    tooltip: "Show all leads in your workspace",
  },
  {
    key: "unassigned",
    label: "Unassigned",
    emoji: "⏰",
    dotClass: "bg-amber-500",
    tooltip: "Leads waiting to be assigned to a salesperson — high intent, no rep yet",
    adminOnly: true,
  },
  {
    key: "slipping",
    label: "Slipping",
    emoji: "⚠",
    dotClass: "bg-rose-500",
    tooltip: "Active leads going quiet — recover before 48h mark",
  },
  {
    key: "unconfirmed",
    label: "Unconfirmed",
    emoji: "📅",
    dotClass: "bg-rose-500",
    tooltip: "Appointments today/tomorrow that haven't been confirmed — confirm to cut no-shows",
  },
  {
    key: "pre-qualified",
    label: "Pre-qualified",
    emoji: "💰",
    dotClass: "bg-emerald-500",
    tooltip: "Financing approved and ready to sign — approval expires <14d",
  },
  {
    key: "trade-in",
    label: "Trade-in",
    emoji: "🔄",
    dotClass: "bg-purple-500",
    tooltip: "Mentioned a trade in the last 7 days — 2.4× close rate",
  },
];

export function timeAgo(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const mins = Math.round(diffMs / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.round(hrs / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  const weeks = Math.round(days / 7);
  return `${weeks} week${weeks === 1 ? "" : "s"} ago`;
}

/* ---------- Salespeople & current user (mock identity layer) ---------- */

export type Salesperson = {
  id: string;
  name: string;
  leadCount: number;
  preferredFor: string[];
};

export const salespeople: Salesperson[] = [
  { id: "sa1", name: "Sarah Allen", leadCount: 12, preferredFor: ["Toyota", "Honda"] },
  { id: "dm1", name: "David Martinez", leadCount: 8, preferredFor: ["Ford", "Chevy"] },
  { id: "mw1", name: "Marcus Webb", leadCount: 15, preferredFor: ["Tesla", "Chevy"] },
];

const REASON_ROTATION = [
  "2× better with this segment",
  "Best response time today",
  "Closes fastest in this price band",
];

function vehicleBrand(lead: Lead2): string {
  // "2024 Toyota RAV4 Hybrid" → "Toyota"; "2024 RAV4 Hybrid" → "RAV4"
  const parts = lead.vehicleName.split(" ").filter(Boolean);
  return parts[1] ?? parts[0] ?? "";
}

export function recommendSalesperson(
  lead: Lead2,
  pool: Salesperson[] = salespeople,
): { salesperson: Salesperson; reason: string } {
  const brand = vehicleBrand(lead);
  const match = pool
    .filter((sp) => sp.preferredFor.includes(brand))
    .sort((a, b) => a.leadCount - b.leadCount)[0];
  if (match) {
    return {
      salesperson: match,
      reason: `Specializes in ${brand} buyers · ${match.leadCount} leads`,
    };
  }
  const lowest = [...pool].sort((a, b) => a.leadCount - b.leadCount)[0];
  const idx = Math.abs(hashId(lead.id)) % REASON_ROTATION.length;
  return {
    salesperson: lowest,
    reason: `${REASON_ROTATION[idx]} · ${lowest.leadCount} leads`,
  };
}

function hashId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return h;
}

export function distributeRoundRobin(
  unassigned: Lead2[],
  pool: Salesperson[] = salespeople,
): { lead: Lead2; salesperson: Salesperson }[] {
  return unassigned.map((lead, i) => ({ lead, salesperson: pool[i % pool.length] }));
}

export type AppRole2 = "admin" | "salesperson";
export type AppUser2 = { id: string; name: string; role: AppRole2 };

/** Mock current salesperson identity (Sarah Allen). */
export const CURRENT_SALESPERSON: AppUser2 = {
  id: "sa1",
  name: "Sarah Allen",
  role: "salesperson",
};

export const CURRENT_ADMIN: AppUser2 = {
  id: "admin1",
  name: "Diane (GM)",
  role: "admin",
};

/** Data-layer access control. Components must read leads through this. */
export function getLeadsForUser(user: AppUser2, all: Lead2[] = leads2): Lead2[] {
  if (user.role === "admin") return all;
  return all.filter((l) => l.assignedSalespersonId === user.id);
}

/* ---------- Score breakdown (Feature A) ---------- */

export type ScoreDriver = { name: string; contribution: number };
export type ScoreBreakdown = {
  total: number;
  topDriver: string;
  drivers: ScoreDriver[];
};

/**
 * Derive a deterministic weighted breakdown from a lead's flags + score,
 * normalized so contributions sum to total.
 */
export function getScoreBreakdown(lead: Lead2): ScoreBreakdown {
  const raw: ScoreDriver[] = [];
  const isPreQual = lead.segments.includes("pre-qualified");
  const isTrade = lead.segments.includes("trade-in");
  const isSlipping = lead.isSlipping;
  const minsAgo = (Date.now() - lead.lastActivityAt.getTime()) / 60_000;
  const recent = minsAgo < 60 ? 4 : minsAgo < 60 * 24 ? 3 : minsAgo < 60 * 24 * 3 ? 2 : 1;

  if (isPreQual) raw.push({ name: "Financing approved", contribution: 4 });
  if (lead.hasInboundMessage) raw.push({ name: "Engagement velocity", contribution: 4 });
  raw.push({ name: "Inventory match", contribution: 3 });
  if (isTrade) raw.push({ name: "Trade-in mentioned", contribution: 3 });
  raw.push({ name: "Recency of activity", contribution: recent });
  if (lead.aiInsights.some((i) => /returning/i.test(i)))
    raw.push({ name: "Returning visitor", contribution: 3 });
  if (lead.hasUnconfirmedAppt) raw.push({ name: "Appointment booked", contribution: 3 });
  if (isSlipping) raw.push({ name: "Engagement decay (-)", contribution: 1 });
  if (lead.status === "Lost") raw.push({ name: "Lost outcome (-)", contribution: 1 });
  if (raw.length === 0) raw.push({ name: "Initial interest", contribution: 2 });

  // Normalize so contributions sum to lead.score
  const sumW = raw.reduce((s, x) => s + x.contribution, 0);
  const drivers = raw
    .map((x) => ({
      name: x.name,
      contribution: Math.max(1, Math.round((x.contribution / sumW) * lead.score)),
    }))
    .sort((a, b) => b.contribution - a.contribution);

  // Adjust last item so the sum exactly matches score
  const diff = lead.score - drivers.reduce((s, x) => s + x.contribution, 0);
  if (diff !== 0 && drivers.length) drivers[drivers.length - 1].contribution += diff;

  const top = isPreQual
    ? "Pre-qualified"
    : lead.hasInboundMessage
      ? "High engagement"
      : isTrade
        ? "Trade-in opportunity"
        : isSlipping
          ? "Stale (negative)"
          : (drivers[0]?.name ?? "Initial interest");

  return { total: lead.score, topDriver: top, drivers: drivers.slice(0, 4) };
}
