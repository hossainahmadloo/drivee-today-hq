import {
  Car,
  Banknote,
  Truck,
  Repeat,
  Wrench,
  Star,
  Mic,
  UserRound,
  type LucideIcon,
} from "lucide-react";

type Node = { name: string; icon: LucideIcon; angle: number };

const nodes: Node[] = [
  { name: "Sales Agent", icon: Car, angle: 270 },
  { name: "Finance Agent", icon: Banknote, angle: 315 },
  { name: "Shipping Agent", icon: Truck, angle: 0 },
  { name: "Trade-In Agent", icon: Repeat, angle: 45 },
  { name: "Service Agent", icon: Wrench, angle: 90 },
  { name: "Review Agent", icon: Star, angle: 135 },
  { name: "Voice Agent", icon: Mic, angle: 180 },
  { name: "Human Handoff", icon: UserRound, angle: 225 },
];

/** Bigger architecture diagram — Drivee AI Core in center, agents around it. */
export function AgentNetwork() {
  const radius = 38; // %

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[640px]">
      <div
        className="pointer-events-none absolute inset-0 rounded-full opacity-50 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--ai) 22%, transparent), transparent 60%)",
        }}
      />

      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <radialGradient id="v2-net-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--ai)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--ai)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="48" fill="url(#v2-net-glow)" />
        {nodes.map((n, i) => {
          const rad = (n.angle * Math.PI) / 180;
          const x = 50 + Math.cos(rad) * radius;
          const y = 50 + Math.sin(rad) * radius;
          return (
            <g key={n.name}>
              <line
                x1="50"
                y1="50"
                x2={x}
                y2={y}
                stroke="var(--ai)"
                strokeOpacity="0.18"
                strokeWidth="0.45"
              />
              <line
                x1="50"
                y1="50"
                x2={x}
                y2={y}
                stroke="var(--ai)"
                strokeOpacity="0.7"
                strokeWidth="0.5"
                strokeLinecap="round"
                className="v2-flow"
                style={{ animationDelay: `${i * 0.35}s` }}
              />
            </g>
          );
        })}
      </svg>

      {/* Rings */}
      <div className="pointer-events-none absolute inset-[10%] rounded-full border border-ai/15 v2-ring-spin" />
      <div className="pointer-events-none absolute inset-[22%] rounded-full border border-dashed border-ai/15 v2-ring-spin-rev" />

      {/* Core node */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="relative">
          <div className="absolute inset-0 -m-3 rounded-full bg-ai/20 blur-xl" />
          <div className="relative flex flex-col items-center justify-center rounded-2xl border border-ai/30 bg-card/90 px-4 py-3 shadow-elevated backdrop-blur">
            <div className="flex items-center gap-1.5">
              <span className="ai-dot" />
              <span className="text-[10px] font-semibold uppercase tracking-wider text-ai">
                Core
              </span>
            </div>
            <div className="mt-0.5 text-[13px] font-semibold tracking-tight text-foreground">
              Drivee AI Core
            </div>
          </div>
        </div>
      </div>

      {/* Agent nodes */}
      {nodes.map((n, i) => {
        const rad = (n.angle * Math.PI) / 180;
        const x = 50 + Math.cos(rad) * radius;
        const y = 50 + Math.sin(rad) * radius;
        const Icon = n.icon;
        const floatClass = ["v2-float", "v2-float-2", "v2-float-3"][i % 3];
        return (
          <div
            key={n.name}
            className={`absolute -translate-x-1/2 -translate-y-1/2 ${floatClass}`}
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            <div className="group flex flex-col items-center gap-1.5">
              <div className="relative flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card shadow-card transition group-hover:scale-110">
                <span className="absolute inset-0 rounded-full bg-ai/10 blur-md opacity-60" />
                <Icon className="relative h-4 w-4 text-ai" />
              </div>
              <div className="rounded-md bg-background/85 px-1.5 py-0.5 text-[10.5px] font-medium text-foreground backdrop-blur">
                {n.name}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
