import { motion } from "framer-motion";

type Variant = "default" | "ai" | "ai-solid" | "bot-solid";
type Mood = "idle" | "thinking" | "happy";

type Props = {
  size?: number;
  variant?: Variant;
  mood?: Mood;
  interactive?: boolean;
  flyIn?: boolean;
  flyInFrom?: number;
  className?: string;
  title?: string;
  graduationCap?: boolean;
};

/**
 * Owlie — a tiny pixel-art wise owl companion.
 * Reads as an owl first, character second. Big round eyes carry the AI accent color.
 * Designed to visually rhyme with DriveeBot (same 16x16 grid, same token system).
 */
export function OwlieBot({
  size = 28,
  variant = "default",
  mood = "idle",
  interactive = false,
  flyIn = false,
  flyInFrom = 320,
  className,
  title = "Owlie",
  graduationCap = false,
}: Props) {
  const isSolidBot = variant === "bot-solid";
  const isSolidAi = variant === "ai-solid";
  const accent = isSolidBot ? "var(--bot)" : "var(--ai)";
  const accentFg = isSolidBot ? "var(--bot-foreground)" : "var(--ai-foreground)";
  const body = isSolidBot ? "var(--bot)" : isSolidAi ? "var(--ai)" : "var(--foreground)";
  const highlight = `color-mix(in oklab, ${body} 72%, white)`;
  const shadow = `color-mix(in oklab, ${body} 60%, black)`;
  const belly =
    isSolidBot || isSolidAi
      ? `color-mix(in oklab, ${body} 55%, white)`
      : `color-mix(in oklab, ${body} 35%, white)`;
  const bellyShade = `color-mix(in oklab, ${belly} 80%, black)`;
  const eyeWhite = isSolidBot || isSolidAi ? accentFg : "white";
  const pupil = isSolidBot || isSolidAi ? accent : "var(--ai)";
  const beak = `color-mix(in oklab, ${accent} 70%, #ffb020)`;
  const beakShade = `color-mix(in oklab, ${beak} 70%, black)`;

  // Happy bob / thinking sway / idle still (with a gentle head tilt)
  const wrapperAnim =
    mood === "happy"
      ? { y: [0, -1.6, 0, -1.2, 0], rotate: [0, -3, 3, -2, 0] }
      : mood === "thinking"
        ? { y: [0, -0.8, 0], rotate: [0, -2, 2, 0] }
        : { rotate: [0, -2, 2, 0] };
  const wrapperTransition =
    mood === "happy"
      ? { duration: 1.4, repeat: Infinity, ease: "easeInOut" as const }
      : mood === "thinking"
        ? { duration: 4.0, repeat: Infinity, ease: "easeInOut" as const }
        : { duration: 4.6, repeat: Infinity, ease: "easeInOut" as const };

  return (
    <motion.span
      className={className}
      style={{ display: "inline-flex", lineHeight: 0 }}
      initial={flyIn ? { x: flyInFrom, y: -18, opacity: 0 } : false}
      animate={flyIn ? { x: 0, opacity: 1, ...wrapperAnim } : wrapperAnim}
      transition={
        flyIn
          ? {
              x: { duration: 2.4, ease: [0.2, 0.7, 0.2, 1] as const },
              y: { duration: 2.4, ease: [0.2, 0.7, 0.2, 1] as const },
              rotate: { duration: 2.4, ease: "easeOut" as const },
              opacity: { duration: 0.5 },
              default: wrapperTransition,
            }
          : wrapperTransition
      }
      whileHover={interactive ? { y: -2, rotate: -4, transition: { duration: 0.22 } } : undefined}
      aria-label={title}
      role="img"
    >
      <svg
        viewBox="0 0 16 16"
        width={size}
        height={size}
        shapeRendering="crispEdges"
        aria-hidden="true"
        style={{ overflow: "visible" }}
      >
        <title>{title}</title>

        {/* ground shadow */}
        <ellipse cx="8" cy="14.2" rx="4" ry="0.45" fill="black" opacity="0.14" />

        {/* ear tufts */}
        <rect x="3" y="2" width="2" height="1" fill={body} />
        <rect x="3" y="3" width="2" height="1" fill={shadow} />
        <rect x="11" y="2" width="2" height="1" fill={body} />
        <rect x="11" y="3" width="2" height="1" fill={shadow} />

        {/* head top highlight */}
        <rect x="4" y="3" width="8" height="1" fill={highlight} />
        {/* head main */}
        <rect x="3" y="4" width="10" height="3" fill={body} />
        {/* head underside shade */}
        <rect x="3" y="6" width="10" height="1" fill={shadow} opacity="0.5" />

        {/* body (belly) top highlight */}
        <rect x="3" y="7" width="10" height="1" fill={highlight} />
        {/* body outline */}
        <rect x="3" y="8" width="10" height="4" fill={body} />
        {/* belly patch — rounded feathered look via stepped rects */}
        <rect x="5" y="7" width="6" height="1" fill={belly} />
        <rect x="4" y="8" width="8" height="3" fill={belly} />
        <rect x="5" y="11" width="6" height="1" fill={belly} />
        {/* belly feather ticks */}
        <rect x="6" y="9" width="1" height="1" fill={bellyShade} opacity="0.6" />
        <rect x="9" y="9" width="1" height="1" fill={bellyShade} opacity="0.6" />
        <rect x="7.5" y="10" width="1" height="1" fill={bellyShade} opacity="0.6" />

        {/* wings tucked on the sides */}
        <rect x="2" y="8" width="1" height="3" fill={shadow} />
        <rect x="13" y="8" width="1" height="3" fill={shadow} />
        <rect x="2" y="8" width="1" height="1" fill={body} />
        <rect x="13" y="8" width="1" height="1" fill={body} />

        {/* feet */}
        <rect x="5" y="12" width="2" height="1" fill={beak} />
        <rect x="9" y="12" width="2" height="1" fill={beak} />
        <rect x="5" y="12" width="2" height="0.4" fill={beakShade} opacity="0.7" />
        <rect x="9" y="12" width="2" height="0.4" fill={beakShade} opacity="0.7" />

        {/* eye discs — big, friendly, slightly overlapping the cheeks */}
        <g>
          <rect x="3.5" y="4.5" width="4" height="3" fill={eyeWhite} />
          <rect x="3.5" y="4.5" width="4" height="0.6" fill="white" opacity="0.35" />
          {/* pupil with happy blink-hint highlight */}
          <motion.g
            animate={mood === "happy" ? { y: [0, -0.2, 0] } : { y: 0 }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          >
            <rect x="4.7" y="5.3" width="1.4" height="1.4" fill={pupil} />
            <rect x="4.7" y="5.3" width="0.6" height="0.6" fill="white" opacity="0.9" />
          </motion.g>
        </g>
        <g>
          <rect x="8.5" y="4.5" width="4" height="3" fill={eyeWhite} />
          <rect x="8.5" y="4.5" width="4" height="0.6" fill="white" opacity="0.35" />
          <motion.g
            animate={mood === "happy" ? { y: [0, -0.2, 0] } : { y: 0 }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut", delay: 0.1 }}
          >
            <rect x="9.9" y="5.3" width="1.4" height="1.4" fill={pupil} />
            <rect x="9.9" y="5.3" width="0.6" height="0.6" fill="white" opacity="0.9" />
          </motion.g>
        </g>

        {/* beak — tiny triangle-ish via stacked rects */}
        <rect x="7.5" y="6.8" width="1" height="0.8" fill={beak} />
        <rect x="7.7" y="7.4" width="0.6" height="0.5" fill={beakShade} />

        {/* cheek blush — the "happy and fun" cue */}
        {mood === "happy" && (
          <g opacity="0.55">
            <rect x="3.5" y="7.2" width="1.2" height="0.6" fill={beak} />
            <rect x="11.3" y="7.2" width="1.2" height="0.6" fill={beak} />
          </g>
        )}

        {/* Graduation cap — tiny mortarboard with a swinging tassel (mirrors Drivee) */}
        {graduationCap && (
          <motion.g
            style={{ transformOrigin: "8px 2px", transformBox: "fill-box" }}
            initial={{ rotate: 0, y: 0 }}
            animate={{ y: [0, -0.3, 0], rotate: [-2, 2, -2] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
          >
            <rect x="2" y="0.5" width="12" height="1" fill="var(--foreground)" />
            <rect x="2" y="0.5" width="12" height="0.4" fill="white" opacity="0.18" />
            <rect x="6" y="1.5" width="4" height="0.7" fill="var(--foreground)" />
            <rect x="7.6" y="0.1" width="0.8" height="0.5" fill={accent} />
            <motion.g
              style={{ transformOrigin: "12px 1px", transformBox: "fill-box" }}
              animate={{ rotate: [-12, 12, -12] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            >
              <rect x="11.7" y="1" width="0.4" height="1.8" fill={accent} />
              <rect x="11.4" y="2.6" width="1" height="0.8" fill={accent} />
              <rect x="11.4" y="2.6" width="1" height="0.3" fill="white" opacity="0.4" />
            </motion.g>
          </motion.g>
        )}
      </svg>
    </motion.span>
  );
}
