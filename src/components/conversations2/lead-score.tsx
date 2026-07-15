import { useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

export interface ScoreDriver {
  label: string;
  points: number;
}

export interface LeadScoreData {
  score: number;
  topDriver: string;
  drivers?: ScoreDriver[];
  /** Score delta in the last hour/24h. Positive = up, negative = down. */
  trend?: number;
}

function tier(score: number, dark = false) {
  if (score >= 80)
    return {
      ring: dark ? "#22C55E" : "#16A34A",
      text: dark ? "text-success" : "text-success",
      label: "High intent",
    };
  if (score >= 60) return { ring: "#D97706", text: "text-warning", label: "Warm" };
  if (score >= 40) return { ring: "#EA580C", text: "text-warning", label: "Cooling" };
  return { ring: "#DC2626", text: "text-destructive", label: "Cold" };
}

function Ring({
  score,
  size,
  fontSize,
  stroke,
  dark,
}: {
  score: number;
  size: number;
  fontSize: number;
  stroke: number;
  dark?: boolean;
}) {
  const t = tier(score, dark);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(100, Math.max(0, score)) / 100;
  return (
    <div
      className="relative flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={dark ? "#334155" : "#E5E7EB"}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={t.ring}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
        />
      </svg>
      <span className={`absolute font-semibold tabular-nums ${t.text}`} style={{ fontSize }}>
        {score}
      </span>
    </div>
  );
}

function Breakdown({ data, compact = false }: { data: LeadScoreData; compact?: boolean }) {
  const t = tier(data.score);
  const drivers = data.drivers ?? [];
  const max = Math.max(...drivers.map((d) => d.points), 1);
  return (
    <div className={compact ? "" : ""}>
      <div className="flex items-center gap-3">
        <Ring
          score={data.score}
          size={compact ? 56 : 72}
          fontSize={compact ? 18 : 22}
          stroke={compact ? 5 : 6}
        />
        <div className="min-w-0">
          <p className={`text-[14px] font-semibold ${t.text}`}>
            {t.label} · {data.score}/100
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">Top driver: {data.topDriver}</p>
        </div>
      </div>
      {drivers.length > 0 && (
        <>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {drivers.map((d) => (
              <span
                key={d.label}
                className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground"
              >
                {d.label}
                <span className="font-semibold text-foreground">+{d.points}</span>
              </span>
            ))}
          </div>
          <div className="my-3 h-px bg-border" />
          <div className="flex flex-col gap-2">
            {drivers.map((d) => (
              <div key={d.label}>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-muted-foreground">{d.label}</span>
                  <span className="font-semibold text-foreground">+{d.points}</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-ai"
                    style={{ width: `${(d.points / max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Popover({
  data,
  children,
  align = "left",
}: {
  data: LeadScoreData;
  children: ReactNode;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      {children}
      {open && (
        <div
          className={`absolute top-full z-50 mt-2 w-[300px] rounded-xl border border-border bg-card p-3 shadow-xl ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          <Breakdown data={data} compact />
        </div>
      )}
    </span>
  );
}

export function LeadScore({
  size,
  data,
  defaultExpanded = true,
  popoverAlign = "left",
  dark = false,
}: {
  size: "lg" | "md" | "sm" | "xs";
  data: LeadScoreData;
  defaultExpanded?: boolean;
  popoverAlign?: "left" | "right";
  dark?: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const t = tier(data.score, dark);

  if (size === "xs") {
    return (
      <span className={`font-semibold ${t.text}`}>
        Score {data.score}
        {data.trend && data.trend !== 0 ? (
          <span className="ml-0.5">{data.trend > 0 ? "↑" : "↓"}</span>
        ) : null}
      </span>
    );
  }

  if (size === "sm") {
    return (
      <Popover data={data} align={popoverAlign}>
        <span title={`${t.label} · ${data.score}/100 · Top driver: ${data.topDriver}`}>
          <Ring score={data.score} size={28} fontSize={11} stroke={3} dark={dark} />
        </span>
      </Popover>
    );
  }

  if (size === "md") {
    return (
      <Popover data={data} align={popoverAlign}>
        <span className="inline-flex items-center gap-2.5">
          <Ring score={data.score} size={40} fontSize={13} stroke={3.5} />
          <span className="flex flex-col leading-tight">
            <span className={`text-[13px] font-semibold ${t.text}`}>
              {t.label} · {data.score}/100
            </span>
            <span className="text-[11px] text-muted-foreground">Top driver: {data.topDriver}</span>
          </span>
        </span>
      </Popover>
    );
  }

  // lg
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <div className="flex items-start gap-3">
        <Ring score={data.score} size={72} fontSize={22} stroke={6} />
        <div className="min-w-0 flex-1">
          <p className={`text-[14px] font-semibold ${t.text}`}>
            {t.label} · {data.score}/100
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">Top driver: {data.topDriver}</p>
        </div>
        <button
          onClick={() => setExpanded((v) => !v)}
          className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label={expanded ? "Collapse" : "Expand"}
        >
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
      {data.drivers &&
        data.drivers.length > 0 &&
        (expanded ? (
          <div className="mt-3 flex flex-col gap-2">
            {data.drivers.map((d) => {
              const max = Math.max(...data.drivers!.map((x) => x.points), 1);
              return (
                <div key={d.label}>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-muted-foreground">{d.label}</span>
                    <span className="font-semibold text-foreground">+{d.points}</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-border">
                    <div
                      className="h-full rounded-full bg-ai"
                      style={{ width: `${(d.points / max) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {data.drivers.map((d) => (
              <span
                key={d.label}
                className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground"
              >
                {d.label}
                <span className="font-semibold text-foreground">+{d.points}</span>
              </span>
            ))}
          </div>
        ))}
    </div>
  );
}

// ---------- Mock data ----------

export const leadScoreById: Record<string, LeadScoreData> = {
  "1": {
    score: 94,
    topDriver: "Pre-qualified",
    trend: 12,
    drivers: [
      { label: "Engagement velocity", points: 28 },
      { label: "Financing approved", points: 24 },
      { label: "Inventory match", points: 22 },
      { label: "Recency of activity", points: 20 },
    ],
  },
  "2": {
    score: 87,
    topDriver: "Test drive booked",
    drivers: [
      { label: "Test drive booked", points: 30 },
      { label: "Inventory match", points: 22 },
      { label: "Engagement velocity", points: 20 },
      { label: "Recency of activity", points: 15 },
    ],
  },
  "3": {
    score: 82,
    topDriver: "Trade-in submitted",
    drivers: [
      { label: "Trade-in submitted", points: 26 },
      { label: "Engagement velocity", points: 22 },
      { label: "Inventory match", points: 18 },
      { label: "Recency of activity", points: 16 },
    ],
  },
  "4": {
    score: 71,
    topDriver: "Specific vehicle interest",
    drivers: [
      { label: "Specific vehicle interest", points: 24 },
      { label: "Engagement velocity", points: 18 },
      { label: "Recency of activity", points: 16 },
      { label: "Source quality", points: 13 },
    ],
  },
  "5": {
    score: 68,
    topDriver: "Multiple inquiries",
    drivers: [
      { label: "Multiple inquiries", points: 22 },
      { label: "Engagement velocity", points: 18 },
      { label: "Recency of activity", points: 16 },
      { label: "Source quality", points: 12 },
    ],
  },
  "6": {
    score: 64,
    topDriver: "Returning visitor",
    drivers: [
      { label: "Returning visitor", points: 20 },
      { label: "Engagement velocity", points: 16 },
      { label: "Inventory match", points: 16 },
      { label: "Recency of activity", points: 12 },
    ],
  },
  "7": {
    score: 58,
    topDriver: "Browsing inventory",
    drivers: [
      { label: "Browsing inventory", points: 20 },
      { label: "Recency of activity", points: 14 },
      { label: "Source quality", points: 12 },
      { label: "Engagement velocity", points: 12 },
    ],
  },
  "8": {
    score: 52,
    topDriver: "Email engagement",
    drivers: [
      { label: "Email engagement", points: 18 },
      { label: "Recency of activity", points: 14 },
      { label: "Source quality", points: 12 },
      { label: "Inventory match", points: 8 },
    ],
  },
  "9": {
    score: 44,
    topDriver: "Initial inquiry",
    drivers: [
      { label: "Initial inquiry", points: 16 },
      { label: "Source quality", points: 12 },
      { label: "Recency of activity", points: 10 },
      { label: "Inventory match", points: 6 },
    ],
  },
  "10": {
    score: 38,
    topDriver: "Stale lead",
    drivers: [
      { label: "Stale lead", points: 14 },
      { label: "Source quality", points: 10 },
      { label: "Initial inquiry", points: 8 },
      { label: "Inventory match", points: 6 },
    ],
  },
};

export function getLeadScore(id: string): LeadScoreData {
  return leadScoreById[id] ?? leadScoreById["1"];
}
