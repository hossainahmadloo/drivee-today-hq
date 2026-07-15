import {
  Car,
  Mic,
  Banknote,
  Truck,
  Repeat,
  Star,
  Wrench,
  UserRound,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { v2LaunchConfig } from "@/lib/v2-launch-config";

const iconMap: Record<string, LucideIcon> = {
  Car,
  Mic,
  Banknote,
  Truck,
  Repeat,
  Star,
  Wrench,
  UserRound,
};

/**
 * Hero AI core — orbiting agents, pulsing nodes, intelligence waves,
 * data labels, neural lines. Built to feel premium and alive.
 */
export function AiOrb() {
  const agents = v2LaunchConfig.agents;
  const labels = v2LaunchConfig.dataLabels;
  const radius = 38; // ring of agent chips, % of container

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[640px]">
      {/* Outer halo */}
      <div
        className="pointer-events-none absolute inset-[-8%] rounded-full opacity-80 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--ai) 30%, transparent), transparent 65%)",
        }}
      />

      {/* Intelligence waves radiating from core */}
      <div className="absolute inset-[28%]">
        <span className="v2-wave" />
        <span className="v2-wave v2-wave-2" />
        <span className="v2-wave v2-wave-3" />
      </div>

      {/* Decorative rings */}
      <div className="pointer-events-none absolute inset-[14%] rounded-full border border-ai/15 v2-ring-spin" />
      <div className="pointer-events-none absolute inset-[6%] rounded-full border border-dashed border-ai/10 v2-ring-spin-rev" />
      <div className="pointer-events-none absolute inset-[22%] rounded-full border border-ai/10 v2-ring-spin" />

      {/* SVG neural connectors center -> each agent */}
      <svg
        viewBox="0 0 100 100"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden
      >
        <defs>
          <linearGradient id="v2-line" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--ai)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--ai)" stopOpacity="0.05" />
          </linearGradient>
        </defs>
        {agents.map((a, i) => {
          const rad = (a.angle * Math.PI) / 180;
          const x = 50 + Math.cos(rad) * radius;
          const y = 50 + Math.sin(rad) * radius;
          return (
            <g key={a.name}>
              <line x1="50" y1="50" x2={x} y2={y} stroke="url(#v2-line)" strokeWidth="0.45" />
              <line
                x1="50"
                y1="50"
                x2={x}
                y2={y}
                stroke="var(--ai)"
                strokeOpacity="0.55"
                strokeWidth="0.4"
                strokeLinecap="round"
                className="v2-flow"
                style={{ animationDelay: `${i * 0.25}s` }}
              />
              <circle cx={x} cy={y} r="0.7" fill="var(--ai)" opacity="0.7" />
            </g>
          );
        })}
      </svg>

      {/* Center AI core */}
      <div className="absolute left-1/2 top-1/2 h-[30%] w-[30%] -translate-x-1/2 -translate-y-1/2">
        <div className="v2-core absolute inset-0 rounded-full" />
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <Sparkles className="h-4 w-4 text-white/90 drop-shadow" />
          <div className="mt-1 rounded-full bg-background/40 px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider text-white/95 backdrop-blur">
            Drivee AI
          </div>
          <div className="mt-0.5 text-[9px] font-medium text-white/70">Core</div>
        </div>
      </div>

      {/* Orbiting agent chips (rotates as a whole; chips counter-rotate to stay upright) */}
      <div className="absolute inset-0 v2-orbit">
        {agents.map((a, i) => {
          const Icon = iconMap[a.icon] ?? Car;
          const rad = (a.angle * Math.PI) / 180;
          const x = 50 + Math.cos(rad) * radius;
          const y = 50 + Math.sin(rad) * radius;
          return (
            <div
              key={a.name}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <div className="v2-orbit-counter">
                <div className="group flex flex-col items-center gap-1.5">
                  <div className="v2-node-pulse relative flex h-11 w-11 items-center justify-center rounded-full border border-ai/30 bg-card shadow-card transition group-hover:scale-110">
                    <span className="absolute inset-0 rounded-full bg-ai/15 blur-md opacity-70" />
                    <Icon className="relative h-4 w-4 text-ai" />
                  </div>
                  <div className="rounded-md border border-border/60 bg-background/85 px-1.5 py-0.5 text-[10.5px] font-semibold text-foreground backdrop-blur">
                    {a.name}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating data labels (counter-rotation skipped — they live in their own static layer) */}
      {labels.map((l, i) => {
        const rad = (l.angle * Math.PI) / 180;
        const x = 50 + Math.cos(rad) * l.radius;
        const y = 50 + Math.sin(rad) * l.radius;
        return (
          <div
            key={l.text}
            className="v2-data-label absolute -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              animationDelay: `${0.3 + i * 0.5}s, ${i * 0.4}s`,
            }}
          >
            <div className="flex items-center gap-1.5 rounded-full border border-ai/30 bg-background/90 px-2.5 py-1 text-[10.5px] font-semibold text-foreground shadow-soft backdrop-blur">
              <span className="ai-dot" />
              {l.text}
            </div>
          </div>
        );
      })}
    </div>
  );
}
