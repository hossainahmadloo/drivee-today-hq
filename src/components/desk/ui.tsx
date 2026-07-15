import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";

/** Desk-domain tone names mapped onto the app's single StatusBadge recipe. */
const PILL_TONES: Record<"neutral" | "ai" | "warning" | "success" | "destructive", StatusTone> = {
  neutral: "neutral",
  ai: "ai",
  warning: "warning",
  success: "positive",
  destructive: "critical",
};

export function StatusPill({
  tone,
  children,
  className,
}: {
  tone: "neutral" | "ai" | "warning" | "success" | "destructive";
  children: ReactNode;
  className?: string;
}) {
  return (
    <StatusBadge tone={PILL_TONES[tone]} className={className}>
      {children}
    </StatusBadge>
  );
}

export function Avatar({
  initials,
  tone = "neutral",
  size = "md",
}: {
  initials: string;
  tone?: "neutral" | "ai" | "bot";
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: "h-6 w-6 text-[10px]",
    md: "h-8 w-8 text-[11px]",
    lg: "h-10 w-10 text-[12.5px]",
  };
  const tones = {
    neutral: "bg-muted text-foreground",
    ai: "bg-gradient-to-br from-ai to-primary text-ai-foreground",
    bot: "bg-gradient-to-br from-bot to-warning text-bot-foreground",
  };
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-semibold",
        sizes[size],
        tones[tone],
      )}
    >
      {initials}
    </div>
  );
}

export function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const tone =
    pct >= 75 ? "bg-success" : pct >= 55 ? "bg-ai" : pct >= 40 ? "bg-warning" : "bg-destructive";
  return (
    <div className="flex items-center gap-1.5">
      <div className="h-1 w-10 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full", tone)} style={{ width: `${pct}%` }} />
      </div>
      <span className="num text-[11px] font-semibold text-foreground">{pct}%</span>
    </div>
  );
}

export function WhyBadge({ text }: { text: string }) {
  return (
    <details className="group">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded-full border border-ai/30 bg-ai-soft px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-ai hover:bg-ai/15">
        <span className="ai-dot !h-1.5 !w-1.5" />
        Why
      </summary>
      <div className="mt-1.5 max-w-md rounded-md border border-border bg-popover p-2.5 text-[12px] leading-relaxed text-foreground shadow-elevated">
        {text}
      </div>
    </details>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  right,
}: {
  eyebrow?: string;
  title: string;
  right?: ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div>
        {eyebrow && (
          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
            {eyebrow}
          </div>
        )}
        <h2 className="text-[15px] font-semibold tracking-tight text-foreground">{title}</h2>
      </div>
      {right}
    </div>
  );
}

export function KeyValue({
  label,
  value,
  mono = true,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  mono?: boolean;
  tone?: "default" | "success" | "warning" | "destructive" | "ai";
}) {
  const toneClass = {
    default: "text-foreground",
    success: "text-success",
    warning: "text-warning-foreground",
    destructive: "text-destructive",
    ai: "text-ai",
  }[tone];
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <span className={cn("text-[14px] font-semibold", mono && "num", toneClass)}>{value}</span>
    </div>
  );
}
