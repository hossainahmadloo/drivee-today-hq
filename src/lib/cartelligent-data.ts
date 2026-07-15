export type ActionType = "drop_price" | "hold_price" | "wholesale" | "fresh";

export type BodyType =
  | "SUV"
  | "Sedan"
  | "Truck"
  | "Coupe"
  | "Hatchback"
  | "Wagon"
  | "Convertible"
  | "Van"
  | "Minivan"
  | "Other";
export type ExteriorColor = string;
export type VehicleCondition = "new" | "used" | "cpo";
export type FuelType =
  | "Gasoline"
  | "Diesel"
  | "Hybrid"
  | "Plug-in Hybrid"
  | "Electric"
  | "Flex Fuel"
  | "Other";
export type TransmissionType = "Automatic" | "Manual" | "CVT" | "Dual-Clutch" | "Other";
export type DriveTrainType = "FWD" | "RWD" | "AWD" | "4WD";

export type Vehicle = {
  id: string;
  stock: string;
  vin?: string;
  year: number;
  make: string;
  model: string;
  trim?: string;
  bodyType: BodyType;
  exteriorColor: ExteriorColor;
  condition: VehicleCondition;
  price: number;
  marketPrice: number;
  mileage: number;
  hotness: number;
  daysInMarket: number;
  leads: number;
  leadsThisWeek: number;
  status: "available" | "sold";
  isSold?: boolean;
  financeable?: boolean;
  available?: boolean;
  thumbnail: string;
  recommendedAction: {
    type: ActionType;
    label: string;
    detail: string;
    why: string;
  } | null;
  videoCount: number;
  historyReport: null | {
    source: "CarFax" | "AutoCheck" | "Other";
    filename: string;
    uploadedDaysAgo: number;
  };
  firstMessage?: string;
  // Optional extended details
  interiorColor?: string;
  fuelType?: FuelType;
  transmission?: TransmissionType;
  driveTrain?: DriveTrainType;
  cylinders?: string;
  engine?: string;
  cityMpg?: string;
  highwayMpg?: string;
  titleStatus?: string;
};

const img = (seed: string) =>
  `https://images.unsplash.com/photo-${seed}?auto=format&fit=crop&w=120&h=120&q=70`;

// Curated unsplash car photos
const photos = [
  "1494976388531-d1058494cdd8",
  "1492144534655-ae79c964c9d7",
  "1503376780353-7e6692767b70",
  "1542362567-b07e54358753",
  "1552519507-da3b142c6e3d",
  "1606664515524-ed2f786a0bd6",
  "1583121274602-3e2820c69888",
  "1525609004556-c46c7d6cf023",
  "1511919884226-fd3cad34687c",
  "1580273916550-e323be2ae537",
  "1605559424843-9e4c228bf1c2",
  "1502877338535-766e1452684a",
  "1485291571150-772bcfc10da5",
  "1544636331-e26879cd4d9b",
  "1503736334956-4c8f8e92946d",
  "1542362567-b07e54358753",
  "1532581140115-3e355d1ed1de",
  "1567818735868-e71b99932e29",
  "1494976388531-d1058494cdd8",
  "1554744512-d6c603f27c54",
];

