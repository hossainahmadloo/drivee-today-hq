import { motion, useAnimationControls } from "framer-motion";
import { useEffect, useState } from "react";

type Variant = "default" | "ai" | "ai-solid" | "bot-solid";
type Mood = "idle" | "thinking" | "happy";

type Props = {
  size?: number;
  variant?: Variant;
  /** Brief arrival pop on first mount (~400ms), then settle. */
  introOnMount?: boolean;
  /** Continuous mood. Kept minimal: only "happy" briefly pulses; otherwise nearly still. */
  mood?: Mood;
  /** Animate on hover */
  interactive?: boolean;
  /** Quick arrival animation on mount: scale/fade in, brief headlight scan, then still. */
  driveIn?: boolean;
  /** @deprecated kept for API compatibility — no longer used. */
  driveInFrom?: number;
  className?: string;
  title?: string;
  /** Show a tiny graduation cap on top — "educator" / coaching vibe. */
  graduationCap?: boolean;
};

/**
 * Drivee — a tiny pixel-art coupé AI companion.
 * Designed as a "parked and alert" AI signal: quick arrival, subtle alive state, micro-reactions on hover.
 * No long looping travel animations — motion communicates intelligence, not movement.
 */
export function DriveeBot({
  size = 28,
  variant = "default",
  introOnMount = false,
  mood = "idle",
  interactive = false,
  driveIn = false,
  driveInFrom = 0,
  className,
  title = "Drivee",
  graduationCap = false,
}: Props) {
  // Brief "scan" sweep across the headlights right after arrival, then off.
  const [scanning, setScanning] = useState(driveIn || introOnMount);
  const handControls = useAnimationControls();
  const wheelControls = useAnimationControls();

  useEffect(() => {
    if (!driveIn && !introOnMount) return;
    // Scan completes ~700ms after mount, then mascot settles into stillness.
    const t = setTimeout(() => setScanning(false), 750);
    return () => clearTimeout(t);
  }, [driveIn, introOnMount]);

  // On arrival: spin wheels during the drive-in, then trigger a ~2s friendly wave.
  useEffect(() => {
    if (!driveIn && !introOnMount) return;
    // Wheels spin while the car is moving in (~520ms), matching the x translation.
    wheelControls.start({
      rotate: [0, -360],
      transition: { duration: 0.52, ease: "linear" },
    });
    // After the car settles, wave the hand for ~2 seconds (4 cycles ~500ms each).
    const waveTimer = setTimeout(() => {
      handControls.start({
        rotate: [0, -22, 14, -18, 12, -14, 8, 0],
        transition: { duration: 2, ease: "easeInOut" },
      });
    }, 540);
    return () => clearTimeout(waveTimer);
  }, [driveIn, introOnMount, wheelControls, handControls]);

  // Color tokens via CSS vars so dark mode + theme tokens just work
  const isSolidBot = variant === "bot-solid";
  const isSolidAi = variant === "ai-solid";
  const accent = isSolidBot ? "var(--bot)" : "var(--ai)";
  const accentFg = isSolidBot ? "var(--bot-foreground)" : "var(--ai-foreground)";
  const body = isSolidBot ? "var(--bot)" : isSolidAi ? "var(--ai)" : "var(--foreground)";
  const highlight =
    isSolidBot || isSolidAi
      ? `color-mix(in oklab, ${body} 70%, white)`
      : `color-mix(in oklab, ${body} 75%, white)`;
  const shadow =
    isSolidBot || isSolidAi
      ? `color-mix(in oklab, ${body} 70%, black)`
      : `color-mix(in oklab, ${body} 60%, black)`;
  const wheel =
    isSolidBot || isSolidAi
      ? `color-mix(in oklab, ${accent} 35%, black)`
      : `color-mix(in oklab, var(--foreground) 80%, black)`;
  const wheelRim =
    isSolidBot || isSolidAi
      ? `color-mix(in oklab, ${accent} 60%, white)`
      : `color-mix(in oklab, var(--foreground) 50%, white)`;
  const eye = isSolidBot || isSolidAi ? accentFg : "var(--ai)";
  const eyeGlow =
    isSolidBot || isSolidAi
      ? `color-mix(in oklab, ${accentFg} 60%, transparent)`
      : `color-mix(in oklab, var(--ai) 50%, white)`;
  const window_ =
    isSolidBot || isSolidAi
      ? `color-mix(in oklab, ${accentFg} 45%, transparent)`
      : `color-mix(in oklab, var(--foreground) 30%, transparent)`;

  // Idle: nearly still. "happy" gives a brief one-shot bob; "thinking" gives a very subtle alive breath.
  // No infinite looping rotateY/wandering — mascot reads as parked & alert.
  const wrapperAnim =
    mood === "happy" ? { y: [0, -1.5, 0] } : mood === "thinking" ? { y: [0, -0.4, 0] } : { y: 0 };
  const wrapperTransition =
    mood === "happy"
      ? { duration: 0.5, ease: "easeOut" as const }
      : mood === "thinking"
        ? { duration: 3.2, repeat: Infinity, ease: "easeInOut" as const }
        : { duration: 0.2 };

  // Sideways drive-in: a short but visible cruise from the right (~80–140px), wheels spinning.
  const arrivalX = driveIn
    ? Math.max(80, Math.min(Math.abs(driveInFrom) || 110, 160))
    : introOnMount
      ? 60
      : 0;
  const initial = driveIn || introOnMount ? { opacity: 0, scale: 0.78, x: arrivalX, y: 2 } : false;
  const animate =
    driveIn || introOnMount ? { opacity: 1, scale: 1, x: 0, ...wrapperAnim } : wrapperAnim;
  const transition =
    driveIn || introOnMount
      ? {
          opacity: { duration: 0.22, ease: "easeOut" as const },
          scale: { duration: 0.38, ease: [0.2, 0.9, 0.2, 1] as const },
          x: { duration: 0.52, ease: [0.22, 0.61, 0.36, 1] as const },
          y: { duration: 0.34, ease: "easeOut" as const },
          default: wrapperTransition,
        }
      : wrapperTransition;

  // Hover: tiny tilt + lift — feels confident & responsive, not playful.
  const hoverAnim = interactive
    ? {
        y: -1.5,
        scale: 1.04,
        rotateZ: -2,
        transition: { duration: 0.18, ease: "easeOut" as const },
      }
    : undefined;

  // Headlight pulse — a single short "ping" on arrival, then steady.
  const headlightOpacity = scanning ? [0.3, 1, 0.6] : 0.5;

  return (
    <motion.span
      className={className}
      style={{ display: "inline-flex", lineHeight: 0 }}
      initial={initial}
      animate={animate}
      transition={transition}
      whileHover={hoverAnim}
      onHoverStart={() => {
        // Brief friendly wave on hover — quick, one-shot.
        handControls.start({
          rotate: [0, -22, 14, -10, 0],
          transition: { duration: 0.55, ease: "easeOut" },
        });
      }}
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
        <ellipse cx="8" cy="13.6" rx="5" ry="0.5" fill="black" opacity="0.12" />

        {/* roof */}
        <rect x="3" y="4" width="10" height="1" fill={highlight} />
        <rect x="3" y="5" width="10" height="1" fill={body} />

        {/* windows — front view, two panes + center pillar */}
        <rect x="4" y="5" width="3" height="1" fill={window_} />
        <rect x="9" y="5" width="3" height="1" fill={window_} />
        <rect x="7" y="5" width="2" height="1" fill={body} />

        {/* body */}
        <rect x="2" y="6" width="12" height="1" fill={highlight} />
        <rect x="2" y="7" width="12" height="3" fill={body} />
        <rect x="2" y="10" width="12" height="1" fill={shadow} />
        <rect x="2" y="11" width="12" height="1" fill={shadow} opacity="0.6" />

        {/* headlight eyes — quick scan pulse on arrival, then steady */}
        <g>
          <motion.rect
            x="3.5"
            y="7.5"
            width="3"
            height="3"
            fill={eyeGlow}
            initial={{ opacity: 0.5 }}
            animate={{ opacity: headlightOpacity }}
            transition={scanning ? { duration: 0.7, ease: "easeOut" } : { duration: 0.2 }}
          />
          <rect x="4" y="8" width="2" height="2" fill={eye} />
          <rect x="4" y="8" width="1" height="1" fill={highlight} opacity="0.85" />
        </g>
        <g>
          <motion.rect
            x="9.5"
            y="7.5"
            width="3"
            height="3"
            fill={eyeGlow}
            initial={{ opacity: 0.5 }}
            animate={{ opacity: headlightOpacity }}
            transition={
              scanning ? { duration: 0.7, ease: "easeOut", delay: 0.08 } : { duration: 0.2 }
            }
          />
          <rect x="10" y="8" width="2" height="2" fill={eye} />
          <rect x="10" y="8" width="1" height="1" fill={highlight} opacity="0.85" />
        </g>

        {/* wheels — static, no spin */}
        <motion.g
          style={{ transformOrigin: "4px 12px", transformBox: "fill-box" }}
          animate={wheelControls}
        >
          <rect x="3" y="11" width="2" height="2" fill={wheel} />
          <rect x="3" y="11" width="2" height="1" fill={wheelRim} opacity="0.5" />
          <rect x="3.8" y="11.2" width="0.4" height="1.6" fill={wheelRim} opacity="0.8" />
        </motion.g>
        <motion.g
          style={{ transformOrigin: "12px 12px", transformBox: "fill-box" }}
          animate={wheelControls}
        >
          <rect x="11" y="11" width="2" height="2" fill={wheel} />
          <rect x="11" y="11" width="2" height="1" fill={wheelRim} opacity="0.5" />
          <rect x="11.8" y="11.2" width="0.4" height="1.6" fill={wheelRim} opacity="0.8" />
        </motion.g>

        {/* Hand — only animates on hover (one-shot quick wave). Still by default. */}
        <motion.g
          style={{ transformOrigin: "13.5px 5.5px", transformBox: "fill-box" }}
          initial={{ rotate: 0 }}
          animate={handControls}
        >
          <rect x="13" y="5" width="1" height="2" fill={body} />
          <rect x="13.5" y="3.5" width="1.5" height="1.5" rx="0.4" fill={highlight} />
          <rect x="13.5" y="3.5" width="1.5" height="0.5" rx="0.2" fill="white" opacity="0.5" />
        </motion.g>

        {/* Graduation cap — static (no swinging tassel loop) */}
        {graduationCap && (
          <g>
            <rect x="2" y="2.5" width="12" height="1" fill="var(--foreground)" />
            <rect x="2" y="2.5" width="12" height="0.4" fill="white" opacity="0.18" />
            <rect x="6" y="3.5" width="4" height="0.8" fill="var(--foreground)" />
            <rect x="7.6" y="2.1" width="0.8" height="0.5" fill={accent} />
            <rect x="11.7" y="3" width="0.4" height="2" fill={accent} />
            <rect x="11.4" y="4.8" width="1" height="0.9" fill={accent} />
            <rect x="11.4" y="4.8" width="1" height="0.3" fill="white" opacity="0.4" />
          </g>
        )}
      </svg>
    </motion.span>
  );
}
