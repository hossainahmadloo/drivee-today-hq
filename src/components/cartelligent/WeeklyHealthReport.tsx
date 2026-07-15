import { TrendingUp, TrendingDown, Mail, ArrowRight, AlertTriangle } from "lucide-react";
import { vehicles, ageBucket, actionAccent } from "@/lib/cartelligent-data";

const fmtMoney = (n: number) => `$${n.toLocaleString("en-US")}`;
const fmtMiles = (n: number) => `${n.toLocaleString("en-US")} mi`;

const heroMetrics = [
  {
    label: "Avg days to sell",
    value: "24",
    trend: -3,
    trendLabel: "vs last week",
    positiveIsDown: true,
  },
  {
    label: "Inventory turn rate",
    value: "18%",
    trend: 2,
    trendLabel: "vs last week",
    positiveIsDown: false,
  },
  {
    label: "Leads-to-sale ratio",
    value: "1:14",
    trend: -1,
    trendLabel: "vs last week",
    positiveIsDown: true,
  },
  {
    label: "Stuck inventory value",
    value: "$187,000",
    trend: 12000,
    trendLabel: "vs last week",
    positiveIsDown: true,
    isCurrency: true,
  },
];

const topMovers = [
  {
    id: "tm1",
    year: 2023,
    make: "Toyota",
    model: "Camry",
    trim: "SE",
    days: 4,
    price: 27495,
    photo: "1494976388531-d1058494cdd8",
  },
  {
    id: "tm2",
    year: 2024,
    make: "Honda",
    model: "CR-V",
    trim: "EX-L",
    days: 6,
    price: 33950,
    photo: "1542362567-b07e54358753",
  },
  {
    id: "tm3",
    year: 2022,
    make: "Ford",
    model: "Bronco Sport",
    trim: "Outer Banks",
    days: 7,
    price: 31200,
    photo: "1503376780353-7e6692767b70",
  },
];

const repPerformance = [
  { name: "Mike R.", note: "4 stuck leads, 0 follow-ups in 5 days", severity: "high" },
  { name: "Sarah K.", note: "3 stuck leads, last touch 3 days ago", severity: "medium" },
  { name: "Jordan P.", note: "2 stuck leads, last touch 4 days ago", severity: "medium" },
];

function img(seed: string, w = 320, h = 200) {
  return `https://images.unsplash.com/photo-${seed}?auto=format&fit=crop&w=${w}&h=${h}&q=70`;
}