const raw: Omit<Vehicle, "thumbnail" | "videoCount" | "historyReport">[] = [
  {
    id: "v1",
    stock: "C24187",
    year: 2023,
    make: "Toyota",
    model: "RAV4",
    trim: "XLE",
    bodyType: "SUV",
    exteriorColor: "Black",
    condition: "cpo",
    price: 31495,
    marketPrice: 31900,
    mileage: 18420,
    hotness: 88,
    daysInMarket: 6,
    leads: 14,
    leadsThisWeek: 9,
    status: "available",
    isSold: false,
    financeable: true,
    available: true,
    recommendedAction: {
      type: "fresh",
      label: "Fresh Arrival",
      detail: "New stock, monitor 7 days",
      why: "On the lot just 6 days. Too early to act — track lead velocity through day 7 before pricing or promotion changes.",
    },
  },
  {
    id: "v2",
    stock: "U23942",
    year: 2019,
    make: "Honda",
    model: "Civic",
    trim: "EX",
    bodyType: "Sedan",
    exteriorColor: "White",
    condition: "used",
    price: 18995,
    marketPrice: 19400,
    mileage: 52310,
    hotness: 74,
    daysInMarket: 22,
    leads: 8,
    leadsThisWeek: 3,
    status: "available",
    isSold: false,
    financeable: true,
    available: true,
    recommendedAction: null,
  },
  {
    id: "v3",
    stock: "U22841",
    year: 2016,
    make: "Ford",
    model: "F-150",
    trim: "XLT",
    bodyType: "Truck",
    exteriorColor: "Silver",
    condition: "used",
    price: 24995,
    marketPrice: 23800,
    mileage: 78900,
    hotness: 42,
    daysInMarket: 48,
    leads: 3,
    leadsThisWeek: 0,
    status: "available",
    isSold: false,
    financeable: true,
    available: true,
    recommendedAction: {
      type: "drop_price",
      label: "Drop Price",
      detail: "Suggest -$1,200 price reduction",
      why: "48 days in market vs. your average of 22 for similar trims. Last 4 similar units sold after avg 6% reduction.",
    },
  },
  {
    id: "v4",
    stock: "C24201",
    year: 2024,
    make: "Tesla",
    model: "Model 3",
    trim: "Long Range",
    bodyType: "Sedan",
    exteriorColor: "White",
    condition: "new",
    price: 42990,
    marketPrice: 43500,
    mileage: 4210,
    hotness: 95,
    daysInMarket: 2,
    leads: 21,
    leadsThisWeek: 21,
    status: "available",
    isSold: false,
    financeable: true,
    available: true,
    recommendedAction: {
      type: "hold_price",
      label: "Hot — Hold Price",
      detail: "21 leads in 2 days, defend pricing",
      why: "Hotness 95/100 with 21 leads in 48 hours. Demand far exceeds supply at this trim — any discount leaves money on the table.",
    },
  },
  {
    id: "v5",
    stock: "U21884",
    year: 2014,
    make: "Chevrolet",
    model: "Malibu",
    trim: "LT",
    bodyType: "Sedan",
    exteriorColor: "Gray",
    condition: "used",
    price: 9495,
    marketPrice: 10200,
    mileage: 112400,
    hotness: 28,
    daysInMarket: 67,
    leads: 1,
    leadsThisWeek: 0,
    status: "available",
    isSold: false,
    financeable: true,
    available: true,
    recommendedAction: {
      type: "wholesale",
      label: "Wholesale Candidate",
      detail: "67 days, dead — consider auction",
      why: "67 days, 1 lifetime lead, none this week. Carrying cost ($14/day) now exceeds projected retail margin. Auction recovers capital faster.",
    },
  },
  {
    id: "v6",
    stock: "U23110",
    year: 2021,
    make: "Subaru",
    model: "Outback",
    trim: "Premium",
    bodyType: "Wagon",
    exteriorColor: "Blue",
    condition: "used",
    price: 28495,
    marketPrice: 28100,
    mileage: 31200,
    hotness: 71,
    daysInMarket: 18,
    leads: 6,
    leadsThisWeek: 2,
    status: "available",
    isSold: false,
    financeable: true,
    available: true,
    recommendedAction: null,
  },
  {
    id: "v7",
    stock: "U22456",
    year: 2017,
    make: "Jeep",
    model: "Wrangler",
    trim: "Sport",
    bodyType: "SUV",
    exteriorColor: "Red",
    condition: "used",
    price: 26995,
    marketPrice: 26700,
    mileage: 64800,
    hotness: 66,
    daysInMarket: 31,
    leads: 5,
    leadsThisWeek: 1,
    status: "available",
    isSold: false,
    financeable: true,
    available: true,
    recommendedAction: {
      type: "drop_price",
      label: "Drop Price",
      detail: "Suggest -$500 price refresh",
      why: "Crossed the 30-day threshold with cooling weekly leads (5 → 1). Above your average sell price for this segment by 4.2% — a small adjustment usually re-triggers algorithmic visibility.",
    },
  },
  {
    id: "v8",
    stock: "U20991",
    year: 2012,
    make: "Nissan",
    model: "Altima",
    trim: "S",
    bodyType: "Sedan",
    exteriorColor: "Silver",
    condition: "used",
    price: 7495,
    marketPrice: 8100,
    mileage: 138900,
    hotness: 19,
    daysInMarket: 82,
    leads: 0,
    leadsThisWeek: 0,
    status: "available",
    isSold: false,
    financeable: false,
    available: true,
    recommendedAction: {
      type: "wholesale",
      label: "Wholesale Candidate",
      detail: "82 days, 0 leads — send to auction",
      why: "82 days with zero leads at any point. High mileage and segment softness. Auction floor likely exceeds further price-cut net.",
    },
  },
  {
    id: "v9",
    stock: "C24155",
    year: 2022,
    make: "Hyundai",
    model: "Tucson",
    trim: "SEL",
    bodyType: "SUV",
    exteriorColor: "Gray",
    condition: "used",
    price: 24995,
    marketPrice: 25200,
    mileage: 22100,
    hotness: 78,
    daysInMarket: 12,
    leads: 9,
    leadsThisWeek: 4,
    status: "available",
    isSold: false,
    financeable: true,
    available: true,
    recommendedAction: {
      type: "hold_price",
      label: "Hot — Hold Price",
      detail: "9 leads in 12 days, defend pricing",
      why: "Strong weekly lead flow at current price. Holding preserves margin while demand is already elevated.",
    },
  },
  {
    id: "v10",
    stock: "U22001",
    year: 2018,
    make: "BMW",
    model: "330i",
    trim: "xDrive",
    bodyType: "Sedan",
    exteriorColor: "Black",
    condition: "used",
    price: 22995,
    marketPrice: 22400,
    mileage: 58200,
    hotness: 58,
    daysInMarket: 38,
    leads: 4,
    leadsThisWeek: 1,
    status: "available",
    isSold: false,
    financeable: true,
    available: true,
    recommendedAction: {
      type: "drop_price",
      label: "Drop Price",
      detail: "Suggest -$800 price reduction",
      why: "38 days in market with leads decaying. Comparable units in your sold history closed at lower price points.",
    },
  },
  {
    id: "v11",
    stock: "U21558",
    year: 2015,
    make: "Mazda",
    model: "CX-5",
    trim: "Touring",
    bodyType: "SUV",
    exteriorColor: "Red",
    condition: "used",
    price: 12995,
    marketPrice: 13400,
    mileage: 89400,
    hotness: 49,
    daysInMarket: 44,
    leads: 2,
    leadsThisWeek: 1,
    status: "available",
    isSold: false,
    financeable: true,
    available: true,
    recommendedAction: null,
  },
  {
    id: "v12",
    stock: "C24210",
    year: 2024,
    make: "Kia",
    model: "Telluride",
    trim: "EX",
    bodyType: "SUV",
    exteriorColor: "Black",
    condition: "new",
    price: 44995,
    marketPrice: 45200,
    mileage: 1820,
    hotness: 91,
    daysInMarket: 4,
    leads: 17,
    leadsThisWeek: 12,
    status: "available",
    isSold: false,
    financeable: true,
    available: true,
    recommendedAction: {
      type: "hold_price",
      label: "Hot — Hold Price",
      detail: "12 leads in 5 days, defend pricing",
      why: "Top 5% hotness in your inventory, priced under market. Discounting now would compress margin without accelerating an already-fast sale.",
    },
  },
  {
    id: "v13",
    stock: "U21330",
    year: 2013,
    make: "Volkswagen",
    model: "Jetta",
    trim: "SE",
    bodyType: "Sedan",
    exteriorColor: "Silver",
    condition: "used",
    price: 8495,
    marketPrice: 9100,
    mileage: 124500,
    hotness: 24,
    daysInMarket: 71,
    leads: 1,
    leadsThisWeek: 0,
    status: "available",
    isSold: false,
    financeable: false,
    available: true,
    recommendedAction: {
      type: "wholesale",
      label: "Wholesale Candidate",
      detail: "71 days, near-zero leads — auction",
      why: "71 days with a single lead. Aging segment and high mileage cap retail upside. Auction proceeds typically beat further holding costs.",
    },
  },
  {
    id: "v14",
    stock: "U22789",
    year: 2020,
    make: "Ram",
    model: "1500",
    trim: "Big Horn",
    bodyType: "Truck",
    exteriorColor: "White",
    condition: "used",
    price: 34995,
    marketPrice: 35400,
    mileage: 41200,
    hotness: 82,
    daysInMarket: 9,
    leads: 11,
    leadsThisWeek: 5,
    status: "available",
    isSold: false,
    financeable: true,
    available: true,
    recommendedAction: {
      type: "hold_price",
      label: "Hot — Hold Price",
      detail: "5 leads this week, defend pricing",
      why: "Hotness 82 with consistent weekly lead flow — current price is already converting well.",
    },
  },
  {
    id: "v15",
    stock: "U22011",
    year: 2010,
    make: "Lexus",
    model: "RX 350",
    trim: "Base",
    bodyType: "SUV",
    exteriorColor: "Beige",
    condition: "used",
    price: 10995,
    marketPrice: 11400,
    mileage: 142000,
    hotness: 36,
    daysInMarket: 53,
    leads: 2,
    leadsThisWeek: 0,
    status: "available",
    isSold: false,
    financeable: true,
    available: true,
    recommendedAction: {
      type: "drop_price",
      label: "Drop Price",
      detail: "Suggest -$600 price refresh",
      why: "53 days in market with 0 leads in past 14 days suggests pricing issue. A modest cut re-surfaces the listing on third-party portals and resets shopper attention.",
    },
  },
  {
    id: "v16",
    stock: "C24178",
    year: 2023,
    make: "Mercedes-Benz",
    model: "GLC 300",
    trim: "4MATIC",
    bodyType: "SUV",
    exteriorColor: "Black",
    condition: "cpo",
    price: 39995,
    marketPrice: 40800,
    mileage: 14200,
    hotness: 80,
    daysInMarket: 11,
    leads: 10,
    leadsThisWeek: 4,
    status: "available",
    isSold: false,
    financeable: true,
    available: true,
    recommendedAction: {
      type: "hold_price",
      label: "Hot — Hold Price",
      detail: "4 leads this week, defend pricing",
      why: "Hotness 80/100 with steady weekly lead flow at current price. Demand is already elevated — discounting compresses margin without accelerating the sale.",
    },
  },
  {
    id: "v17",
    stock: "U21770",
    year: 2017,
    make: "GMC",
    model: "Acadia",
    trim: "SLT",
    bodyType: "SUV",
    exteriorColor: "Blue",
    condition: "used",
    price: 16995,
    marketPrice: 17600,
    mileage: 81200,
    hotness: 52,
    daysInMarket: 35,
    leads: 3,
    leadsThisWeek: 1,
    status: "available",
    isSold: false,
    financeable: true,
    available: true,
    recommendedAction: null,
  },
  {
    id: "v18",
    stock: "U22330",
    year: 2019,
    make: "Audi",
    model: "Q5",
    trim: "Premium Plus",
    bodyType: "SUV",
    exteriorColor: "Gray",
    condition: "used",
    price: 28995,
    marketPrice: 29200,
    mileage: 49800,
    hotness: 69,
    daysInMarket: 26,
    leads: 6,
    leadsThisWeek: 2,
    status: "available",
    isSold: false,
    financeable: true,
    available: true,
    recommendedAction: null,
  },
  {
    id: "v19",
    stock: "U20887",
    year: 2011,
    make: "Dodge",
    model: "Charger",
    trim: "SE",
    bodyType: "Sedan",
    exteriorColor: "Black",
    condition: "used",
    price: 7995,
    marketPrice: 8600,
    mileage: 156000,
    hotness: 22,
    daysInMarket: 88,
    leads: 0,
    leadsThisWeek: 0,
    status: "available",
    isSold: false,
    financeable: false,
    available: true,
    recommendedAction: {
      type: "wholesale",
      label: "Wholesale Candidate",
      detail: "88 days, 0 leads — send to auction",
      why: "88 days, never produced a lead. High mileage and weak segment demand. Capital recovery via auction outpaces any further retail attempt.",
    },
  },
  {
    id: "v20",
    stock: "C24199",
    year: 2022,
    make: "Ford",
    model: "Mustang Mach-E",
    trim: "Premium",
    bodyType: "SUV",
    exteriorColor: "Red",
    condition: "used",
    price: 36995,
    marketPrice: 37400,
    mileage: 19800,
    hotness: 76,
    daysInMarket: 14,
    leads: 9,
    leadsThisWeek: 3,
    status: "available",
    isSold: false,
    financeable: true,
    available: true,
    recommendedAction: {
      type: "hold_price",
      label: "Hot — Hold Price",
      detail: "3 leads this week, defend pricing",
      why: "EV demand strong with steady weekly lead flow. Holding price preserves margin while interest is already elevated.",
    },
  },
];

