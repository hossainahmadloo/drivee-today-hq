import { useEffect, useState } from "react";

function diff(target: number) {
  const ms = Math.max(0, target - Date.now());
  const days = Math.floor(ms / 86400000);
  const hours = Math.floor((ms % 86400000) / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return { days, hours, minutes, seconds };
}

export function Countdown({ date, size = "md" }: { date: string; size?: "sm" | "md" | "lg" }) {
  const target = new Date(date).getTime();
  const [t, setT] = useState(() => diff(target));

  useEffect(() => {
    const id = setInterval(() => setT(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  const cells: { label: string; value: number }[] = [
    { label: "Days", value: t.days },
    { label: "Hours", value: t.hours },
    { label: "Min", value: t.minutes },
    { label: "Sec", value: t.seconds },
  ];

  const sizeMap = {
    sm: { num: "text-base", lab: "text-[9px]", pad: "px-2 py-1", gap: "gap-1.5" },
    md: { num: "text-xl", lab: "text-[10px]", pad: "px-3 py-1.5", gap: "gap-2" },
    lg: {
      num: "text-3xl md:text-5xl",
      lab: "text-[11px]",
      pad: "px-4 py-3 md:px-5 md:py-3.5",
      gap: "gap-3",
    },
  }[size];

  return (
    <div className={`flex items-center ${sizeMap.gap}`}>
      {cells.map((c, i) => (
        <div key={c.label} className="flex items-center gap-2">
          <div
            className={`relative flex flex-col items-center overflow-hidden rounded-xl border border-border bg-card/80 backdrop-blur ${sizeMap.pad} shadow-soft`}
          >
            <span
              key={c.value}
              className={`v2-num-flip font-mono font-semibold tabular-nums text-foreground ${sizeMap.num}`}
            >
              {String(c.value).padStart(2, "0")}
            </span>
            <span className={`uppercase tracking-wider text-muted-foreground ${sizeMap.lab}`}>
              {c.label}
            </span>
            {size === "lg" && (
              <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ai/40 to-transparent" />
            )}
          </div>
          {i < cells.length - 1 && size === "lg" && (
            <span className="text-xl font-light text-muted-foreground/50">:</span>
          )}
        </div>
      ))}
    </div>
  );
}
