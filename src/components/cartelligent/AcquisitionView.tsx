import { useMemo, useState } from "react";
import {
  Sparkles,
  ScanLine,
  Pencil,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  TrendingUp,
  TrendingDown,
  Bookmark,
  Plus,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

type Verdict = "strong" | "risky" | "pass";

type Comp = {
  id: string;
  thumb: string;
  ymm: string;
  trim: string;
  daysHeld: number;
  salePrice: number;
  gross: number;
};

type TurnRow = {
  model: string;
  units: number;
  avgDays: number;
  avgGross: number;
  sellThrough: number;
  trend: number[];
};

const fmtMoney = (n: number) => `$${n.toLocaleString("en-US")}`;

const img = (seed: string) =>
  `https://images.unsplash.com/photo-${seed}?auto=format&fit=crop&w=120&h=120&q=70`;

const COMPS: Comp[] = [
  {
    id: "c1",
    thumb: img("1494976388531-d1058494cdd8"),
    ymm: "2022 Toyota RAV4",
    trim: "XLE AWD",
    daysHeld: 14,
    salePrice: 31200,
    gross: 2940,
  },
  {
    id: "c2",
    thumb: img("1503376780353-7e6692767b70"),
    ymm: "2023 Toyota RAV4",
    trim: "LE",
    daysHeld: 22,
    salePrice: 30100,
    gross: 2410,
  },
  {
    id: "c3",
    thumb: img("1542362567-b07e54358753"),
    ymm: "2022 Toyota RAV4",
    trim: "XLE",
    daysHeld: 18,
    salePrice: 30950,
    gross: 3120,
  },
  {
    id: "c4",
    thumb: img("1606664515524-ed2f786a0bd6"),
    ymm: "2023 Toyota RAV4",
    trim: "XLE Premium",
    daysHeld: 11,
    salePrice: 32400,
    gross: 3380,
  },
  {
    id: "c5",
    thumb: img("1583121274602-3e2820c69888"),
    ymm: "2022 Toyota RAV4",
    trim: "Adventure",
    daysHeld: 28,
    salePrice: 31750,
    gross: 2210,
  },
];

const TURN_ROWS: TurnRow[] = [
  {
    model: "Toyota RAV4",
    units: 24,
    avgDays: 19,
    avgGross: 2840,
    sellThrough: 0.91,
    trend: [4, 3, 5, 6, 4, 7, 5],
  },
  {
    model: "Honda Civic",
    units: 19,
    avgDays: 22,
    avgGross: 1980,
    sellThrough: 0.84,
    trend: [3, 4, 3, 5, 4, 6, 5],
  },
  {
    model: "Tesla Model 3",
    units: 14,
    avgDays: 9,
    avgGross: 3120,
    sellThrough: 0.97,
    trend: [2, 3, 4, 3, 5, 6, 7],
  },
  {
    model: "Ford F-150",
    units: 17,
    avgDays: 31,
    avgGross: 3540,
    sellThrough: 0.72,
    trend: [5, 4, 3, 4, 3, 4, 3],
  },
  {
    model: "Hyundai Tucson",
    units: 12,
    avgDays: 21,
    avgGross: 2240,
    sellThrough: 0.79,
    trend: [2, 3, 4, 3, 4, 5, 4],
  },
  {
    model: "Kia Telluride",
    units: 11,
    avgDays: 14,
    avgGross: 3380,
    sellThrough: 0.93,
    trend: [3, 4, 5, 4, 5, 6, 7],
  },
  {
    model: "Subaru Outback",
    units: 13,
    avgDays: 24,
    avgGross: 2110,
    sellThrough: 0.81,
    trend: [3, 4, 3, 4, 3, 4, 3],
  },
  {
    model: "Jeep Wrangler",
    units: 9,
    avgDays: 33,
    avgGross: 3010,
    sellThrough: 0.66,
    trend: [4, 3, 4, 3, 2, 3, 2],
  },
  {
    model: "BMW 330i",
    units: 8,
    avgDays: 41,
    avgGross: 2780,
    sellThrough: 0.58,
    trend: [3, 2, 3, 2, 2, 3, 2],
  },
  {
    model: "Chevrolet Malibu",
    units: 7,
    avgDays: 47,
    avgGross: 1420,
    sellThrough: 0.49,
    trend: [3, 2, 2, 3, 2, 1, 2],
  },
  {
    model: "Ram 1500",
    units: 15,
    avgDays: 17,
    avgGross: 3260,
    sellThrough: 0.88,
    trend: [4, 5, 4, 5, 6, 5, 6],
  },
  {
    model: "Mercedes-Benz GLC",
    units: 6,
    avgDays: 28,
    avgGross: 3540,
    sellThrough: 0.71,
    trend: [3, 3, 4, 3, 4, 3, 4],
  },
];

function daysColor(d: number) {
  if (d < 20)
    return { bg: "color-mix(in oklab, var(--success) 18%, transparent)", text: "var(--success)" };
  if (d <= 40)
    return { bg: "color-mix(in oklab, var(--warning) 18%, transparent)", text: "var(--warning)" };
  return {
    bg: "color-mix(in oklab, var(--destructive) 18%, transparent)",
    text: "var(--destructive)",
  };
}

function Sparkline({ data, tone = "var(--ai)" }: { data: number[]; tone?: string }) {
  const w = 64;
  const h = 18;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const step = w / (data.length - 1);
  const pts = data
    .map((v, i) => {
      const x = i * step;
      const y = h - ((v - min) / Math.max(1, max - min)) * h;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  const up = data[data.length - 1] >= data[0];
  const stroke = tone === "auto" ? (up ? "var(--success)" : "var(--destructive)") : tone;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <polyline fill="none" stroke={stroke} strokeWidth={1.5} points={pts} />
    </svg>
  );
}

const VERDICT_STYLE: Record<
  Verdict,
  {
    bg: string;
    bar: string;
    text: string;
    label: string;
    summary: string;
    Icon: typeof CheckCircle2;
  }
> = {
  strong: {
    bg: "linear-gradient(90deg, color-mix(in oklab, var(--success) 18%, transparent) 0%, color-mix(in oklab, var(--success) 10%, transparent) 100%)",
    bar: "var(--success)",
    text: "var(--success)",
    label: "Strong Buy",
    summary: "Fits your fastest-moving segment — demand exceeds supply.",
    Icon: CheckCircle2,
  },
  risky: {
    bg: "linear-gradient(90deg, color-mix(in oklab, var(--warning) 18%, transparent) 0%, color-mix(in oklab, var(--warning) 8%, transparent) 100%)",
    bar: "var(--warning)",
    text: "var(--warning)",
    label: "Risky",
    summary: "Mixed signals — sells, but margin compression likely.",
    Icon: AlertTriangle,
  },
  pass: {
    bg: "linear-gradient(90deg, color-mix(in oklab, var(--destructive) 18%, transparent) 0%, color-mix(in oklab, var(--destructive) 10%, transparent) 100%)",
    bar: "var(--destructive)",
    text: "var(--destructive)",
    label: "Pass",
    summary: "Aging segment for your store — high carry risk.",
    Icon: XCircle,
  },
};

export function AcquisitionView() {
  const [mode, setMode] = useState<"vin" | "manual">("vin");
  const [vin, setVin] = useState("");
  const [form, setForm] = useState({
    year: "",
    make: "",
    model: "",
    trim: "",
    mileage: "",
    asking: "",
  });
  const [verdict, setVerdict] = useState<Verdict | null>(null);

  const analyze = () => {
    // Mock: cycle a deterministic verdict based on input length
    const seed = (mode === "vin" ? vin : Object.values(form).join("")).length;
    const v: Verdict = seed % 3 === 0 ? "strong" : seed % 3 === 1 ? "risky" : "pass";
    setVerdict(v);
  };

  return (
    <div className="mt-6 space-y-8">
      {/* Evaluate a Vehicle */}
      <section>
        <div className="mb-3 flex items-end justify-between">
          <div>
            <h2
              className="text-[18px] font-semibold tracking-tight"
              style={{ color: "var(--foreground)" }}
            >
              Evaluate a Vehicle
            </h2>
            <p className="mt-1 text-[12px]" style={{ color: "var(--muted-foreground)" }}>
              Drop a VIN or enter the basics — Drivee scores it against your sales history, demand,
              and pricing in seconds.
            </p>
          </div>
          <span
            className="text-[10px] font-semibold uppercase"
            style={{ color: "var(--muted-foreground)", letterSpacing: "0.1em" }}
          >
            Acquisition Intelligence
          </span>
        </div>

        <div
          className="overflow-hidden"
          style={{
            borderRadius: 12,
            border: "1px solid var(--border)",
            backgroundColor: "var(--card)",
            boxShadow: "0 1px 0 rgba(15,23,42,0.02), 0 8px 28px -20px rgba(15,23,42,0.18)",
          }}
        >
          {/* Mode toggle */}
          <div
            className="flex items-center gap-2 px-4 py-3"
            style={{ borderBottom: "1px solid var(--muted)", backgroundColor: "var(--muted)" }}
          >
            {[
              { key: "vin" as const, label: "Paste VIN", icon: ScanLine },
              { key: "manual" as const, label: "Manual entry", icon: Pencil },
            ].map((m) => {
              const active = mode === m.key;
              const Icon = m.icon;
              return (
                <button
                  key={m.key}
                  onClick={() => setMode(m.key)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium transition-colors"
                  style={{
                    borderRadius: 6,
                    border: active ? "1px solid var(--ai)" : "1px solid var(--border)",
                    backgroundColor: active
                      ? "color-mix(in oklab, var(--ai) 14%, transparent)"
                      : "var(--card)",
                    color: active ? "var(--ai)" : "var(--muted-foreground)",
                  }}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {m.label}
                </button>
              );
            })}
            <span className="ml-auto text-[11px]" style={{ color: "var(--muted-foreground)" }}>
              {mode === "vin"
                ? "AI auto-fills year, make, model, trim from VIN."
                : "Enter what you know — leave the rest blank."}
            </span>
          </div>

          {/* Inputs */}
          <div className="px-4 py-5">
            {mode === "vin" ? (
              <div className="flex items-center gap-3">
                <div
                  className="flex flex-1 items-center gap-3 px-4"
                  style={{
                    height: 56,
                    borderRadius: 10,
                    border: "1px solid var(--border)",
                    backgroundColor: "var(--card)",
                  }}
                >
                  <ScanLine className="h-4 w-4" style={{ color: "var(--muted-foreground)" }} />
                  <input
                    value={vin}
                    onChange={(e) => setVin(e.target.value.toUpperCase())}
                    placeholder="Paste VIN — e.g. 2T3W1RFV8NW123456"
                    maxLength={17}
                    className="flex-1 bg-transparent text-[15px] tracking-[0.06em] font-medium tabular-nums outline-none"
                    style={{ color: "var(--foreground)" }}
                  />
                  <span className="text-[11px]" style={{ color: "var(--muted-foreground)" }}>
                    {vin.length}/17
                  </span>
                </div>
                <AnalyzeBtn onClick={analyze} />
              </div>
            ) : (
              <div
                className="grid gap-3"
                style={{ gridTemplateColumns: "repeat(6, minmax(0, 1fr))" }}
              >
                <Field
                  label="Year"
                  value={form.year}
                  onChange={(v) => setForm({ ...form, year: v })}
                  placeholder="2022"
                />
                <Field
                  label="Make"
                  value={form.make}
                  onChange={(v) => setForm({ ...form, make: v })}
                  placeholder="Toyota"
                />
                <Field
                  label="Model"
                  value={form.model}
                  onChange={(v) => setForm({ ...form, model: v })}
                  placeholder="RAV4"
                />
                <Field
                  label="Trim"
                  value={form.trim}
                  onChange={(v) => setForm({ ...form, trim: v })}
                  placeholder="XLE"
                />
                <Field
                  label="Mileage"
                  value={form.mileage}
                  onChange={(v) => setForm({ ...form, mileage: v })}
                  placeholder="32,400"
                />
                <Field
                  label="Asking"
                  value={form.asking}
                  onChange={(v) => setForm({ ...form, asking: v })}
                  placeholder="$26,500"
                />
                <div className="col-span-6 mt-1 flex justify-end">
                  <AnalyzeBtn onClick={analyze} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Verdict */}
        {verdict && <VerdictPanel verdict={verdict} />}
      </section>

      {/* Inventory Turn Performance */}
      <TurnPerformance />
    </div>
  );
}

function AnalyzeBtn({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-2 px-5 text-[14px] font-semibold text-white transition-shadow"
      style={{
        height: 56,
        borderRadius: 10,
        background: "linear-gradient(135deg, var(--ai) 0%, var(--ai) 100%)",
        boxShadow: "0 6px 20px -6px rgba(37,99,235,0.55)",
      }}
    >
      <Sparkles className="h-4 w-4" />
      Analyze
    </button>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span
        className="text-[10px] font-semibold uppercase"
        style={{ color: "var(--muted-foreground)", letterSpacing: "0.08em" }}
      >
        {label}
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="bg-transparent px-3 text-[14px] outline-none"
        style={{
          height: 40,
          borderRadius: 8,
          border: "1px solid var(--border)",
          color: "var(--foreground)",
        }}
      />
    </label>
  );
}

function VerdictPanel({ verdict }: { verdict: Verdict }) {
  const v = VERDICT_STYLE[verdict];
  const Icon = v.Icon;
  return (
    <div className="mt-6 space-y-5">
      {/* Verdict bar */}
      <div
        className="flex items-center gap-4 px-5 py-4"
        style={{
          borderRadius: 12,
          background: v.bg,
          border: `1px solid ${v.bar}33`,
          borderLeft: `4px solid ${v.bar}`,
        }}
      >
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center"
          style={{ borderRadius: 999, backgroundColor: v.bar, color: "var(--card)" }}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div
            className="text-[10px] font-semibold uppercase"
            style={{ color: v.bar, letterSpacing: "0.12em" }}
          >
            Acquisition Verdict
          </div>
          <div
            className="mt-0.5 text-[18px] font-semibold tracking-tight"
            style={{ color: v.text }}
          >
            {v.label}{" "}
            <span style={{ color: v.text, opacity: 0.75, fontWeight: 500, fontSize: 14 }}>
              — {v.summary}
            </span>
          </div>
        </div>
      </div>

      {/* Insight grid */}
      <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
        <InsightCard
          eyebrow="Your Sales History"
          accent="var(--ai)"
          headline="7 sold · 19 day avg turn"
          body="You've moved 7 of these in the last 18 months at an average gross of $2,840."
        />
        <InsightCard
          eyebrow="Demand Signal"
          accent="var(--ai)"
          headline="12 matching leads YTD"
          body="3 unmatched buyers active in your CRM right now — a fit at the right price."
        />
        <InsightCard
          eyebrow="Pricing Guidance"
          accent="var(--ai)"
          headline="List $31,500 · Cap $32,800"
          body="Avoid above $32,800. Expect a ~4% reduction before sale based on segment history."
        />
        <InsightCard
          eyebrow="Risk Flags"
          accent="var(--destructive)"
          headline="2 similar units held 60+ days"
          body="Both required price drops to clear. Watch trim and color combinations carefully."
        />
      </div>

      {/* Comparable Sold Units */}
      <div
        className="overflow-hidden"
        style={{
          borderRadius: 10,
          border: "1px solid var(--border)",
          backgroundColor: "var(--card)",
        }}
      >
        <div
          className="flex items-center justify-between px-4 py-2.5"
          style={{ borderBottom: "1px solid var(--muted)", backgroundColor: "var(--muted)" }}
        >
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-semibold" style={{ color: "var(--foreground)" }}>
              Comparable Sold Units
            </span>
            <span className="text-[11px]" style={{ color: "var(--muted-foreground)" }}>
              Last 5 sold matching this segment
            </span>
          </div>
          <span
            className="text-[10px] font-semibold uppercase"
            style={{ color: "var(--muted-foreground)", letterSpacing: "0.1em" }}
          >
            12-mo window
          </span>
        </div>
        <div
          className="grid items-center px-4 py-2 text-[10px] uppercase"
          style={{
            gridTemplateColumns: "60px 2fr 1fr 1fr 1fr",
            color: "var(--muted-foreground)",
            letterSpacing: "0.08em",
            borderBottom: "1px solid var(--muted)",
            gap: 12,
          }}
        >
          <div></div>
          <div>Vehicle</div>
          <div className="text-right">Days held</div>
          <div className="text-right">Sale price</div>
          <div className="text-right">Gross</div>
        </div>
        {COMPS.map((c) => (
          <div
            key={c.id}
            className="grid items-center px-4"
            style={{
              gridTemplateColumns: "60px 2fr 1fr 1fr 1fr",
              gap: 12,
              minHeight: 60,
              borderBottom: "1px solid var(--muted)",
            }}
          >
            <img
              src={c.thumb}
              alt={c.ymm}
              loading="lazy"
              className="object-cover"
              style={{ width: 44, height: 44, borderRadius: 8, backgroundColor: "var(--muted)" }}
            />
            <div className="min-w-0">
              <div
                className="truncate text-[13.5px] font-semibold"
                style={{ color: "var(--foreground)" }}
              >
                {c.ymm}
              </div>
              <div className="truncate text-[11.5px]" style={{ color: "var(--muted-foreground)" }}>
                {c.trim}
              </div>
            </div>
            <div
              className="text-right text-[13px] tabular-nums"
              style={{ color: "var(--muted-foreground)" }}
            >
              {c.daysHeld}d
            </div>
            <div
              className="text-right text-[13px] font-semibold tabular-nums"
              style={{ color: "var(--foreground)" }}
            >
              {fmtMoney(c.salePrice)}
            </div>
            <div
              className="text-right text-[13px] font-semibold tabular-nums"
              style={{ color: "var(--success)" }}
            >
              +{fmtMoney(c.gross)}
            </div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-2">
        <button
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium transition-colors"
          style={{
            borderRadius: 8,
            border: "1px solid var(--border)",
            backgroundColor: "var(--card)",
            color: "var(--muted-foreground)",
          }}
        >
          <Bookmark className="h-3.5 w-3.5" />
          Save to Watchlist
        </button>
        <button
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-semibold text-white"
          style={{
            borderRadius: 8,
            backgroundColor: "var(--foreground)",
          }}
        >
          <Plus className="h-3.5 w-3.5" />
          Add to Inventory if Acquired
        </button>
      </div>
    </div>
  );
}

function InsightCard({
  eyebrow,
  headline,
  body,
  accent,
}: {
  eyebrow: string;
  headline: string;
  body: string;
  accent: string;
}) {
  return (
    <div
      className="p-4"
      style={{
        borderRadius: 10,
        border: "1px solid var(--border)",
        backgroundColor: "var(--card)",
      }}
    >
      <div className="flex items-center gap-1.5">
        <span style={{ width: 6, height: 6, borderRadius: 999, backgroundColor: accent }} />
        <span
          className="text-[10px] font-semibold uppercase"
          style={{ color: "var(--muted-foreground)", letterSpacing: "0.1em" }}
        >
          {eyebrow}
        </span>
      </div>
      <div
        className="mt-2 text-[15px] font-semibold tracking-tight"
        style={{ color: "var(--foreground)" }}
      >
        {headline}
      </div>
      <p
        className="mt-1 text-[12.5px] leading-relaxed"
        style={{ color: "var(--muted-foreground)" }}
      >
        {body}
      </p>
    </div>
  );
}

type SortKey = "model" | "units" | "avgDays" | "avgGross" | "sellThrough";

function TurnPerformance() {
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({
    key: "units",
    dir: "desc",
  });
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const filtered = TURN_ROWS.filter((r) =>
      r.model.toLowerCase().includes(query.trim().toLowerCase()),
    );
    const sorted = [...filtered].sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      if (typeof av === "string" && typeof bv === "string") {
        return sort.dir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sort.dir === "asc" ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });
    return sorted;
  }, [sort, query]);

  const toggle = (key: SortKey) =>
    setSort((s) =>
      s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" },
    );

  const Th = ({
    label,
    k,
    align = "left",
  }: {
    label: string;
    k?: SortKey;
    align?: "left" | "right";
  }) => {
    const active = k && sort.key === k;
    const Arrow = !k
      ? ArrowUpDown
      : active
        ? sort.dir === "asc"
          ? ArrowUp
          : ArrowDown
        : ArrowUpDown;
    return (
      <button
        type="button"
        onClick={() => k && toggle(k)}
        className="inline-flex items-center gap-1 text-[10px] uppercase"
        style={{
          color: active ? "var(--foreground)" : "var(--muted-foreground)",
          letterSpacing: "0.08em",
          fontWeight: active ? 600 : 500,
          justifyContent: align === "right" ? "flex-end" : "flex-start",
          width: "100%",
        }}
      >
        <span style={{ order: align === "right" ? 2 : 0 }}>{label}</span>
        {k && <Arrow className="h-3 w-3" style={{ opacity: active ? 1 : 0.5 }} />}
      </button>
    );
  };

  return (
    <section>
      <div className="mb-3 flex items-end justify-between">
        <div>
          <h2
            className="text-[18px] font-semibold tracking-tight"
            style={{ color: "var(--foreground)" }}
          >
            Inventory Turn Performance
          </h2>
          <p className="mt-1 text-[12px]" style={{ color: "var(--muted-foreground)" }}>
            Every model sold in the last 12 months — sortable, color-coded by turn velocity.
          </p>
        </div>
        <div
          className="flex items-center gap-2 px-3"
          style={{
            height: 34,
            width: 260,
            borderRadius: 6,
            border: "1px solid var(--border)",
            backgroundColor: "var(--card)",
          }}
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by model"
            className="flex-1 bg-transparent text-sm outline-none"
            style={{ color: "var(--foreground)" }}
          />
        </div>
      </div>

      <div
        className="overflow-hidden"
        style={{
          borderRadius: 10,
          border: "1px solid var(--border)",
          backgroundColor: "var(--card)",
        }}
      >
        <div
          className="grid items-center px-5 py-2.5"
          style={{
            gridTemplateColumns: "2fr 1fr 1.1fr 1.1fr 1.1fr 1fr",
            backgroundColor: "var(--muted)",
            borderBottom: "1px solid var(--border)",
            gap: 12,
          }}
        >
          <Th label="Model" k="model" />
          <Th label="Units sold" k="units" align="right" />
          <Th label="Avg days to turn" k="avgDays" align="right" />
          <Th label="Avg gross" k="avgGross" align="right" />
          <Th label="Sell-through" k="sellThrough" align="right" />
          <Th label="12-wk trend" />
        </div>

        {rows.map((r) => {
          const dc = daysColor(r.avgDays);
          const trendUp = r.trend[r.trend.length - 1] >= r.trend[0];
          return (
            <div
              key={r.model}
              className="grid items-center px-5"
              style={{
                gridTemplateColumns: "2fr 1fr 1.1fr 1.1fr 1.1fr 1fr",
                gap: 12,
                minHeight: 56,
                borderBottom: "1px solid var(--muted)",
                transition: "background-color 150ms ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--muted)")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
            >
              <div className="text-[14px] font-semibold" style={{ color: "var(--foreground)" }}>
                {r.model}
              </div>
              <div
                className="text-right text-[13.5px] tabular-nums"
                style={{ color: "var(--foreground)" }}
              >
                {r.units}
              </div>
              <div className="flex justify-end">
                <span
                  className="inline-flex items-center px-2 py-0.5 text-[12px] font-semibold tabular-nums"
                  style={{ borderRadius: 999, backgroundColor: dc.bg, color: dc.text }}
                >
                  {r.avgDays}d
                </span>
              </div>
              <div
                className="text-right text-[13.5px] font-semibold tabular-nums"
                style={{ color: "var(--foreground)" }}
              >
                {fmtMoney(r.avgGross)}
              </div>
              <div
                className="text-right text-[13px] tabular-nums"
                style={{ color: "var(--muted-foreground)" }}
              >
                {Math.round(r.sellThrough * 100)}%
              </div>
              <div className="flex items-center justify-start gap-1.5">
                <Sparkline data={r.trend} tone="auto" />
                {trendUp ? (
                  <TrendingUp className="h-3 w-3" style={{ color: "var(--success)" }} />
                ) : (
                  <TrendingDown className="h-3 w-3" style={{ color: "var(--destructive)" }} />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