export const vehicles: Vehicle[] = raw.map((v, i) => ({
  ...v,
  thumbnail: img(photos[i % photos.length]),
  ...mediaFor(v.id, v.year, v.price),
}));

// Deterministic media coverage so totals roughly match: ~16% have videos, ~73% have history reports.
// Newer/expensive vehicles are more likely to have both.
function mediaFor(
  id: string,
  year: number,
  price: number,
): Pick<Vehicle, "videoCount" | "historyReport"> {
  const newish = year >= 2020;
  const premium = price >= 25000;
  // hash id → 0..99
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const r = h % 100;

  // Videos: ~16% overall. Bump if newish + premium.
  let videoChance = 10;
  if (newish) videoChance += 10;
  if (premium) videoChance += 8;
  const hasVideo = r < videoChance;
  const videoCount = hasVideo ? (r % 3 === 0 ? 2 : 1) : 0;

  // History report: ~73% overall. Bump if newish + premium.
  let historyChance = 60;
  if (newish) historyChance += 15;
  if (premium) historyChance += 10;
  const hasHistory = (h >> 7) % 100 < historyChance;
  const sources: Array<"CarFax" | "AutoCheck" | "Other"> = ["CarFax", "AutoCheck", "Other"];
  const historyReport = hasHistory
    ? {
        source: sources[h % 3],
        filename: `report-${id}.pdf`,
        uploadedDaysAgo: (h % 14) + 1,
      }
    : null;

  return { videoCount, historyReport };
}

