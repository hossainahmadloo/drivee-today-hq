import { useMemo } from "react";

export type DriveeState = "A" | "B" | "C" | "D";

const ARIA: Record<DriveeState, string> = {
  A: "AI is driving this conversation",
  B: "AI is paused while you compose",
  C: "You are driving this conversation",
  D: "Conversation needs your attention",
};

/**
 * Drivee mascot used in the Composer Control Bar.
 * Single character; state expressed via environmental layers (glow, sparkle,
 * parking light, hazards, driver dot). All layers cross-fade in <250ms.
 */
export function DriveeMascot({ state }: { state: DriveeState }) {
  const prefersReduced = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  const moving = state === "A" || state === "C";
  const bobClass = prefersReduced
    ? ""
    : moving
      ? "drivee-bob"
      : state === "D"
        ? "drivee-bob-idle"
        : "";
  const wheelClass = prefersReduced || !moving ? "" : "drivee-wheel";

  // Glow color per state
  const glowColor =
    state === "A"
      ? "rgba(124, 58, 237, 0.25)"
      : state === "B"
        ? "rgba(148, 163, 184, 0.20)"
        : state === "D"
          ? "rgba(220, 38, 38, 0.20)"
          : "rgba(148, 163, 184, 0.10)"; // C: very faint neutral

  return (
    <span
      role="img"
      aria-label={ARIA[state]}
      className="relative inline-flex items-center justify-center"
      style={{ width: 44, height: 32 }}
    >
      {/* Underneath glow — color crossfades */}
      <span
        aria-hidden
        className="drivee-layer pointer-events-none absolute"
        style={{
          left: 2,
          right: 2,
          bottom: 1,
          height: 8,
          borderRadius: "50%",
          background: glowColor,
          filter: "blur(4px)",
          opacity: 1,
        }}
      />

      {/* Sparkle above (State A only) */}
      <span
        aria-hidden
        className={`drivee-layer pointer-events-none absolute ${!prefersReduced && state === "A" ? "drivee-sparkle" : ""}`}
        style={{
          left: "50%",
          top: 0,
          width: 8,
          height: 8,
          color: "#7C3AED",
          opacity: state === "A" ? 1 : 0,
          transform: "translate(-50%, 0)",
          lineHeight: 1,
          fontSize: 8,
        }}
      >
        <svg viewBox="0 0 8 8" width={8} height={8}>
          <path d="M4 0 L4.7 3.3 L8 4 L4.7 4.7 L4 8 L3.3 4.7 L0 4 L3.3 3.3 Z" fill="currentColor" />
        </svg>
      </span>

      {/* Mascot body — bobs when moving */}
      <span aria-hidden className={`relative ${bobClass}`} style={{ width: 36, height: 24 }}>
        <svg
          viewBox="0 0 36 24"
          width={36}
          height={24}
          shapeRendering="crispEdges"
          style={{ overflow: "visible", display: "block" }}
        >
          {/* Roof */}
          <rect x="7" y="6" width="22" height="2" fill="#FB923C" />
          {/* Body */}
          <rect x="3" y="8" width="30" height="2" fill="#FB923C" />
          <rect x="2" y="10" width="32" height="6" fill="#F97316" />
          <rect x="2" y="16" width="32" height="2" fill="#C2410C" />
          {/* Windows */}
          <rect x="9" y="9" width="7" height="3" fill="#FED7AA" opacity="0.9" />
          <rect x="20" y="9" width="7" height="3" fill="#FED7AA" opacity="0.9" />
          <rect x="17" y="9" width="2" height="3" fill="#FB923C" />

          {/* Headlights */}
          <rect x="3" y="12" width="2" height="2" fill="#FEF3C7" />
          <rect x="31" y="12" width="2" height="2" fill="#FEF3C7" />

          {/* Hazards (State D) — small red dots on left & right sides */}
          <circle
            cx="4"
            cy="11"
            r="1.5"
            fill="#DC2626"
            className={!prefersReduced && state === "D" ? "drivee-hzL" : ""}
            opacity={state === "D" ? 1 : 0}
            style={{ transition: "opacity 150ms ease-out" }}
          />
          <circle
            cx="32"
            cy="11"
            r="1.5"
            fill="#DC2626"
            className={!prefersReduced && state === "D" ? "drivee-hzR" : ""}
            opacity={state === "D" ? 1 : 0}
            style={{ transition: "opacity 150ms ease-out" }}
          />

          {/* Amber parking light (State B) — top edge of body */}
          <circle
            cx="29"
            cy="9"
            r="1.5"
            fill="#D97706"
            className={!prefersReduced && state === "B" ? "drivee-amber" : ""}
            opacity={state === "B" ? 1 : 0}
            style={{ transition: "opacity 100ms ease-out" }}
          />

          {/* Human driver silhouette (State C) — dark dot in windshield */}
          <circle
            cx="18"
            cy="10.2"
            r="1.4"
            fill="#1E293B"
            opacity={state === "C" ? 1 : 0}
            style={{ transition: "opacity 150ms ease-out" }}
          />

          {/* Wheels — rotate when moving */}
          <g
            className={wheelClass}
            style={{ transformOrigin: "8px 19px", transformBox: "fill-box" }}
          >
            <circle cx="8" cy="19" r="3" fill="#1F2937" />
            <circle cx="8" cy="19" r="1" fill="#9CA3AF" />
          </g>
          <g
            className={wheelClass}
            style={{ transformOrigin: "28px 19px", transformBox: "fill-box" }}
          >
            <circle cx="28" cy="19" r="3" fill="#1F2937" />
            <circle cx="28" cy="19" r="1" fill="#9CA3AF" />
          </g>
        </svg>
      </span>
    </span>
  );
}
