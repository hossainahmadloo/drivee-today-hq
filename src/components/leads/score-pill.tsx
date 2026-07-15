import { useEffect, useRef, useState } from "react";

type Props = { score: number; size?: "sm" | "md" | "lg" };

function tone(score: number) {
  if (score >= 85)
    return {
      ring: "ring-success/45",
      text: "text-success",
      bar: "bg-success",
      glow: "bg-success/12",
      stroke: "var(--success)",
      label: "Hot",
    };
  if (score >= 70)
    return {
      ring: "ring-ai/45",
      text: "text-ai",
      bar: "bg-ai",
      glow: "bg-ai/12",
      stroke: "var(--ai)",
      label: "Warm",
    };
  if (score >= 50)
    return {
      ring: "ring-warning/45",
      text: "text-warning",
      bar: "bg-warning",
      glow: "bg-warning/15",
      stroke: "var(--warning)",
      label: "Watch",
    };
  return {
    ring: "ring-border",
    text: "text-muted-foreground",
    bar: "bg-muted-foreground/60",
    glow: "bg-muted",
    stroke: "var(--muted-foreground)",
    label: "Cold",
  };
}

export function ScorePill({ score, size = "md" }: Props) {
  const t = tone(score);
  const dim = size === "lg" ? 56 : size === "md" ? 44 : 36;
  const stroke = size === "lg" ? 4 : 3;
  const r = (dim - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(100, Math.max(0, score)) / 100;
  const fontSize = size === "lg" ? 18 : size === "md" ? 14 : 12;

  const prev = useRef(score);
  const [tick, setTick] = useState(false);
  useEffect(() => {
    if (prev.current !== score) {
      setTick(true);
      prev.current = score;
      const id = setTimeout(() => setTick(false), 540);
      return () => clearTimeout(id);
    }
  }, [score]);

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center rounded-full ${t.glow} ${tick ? "score-tick" : ""}`}
      style={{ width: dim, height: dim }}
      title={`Drivee score ${score} · ${t.label}`}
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
      <span className={`num relative font-semibold ${t.text}`} style={{ fontSize }}>
        {score}
      </span>
    </div>
  );
}

export function ScoreBar({ score }: { score: number }) {
  const t = tone(score);
  return (
    <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
      <div
        className={`h-full rounded-full ${t.bar}`}
        style={{ width: `${Math.min(100, Math.max(2, score))}%` }}
      />
    </div>
  );
}

export function scoreTier(score: number) {
  return tone(score).label;
}