export const totalInventory = 201;
export const soldCount = 47;

// Display totals for the intelligence strip — fixed to scope per spec.
export const videoCoverage = { with: 32, total: totalInventory };
export const historyCoverage = { with: 147, total: totalInventory };

export type FilterChip =
  | "All"
  | "Hot"
  | "Stuck"
  | "Stale (30+ days)"
  | "New Arrivals"
  | "Missing Video"
  | "Missing History";

export const filterChips: FilterChip[] = [
  "All",
  "Hot",
  "Stuck",
  "Stale (30+ days)",
  "New Arrivals",
  "Missing Video",
  "Missing History",
];

export function applyChipFilter(list: Vehicle[], chip: FilterChip): Vehicle[] {
  switch (chip) {
    case "Hot":
      return list.filter((v) => v.hotness >= 75);
    case "Stuck":
      return list.filter((v) => v.daysInMarket >= 30 && v.leadsThisWeek <= 1);
    case "Stale (30+ days)":
      return list.filter((v) => v.daysInMarket >= 30);
    case "New Arrivals":
      return list.filter((v) => v.daysInMarket <= 7);
    case "Missing Video":
      return list.filter((v) => v.videoCount === 0).sort((a, b) => b.hotness - a.hotness);
    case "Missing History":
      return list.filter((v) => v.historyReport === null).sort((a, b) => b.hotness - a.hotness);
    default:
      return list;
  }
}

