import { forwardRef, type SVGProps } from "react";

/**
 * AI Handoff icon — fingerprint identity wrapped by an AI-tech ring.
 *  - Outer ring: dashed orbital arcs + node dots, evoking neural / circuit AI.
 *  - Inner: stylized fingerprint loops representing the human identity.
 * The ring style is deliberately distinct from the fingerprint's organic curves.
 */
export const AiHandoffIcon = forwardRef<SVGSVGElement, SVGProps<SVGSVGElement>>(
  ({ strokeWidth = 1.6, ...props }, ref) => {
    return (
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth as number}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
      >
        {/* AI orbital ring — two dashed arcs offset, tech feel */}
        <path d="M3.5 12a8.5 8.5 0 0 1 14.5 -6" strokeDasharray="2 2" opacity="0.9" />
        <path d="M20.5 12a8.5 8.5 0 0 1 -14.5 6" strokeDasharray="2 2" opacity="0.9" />
        {/* Circuit nodes on the ring */}
        <circle cx="18" cy="6" r="1.1" fill="currentColor" stroke="none" />
        <circle cx="6" cy="18" r="1.1" fill="currentColor" stroke="none" />
        <circle cx="3.5" cy="12" r="0.6" fill="currentColor" stroke="none" />
        <circle cx="20.5" cy="12" r="0.6" fill="currentColor" stroke="none" />

        {/* Fingerprint — concentric organic loops */}
        <path d="M12 7.5c-2.2 0-4 1.8-4 4v1.2c0 1 -.2 1.9 -.6 2.7" />
        <path d="M12 9.6c-1.3 0-2.4 1-2.4 2.3v1.4c0 1.4 -.3 2.7 -.9 3.9" />
        <path d="M12 11.7c-.5 0-.9.4-.9.9v1.2c0 1.7 -.4 3.3 -1.2 4.7" />
        <path d="M14.4 11.6v1.6c0 1.5 .3 3 .9 4.4" />
        <path d="M16.3 10.5c.2.5.3 1 .3 1.6v1.1c0 .9 .1 1.8 .4 2.7" />
      </svg>
    );
  },
);
AiHandoffIcon.displayName = "AiHandoffIcon";

export default AiHandoffIcon;
