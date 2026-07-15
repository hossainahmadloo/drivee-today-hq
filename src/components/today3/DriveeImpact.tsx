import { motion } from "framer-motion";
import { useNavigate } from "@tanstack/react-router";
import {
  Activity,
  Timer,
  CalendarCheck,
  UserCheck,
  ShieldCheck,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CountUp } from "@/components/insights/count-up";

type Tone = "positive" | "warning" | "ai";

type ImpactCard = {
  key: string;
  label: string;
  big: string;
  bigSuffix?: string;
  numericValue?: number;
  numericDecimals?: number;
  numericPrefix?: string;
  numericSuffix?: string;
  status: string;
  context: string;
  icon: LucideIcon;
  tone: Tone;
  to: string;
  anchor?: boolean;
};

const TONE: Record<Tone, { dot: string; status: string; iconBg: string; iconFg: string }> = {
  positive: {
    dot: "bg-emerald-500",
    status: "text-emerald-700 dark:text-emerald-300",
    iconBg: "bg-emerald-50 dark:bg-emerald-950/40",
    iconFg: "text-emerald-600 dark:text-emerald-300",
  },
  warning: {
    dot: "bg-amber-500",
    status: "text-amber-700 dark:text-amber-300",
    iconBg: "bg-amber-50 dark:bg-amber-950/40",
    iconFg: "text-amber-600 dark:text-amber-300",
  },
  ai: {
    dot: "bg-purple-500",
    status: "text-purple-700 dark:text-purple-300",
    iconBg: "bg-purple-50 dark:bg-purple-950/40",
    iconFg: "text-purple-600 dark:text-purple-300",
  },
};

const CARDS: ImpactCard[] = [
  {
    key: "store-health",
    label: "Store Health",
    big: "84",
    bigSuffix: "/ 100",
    numericValue: 84,
    status: "Healthy · +3 pts WoW",
    context: "Response, conversion, show rate, and source quality.",
    icon: Activity,
    tone: "positive",
    to: "/insights",
    anchor: true,
  },
  {
    key: "response",
    label: "Lead Response",
    big: "4 min",
    status: "2 min faster than yesterday",
    context: "Avg first response time.",
    icon: Timer,
    tone: "positive",
    to: "/insights",
    numericValue: 4,
    numericSuffix: " min",
  },
  {
    key: "appts",
    label: "Appointments Set",
    big: "12",
    status: "+18% vs last week",
    context: "Booked with Drivee assistance.",
    icon: CalendarCheck,
    tone: "ai",
    to: "/appointments",
    numericValue: 12,
  },
  {
    key: "show",
    label: "Show Rate",
    big: "71%",
    status: "Above benchmark",
    context: "Confirmed appointments showing up.",
    icon: UserCheck,
    tone: "positive",
    to: "/insights",
    numericValue: 71,
    numericSuffix: "%",
  },
  {
    key: "deals",
    label: "Deals Protected",
    big: "3",
    status: "handoffs saved today",
    context: "Customers kept warm after Sofia handoffs.",
    icon: ShieldCheck,
    tone: "ai",
    to: "/today3#handoffs",
    numericValue: 3,
  },
];