export function ageBucket(days: number): {
  label: "Fresh" | "Watch" | "Stale" | "Critical" | "Dead";
  bg: string;
  text: string;
} {
  if (days <= 14) return { label: "Fresh", bg: "transparent", text: "#64748b" };
  if (days <= 30) return { label: "Watch", bg: "#f1f5f9", text: "#475569" };
  if (days <= 45) return { label: "Stale", bg: "#fef3c7", text: "#92400e" };
  if (days <= 60) return { label: "Critical", bg: "#ffedd5", text: "#9a3412" };
  return { label: "Dead", bg: "#fee2e2", text: "#991b1b" };
}

export function hotnessColor(h: number): string {
  if (h <= 30) return "#ef4444";
  if (h <= 60) return "#f59e0b";
  return "#10b981";
}

export function actionAccent(type: ActionType): { bg: string; text: string; dot: string } {
  const tint = (token: string) => `color-mix(in oklab, var(--${token}) 14%, transparent)`;
  switch (type) {
    case "drop_price":
      return { bg: tint("warning"), text: "var(--warning)", dot: "var(--warning)" };
    case "hold_price":
      return { bg: tint("success"), text: "var(--success)", dot: "var(--success)" };
    case "wholesale":
      return { bg: tint("destructive"), text: "var(--destructive)", dot: "var(--destructive)" };
    case "fresh":
      return {
        bg: "var(--muted)",
        text: "var(--muted-foreground)",
        dot: "var(--muted-foreground)",
      };
  }
}