export function WeeklyHealthReport({ dealerName }: { dealerName: string }) {
  const critical = vehicles
    .filter((v) => v.status === "available" && v.daysInMarket >= 60)
    .slice(0, 5);
  const priceAdjustments = vehicles
    .filter((v) => v.status === "available" && v.recommendedAction?.type === "drop_price")
    .slice(0, 5);

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="mt-6 space-y-10">
      {/* Briefing intro */}
      <div>
        <div
          className="text-[10px] font-semibold uppercase tracking-wider"
          style={{ color: "var(--ai)" }}
        >
          Monday Briefing
        </div>
        <h2 className="mt-1 text-xl font-semibold" style={{ color: "var(--foreground)" }}>
          Weekly Health Report — {dealerName}
        </h2>
        <p className="mt-1 text-sm" style={{ color: "var(--muted-foreground)" }}>
          A one-page read of your inventory's health, where momentum is building, and where it's
          stalled.
        </p>
      </div>

      {/* Hero metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {heroMetrics.map((m) => {
          const isImprovement = m.positiveIsDown ? m.trend < 0 : m.trend > 0;
          const Trend = isImprovement ? TrendingDown : TrendingUp;
          const color = isImprovement ? "var(--success)" : "var(--destructive)";
          const bg = isImprovement
            ? "color-mix(in oklab, var(--success) 10%, transparent)"
            : "color-mix(in oklab, var(--destructive) 10%, transparent)";
          const trendText = m.isCurrency
            ? `${m.trend > 0 ? "+" : ""}${fmtMoney(Math.abs(m.trend) * Math.sign(m.trend))}`
            : `${m.trend > 0 ? "+" : ""}${m.trend}`;
          return (
            <div
              key={m.label}
              className="p-5"
              style={{
                borderRadius: 8,
                border: "1px solid var(--border)",
                backgroundColor: "var(--card)",
              }}
            >
              <div
                className="text-[11px] uppercase tracking-wider"
                style={{ color: "var(--muted-foreground)" }}
              >
                {m.label}
              </div>
              <div
                className="mt-2 text-3xl font-semibold tracking-tight"
                style={{ color: "var(--foreground)" }}
              >
                {m.value}
              </div>
              <div
                className="mt-3 inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium"
                style={{ borderRadius: 6, backgroundColor: bg, color }}
              >
                <Trend className="h-3 w-3" />
                {trendText}{" "}
                <span style={{ color: "var(--muted-foreground)", fontWeight: 500 }}>
                  {m.trendLabel}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Top movers */}
      <section>
        <SectionHeader title="Top Movers This Week" subtitle="Sold fastest — what's working" />
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          {topMovers.map((v) => (
            <div
              key={v.id}
              className="overflow-hidden"
              style={{
                borderRadius: 8,
                border: "1px solid var(--border)",
                backgroundColor: "var(--card)",
              }}
            >
              <img
                src={img(v.photo)}
                alt={`${v.year} ${v.make} ${v.model}`}
                className="w-full object-cover"
                style={{ height: 140, backgroundColor: "var(--muted)" }}
              />
              <div className="p-4">
                <div className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>
                  {v.year} {v.make} {v.model}
                  <span className="font-normal" style={{ color: "var(--muted-foreground)" }}>
                    {" "}
                    {v.trim}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <div
                      className="text-[11px] uppercase tracking-wider"
                      style={{ color: "var(--muted-foreground)" }}
                    >
                      Days to sell
                    </div>
                    <div className="text-lg font-semibold" style={{ color: "var(--success)" }}>
                      {v.days}d
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className="text-[11px] uppercase tracking-wider"
                      style={{ color: "var(--muted-foreground)" }}
                    >
                      Sale price
                    </div>
                    <div className="text-lg font-semibold" style={{ color: "var(--foreground)" }}>
                      {fmtMoney(v.price)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Critical attention */}
      <section>
        <SectionHeader
          title="Critical Attention Needed"
          subtitle={`${critical.length} vehicles flagged Critical or Dead`}
          accent="var(--destructive)"
        />
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {critical.map((v) => {
            const accent = v.recommendedAction
              ? actionAccent(v.recommendedAction.type)
              : {
                  bg: "var(--muted)",
                  text: "var(--muted-foreground)",
                  dot: "var(--muted-foreground)",
                };
            const age = ageBucket(v.daysInMarket);
            return (
              <div
                key={v.id}
                className="overflow-hidden"
                style={{
                  borderRadius: 8,
                  border: "1px solid var(--border)",
                  backgroundColor: "var(--card)",
                }}
              >
                <div className="flex items-stretch">
                  <img
                    src={v.thumbnail.replace("w=120&h=120", "w=200&h=200")}
                    alt=""
                    className="object-cover"
                    style={{ width: 96, height: 96, backgroundColor: "var(--muted)" }}
                  />
                  <div className="flex-1 p-3 min-w-0">
                    <div
                      className="text-[13px] font-semibold truncate"
                      style={{ color: "var(--foreground)" }}
                    >
                      {v.year} {v.make} {v.model}
                    </div>
                    <div className="text-[11px]" style={{ color: "var(--muted-foreground)" }}>
                      Stock #{v.stock} · {fmtMiles(v.mileage)}
                    </div>
                    <div
                      className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5"
                      style={{ borderRadius: 4, backgroundColor: age.bg }}
                    >
                      <span
                        className="text-[10px] font-semibold uppercase tracking-wider"
                        style={{ color: age.text }}
                      >
                        {v.daysInMarket}d · {age.label}
                      </span>
                    </div>
                  </div>
                </div>
                <div
                  className="px-3 py-3"
                  style={{ borderTop: "1px solid var(--muted)", backgroundColor: accent.bg }}
                >
                  <div
                    className="text-[10px] font-semibold uppercase tracking-wider"
                    style={{ color: accent.text }}
                  >
                    {v.recommendedAction?.label ?? "No recommendation"}
                  </div>
                  <div className="mt-0.5 text-[12px]" style={{ color: "var(--foreground)" }}>
                    {v.recommendedAction?.detail ?? "—"}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recommended price adjustments */}
      <section>
        <SectionHeader
          title="Recommended Price Adjustments"
          subtitle="Apply to refresh listing visibility and re-trigger demand"
        />
        <div
          className="mt-4 overflow-hidden"
          style={{
            borderRadius: 8,
            border: "1px solid var(--border)",
            backgroundColor: "var(--card)",
          }}
        >
          <div
            className="grid items-center px-5 text-[11px] uppercase tracking-wider"
            style={{
              gridTemplateColumns: "minmax(220px,2fr) 120px 130px minmax(220px,1.8fr) 120px",
              height: 40,
              backgroundColor: "var(--muted)",
              borderBottom: "1px solid var(--border)",
              color: "var(--muted-foreground)",
              gap: 16,
            }}
          >
            <div>Vehicle</div>
            <div>Current</div>
            <div>Suggested</div>
            <div>Reasoning</div>
            <div></div>
          </div>
          {priceAdjustments.map((v) => {
            const m = v.recommendedAction!.detail.match(/-\$([\d,]+)/);
            const drop = m ? parseInt(m[1].replace(/,/g, ""), 10) : 0;
            const suggested = v.price - drop;
            return (
              <div
                key={v.id}
                className="grid items-center px-5"
                style={{
                  gridTemplateColumns: "minmax(220px,2fr) 120px 130px minmax(220px,1.8fr) 120px",
                  minHeight: 64,
                  borderBottom: "1px solid var(--muted)",
                  gap: 16,
                }}
              >
                <div className="min-w-0">
                  <div
                    className="text-sm font-semibold truncate"
                    style={{ color: "var(--foreground)" }}
                  >
                    {v.year} {v.make} {v.model}
                    <span className="font-normal" style={{ color: "var(--muted-foreground)" }}>
                      {" "}
                      {v.trim}
                    </span>
                  </div>
                  <div className="text-[11px]" style={{ color: "var(--muted-foreground)" }}>
                    Stock #{v.stock} · {v.daysInMarket}d
                  </div>
                </div>
                <div className="text-sm" style={{ color: "var(--muted-foreground)" }}>
                  {fmtMoney(v.price)}
                </div>
                <div>
                  <div className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>
                    {fmtMoney(suggested)}
                  </div>
                  <div className="text-[11px] font-medium" style={{ color: "var(--warning)" }}>
                    −{fmtMoney(drop)}
                  </div>
                </div>
                <div className="text-[12px]" style={{ color: "var(--muted-foreground)" }}>
                  {v.recommendedAction!.why}
                </div>
                <div className="flex justify-end">
                  <button
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white"
                    style={{ borderRadius: 6, backgroundColor: "var(--ai)" }}
                  >
                    Apply <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sales team performance */}
      <section>
        <SectionHeader
          title="Sales Team Performance Note"
          subtitle="Reps sitting on stuck leads this week"
        />
        <div
          className="mt-4 p-4"
          style={{
            borderRadius: 8,
            border: "1px solid var(--border)",
            backgroundColor: "var(--card)",
          }}
        >
          <ul className="divide-y" style={{ borderColor: "var(--muted)" }}>
            {repPerformance.map((r) => {
              const tone =
                r.severity === "high"
                  ? {
                      bg: "color-mix(in oklab, var(--destructive) 10%, transparent)",
                      icon: "var(--destructive)",
                    }
                  : {
                      bg: "color-mix(in oklab, var(--warning) 10%, transparent)",
                      icon: "var(--warning)",
                    };
              return (
                <li key={r.name} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <span
                    className="inline-flex shrink-0 items-center justify-center"
                    style={{ width: 32, height: 32, borderRadius: 999, backgroundColor: tone.bg }}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" style={{ color: tone.icon }} />
                  </span>
                  <div className="flex-1">
                    <div className="text-sm" style={{ color: "var(--foreground)" }}>
                      <span className="font-semibold">{r.name}</span>
                      <span style={{ color: "var(--muted-foreground)" }}> — {r.note}</span>
                    </div>
                  </div>
                  <button className="text-[12px] font-medium" style={{ color: "var(--ai)" }}>
                    Coach →
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="flex flex-wrap items-center justify-between gap-3 pt-6"
        style={{ borderTop: "1px solid var(--border)" }}
      >
        <div className="text-[12px]" style={{ color: "var(--muted-foreground)" }}>
          Generated {today} · Drivee Intelligence
        </div>
        <button
          className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium"
          style={{
            borderRadius: 6,
            border: "1px solid var(--border)",
            backgroundColor: "var(--card)",
            color: "var(--muted-foreground)",
          }}
        >
          <Mail className="h-3.5 w-3.5" /> Email this report
        </button>
      </footer>
    </div>
  );
}

function SectionHeader({
  title,
  subtitle,
  accent,
}: {
  title: string;
  subtitle?: string;
  accent?: string;
}) {
  return (
    <div>
      <h3
        className="text-base font-semibold tracking-tight"
        style={{ color: accent ?? "var(--foreground)" }}
      >
        {title}
      </h3>
      {subtitle && (
        <p className="mt-0.5 text-[12px]" style={{ color: "var(--muted-foreground)" }}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
