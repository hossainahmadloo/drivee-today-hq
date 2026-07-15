import { useEffect, useRef, useState } from "react";

function tone(p: number) {
  if (p >= 80)
    return {
      stroke: "var(--success)",
      text: "text-success",
      glow: "bg-success/12",
      label: "Likely show",
    };
  if (p >= 60) return { stroke: "var(--ai)", text: "text-ai", glow: "bg-ai/12", label: "Probable" };
  if (p >= 45)
    return {
      stroke: "var(--warning)",
      text: "text-warning",
      glow: "bg-warning/15",
      label: "Watch",
    };
  return {
    stroke: "var(--destructive)",
    text: "text-destructive",
    glow: "bg-destructive/12",
    label: "At risk",
  };
}

export function ShowProbability({
  value,
  size = "md",
}: {
  value: number;
  size?: "sm" | "md" | "lg";
}) {
  const t = tone(value);
  const dim = size === "lg" ? 64 : size === "md" ? 44 : 36;
  const stroke = size === "lg" ? 4 : 3;
  const r = (dim - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(100, Math.max(0, value)) / 100;
  const fontSize = size === "lg" ? 18 : size === "md" ? 13 : 11;

  const prev = useRef(value);
  const [tick, setTick] = useState(false);
  useEffect(() => {
    if (prev.current !== value) {
      setTick(true);
      prev.current = value;
      const id = setTimeout(() => setTick(false), 540);
      return () => clearTimeout(id);
    }
  }, [value]);

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center rounded-full ${t.glow} ${
        tick ? "score-tick" : ""
      }`}
      style={{ width: dim, height: dim }}
      title={`${value}% show probability · ${t.label}`}
    >
      <svg width={dim} height={dim} className="absolute inset-0 -rotate-90">
        <circle
          cx={dim / 2}
          cy={dim / 2}
          r={r}
          fill="none"
          stroke="var(--border)"
          strokeWidth={stroke}
          opacity={0.6}
        />
        <circle
          cx={dim / 2}
          cy={dim / 2}
          r={r}
          fill="none"
          stroke={t.stroke}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: "stroke-dashoffset 0.6s cubic-bezier(0.16, 1, 0.3, 1)" }}
        />
      </svg>
      <div className="relative flex flex-col items-center leading-none">
        <span className={`num font-semibold ${t.text}`} style={{ fontSize }}>
          {value}
        </span>
        {size === "lg" && (
          <span className="num mt-0.5 text-[9px] font-medium uppercase tracking-wider text-muted-foreground">
            show
          </span>
        )}
      </div>
    </div>
  );
}

export function showTone(value: number) {
  return tone(value);
}
