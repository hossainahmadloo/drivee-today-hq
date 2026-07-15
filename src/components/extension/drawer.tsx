import { useEffect } from "react";

export function Drawer({
  onClose,
  maxHeightPct = 70,
  children,
}: {
  onClose: () => void;
  maxHeightPct?: number;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="absolute inset-0 z-40">
      {/* Scrim */}
      <button
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/25 transition-opacity"
        style={{ animation: "fadeIn 0.15s ease-out" }}
      />
      {/* Sheet */}
      <div
        className="absolute inset-x-0 bottom-0 flex flex-col overflow-hidden rounded-t-2xl border-t border-border bg-background"
        style={{
          maxHeight: `${maxHeightPct}%`,
          boxShadow: "var(--shadow-elevated)",
          animation: "slideUp 0.22s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <div className="flex shrink-0 items-center justify-center pt-2 pb-1">
          <div className="h-1 w-10 rounded-full bg-border" />
        </div>
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
      `}</style>
    </div>
  );
}