/* ---------- Hotness breakdown (your-data only) ---------- */

export type HotnessFactor = {
  key: "demand" | "engagement" | "historical" | "freshness";
  label: string;
  weight: number; // segment cap
  value: number; // achieved (can exceed weight for freshness bonus)
  pct: number; // 0..1+ (value / weight)
  color: string; // segment color
  note: string; // contributing factor copy
};

export type HotnessBreakdown = {
  score: number;
  factors: HotnessFactor[];
};

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

export function getHotnessBreakdown(v: Vehicle): HotnessBreakdown {
  // Lead Demand (cap 35)
  const demandRaw = v.leadsThisWeek * 2.2 + v.leads * 0.6;
  const demandVal = clamp(Math.round(demandRaw), 0, 35);
  const demandTrend =
    v.leadsThisWeek >= Math.max(2, Math.round(v.leads / 4))
      ? "accelerating week-over-week"
      : "softening week-over-week";
  const demand: HotnessFactor = {
    key: "demand",
    label: "Lead Demand",
    weight: 35,
    value: demandVal,
    pct: demandVal / 35,
    color: "#16a34a",
    note: `${v.leads} leads in last 14 days — ${demandTrend}`,
  };

  // Engagement Quality (cap 25) — VDP/inquiry strength, deterministic mock
  const engBase = Math.round(25 * (0.45 + (v.hotness / 100) * 0.45));
  const engVal = clamp(engBase, 0, 25);
  const engagement: HotnessFactor = {
    key: "engagement",
    label: "Engagement Quality",
    weight: 25,
    value: engVal,
    pct: engVal / 25,
    color: engVal >= 19 ? "#16a34a" : engVal >= 13 ? "#f59e0b" : "#ef4444",
    note:
      v.leads > 0
        ? "Strong VDP views, but no test drive requests yet"
        : "Low VDP engagement and no inquiries logged",
  };

  // Historical Performance (cap 25) — your sold history for similar units
  const histDays = 14 + ((v.hotness * 31) % 12); // 14–25 days
  const histVal = clamp(Math.round(25 * (v.hotness / 100) * 0.95 + 1), 0, 25);
  const historical: HotnessFactor = {
    key: "historical",
    label: "Historical Performance",
    weight: 25,
    value: histVal,
    pct: histVal / 25,
    color: histVal >= 19 ? "#16a34a" : histVal >= 13 ? "#f59e0b" : "#ef4444",
    note: `Last 4 similar ${v.model}s sold in avg ${histDays} days`,
  };

  // Freshness (cap 15, bonus allowed up to ~18)
  let freshVal = 4;
  let freshNote = `Listed ${v.daysInMarket} days ago`;
  if (v.daysInMarket <= 7) {
    freshVal = 18;
    freshNote = `Listed ${v.daysInMarket} days ago — fresh inventory bonus active`;
  } else if (v.daysInMarket <= 14) {
    freshVal = 14;
  } else if (v.daysInMarket <= 30) {
    freshVal = 9;
  } else if (v.daysInMarket <= 45) {
    freshVal = 6;
    freshNote = `${v.daysInMarket} days listed — freshness fading`;
  } else {
    freshVal = 3;
    freshNote = `${v.daysInMarket} days listed — no longer fresh`;
  }
  const freshness: HotnessFactor = {
    key: "freshness",
    label: "Freshness",
    weight: 15,
    value: freshVal,
    pct: freshVal / 15,
    color: "#2563eb",
    note: freshNote,
  };

  return {
    score: v.hotness,
    factors: [demand, engagement, historical, freshness],
  };
}