export function DriveeImpact() {
  const navigate = useNavigate();

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.1 }}
      aria-label="Drivee Impact"
    >
      <div className="flex items-end justify-between mb-3">
        <div>
          <h2 className="text-[15px] font-semibold text-foreground tracking-tight">
            Drivee Impact
          </h2>
          <p className="text-[12px] text-muted-foreground mt-0.5">
            Your store moved faster today. Response time improved, appointments are up, and 3
            promises were protected.
          </p>
        </div>
        <button
          onClick={() => navigate({ to: "/insights" })}
          className="text-[11px] font-medium text-purple-700 dark:text-purple-300 hover:underline inline-flex items-center gap-1"
        >
          View all insights <ArrowRight className="h-3 w-3" />
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {CARDS.map((c, i) => {
          const t = TONE[c.tone];
          const Icon = c.icon;
          const isAnchor = !!c.anchor;
          return (
            <motion.button
              key={c.key}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.05 + i * 0.03 }}
              whileHover={{ y: -2 }}
              onClick={() => {
                if (c.to.startsWith("/today3#")) {
                  window.location.hash = c.to.split("#")[1];
                } else {
                  navigate({ to: c.to });
                }
              }}
              className={cn(
                "group relative overflow-hidden text-left rounded-2xl bg-card border border-border/60 dark:border-border/40 p-4 shadow-sm hover:border-foreground/25 hover:shadow-md transition-all",
                isAnchor &&
                  "col-span-2 md:row-span-2 md:col-span-2 bg-gradient-to-br from-emerald-50/60 via-card to-card dark:from-emerald-950/30 dark:via-card dark:to-card",
              )}
            >
              {isAnchor && (
                <div
                  className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-emerald-400/15 blur-3xl"
                  aria-hidden
                />
              )}
              <div className="flex items-start justify-between gap-2">
                <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  {c.label}
                </div>
                <span
                  className={cn(
                    "inline-flex h-7 w-7 items-center justify-center rounded-full",
                    t.iconBg,
                  )}
                >
                  <Icon className={cn("h-3.5 w-3.5", t.iconFg)} />
                </span>
              </div>
              {isAnchor && c.numericValue !== undefined ? (
                <div className="mt-3 flex items-center gap-4">
                  <RadialScore value={c.numericValue} max={100} />
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[36px] font-semibold tracking-tight text-foreground leading-none">
                        <CountUp value={c.numericValue} />
                      </span>
                      {c.bigSuffix && (
                        <span className="text-[13px] text-muted-foreground">{c.bigSuffix}</span>
                      )}
                    </div>
                    <div
                      className={cn(
                        "mt-1.5 inline-flex items-center gap-1.5 text-[11.5px] font-medium",
                        t.status,
                      )}
                    >
                      <span className={cn("inline-block h-1.5 w-1.5 rounded-full", t.dot)} />
                      {c.status}
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span className="text-[26px] font-semibold tracking-tight text-foreground leading-none">
                      {c.numericValue !== undefined ? (
                        <CountUp
                          value={c.numericValue}
                          decimals={c.numericDecimals ?? 0}
                          prefix={c.numericPrefix ?? ""}
                          suffix={c.numericSuffix ?? ""}
                        />
                      ) : (
                        c.big
                      )}
                    </span>
                    {c.bigSuffix && (
                      <span className="text-[12px] text-muted-foreground">{c.bigSuffix}</span>
                    )}
                  </div>
                  <div
                    className={cn(
                      "mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium",
                      t.status,
                    )}
                  >
                    <span className={cn("inline-block h-1.5 w-1.5 rounded-full", t.dot)} />
                    {c.status}
                  </div>
                </>
              )}
              <p className="mt-2 text-[11.5px] text-muted-foreground leading-snug line-clamp-2">
                {c.context}
              </p>
              <div className="mt-2 text-[10.5px] font-medium text-purple-700 dark:text-purple-300 opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1">
                View details <ArrowRight className="h-3 w-3" />
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.section>
  );
}

function RadialScore({ value, max = 100 }: { value: number; max?: number }) {
  const pct = Math.max(0, Math.min(1, value / max));
  const r = 28;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - pct);
  return (
    <svg width={72} height={72} viewBox="0 0 72 72" className="shrink-0">
      <circle
        cx={36}
        cy={36}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth={6}
        className="text-muted/40"
      />
      <motion.circle
        cx={36}
        cy={36}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth={6}
        strokeLinecap="round"
        className="text-emerald-500"
        strokeDasharray={c}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.1, ease: "easeOut" }}
        transform="rotate(-90 36 36)"
      />
    </svg>
  );
}
