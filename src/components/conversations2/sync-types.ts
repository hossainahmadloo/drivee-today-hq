export type HandoffType = "call" | "inventory" | "finance" | "other";

export type HandoffStatus = "open" | "synced";

export interface HandoffTask {
  id: string;
  leadId: string;
  createdBy: "sofia";
  /** Epoch ms when Sofia created the handoff. */
  createdAt: number;
  type: HandoffType;
  title: string;
  context: string;
  status: HandoffStatus;
}

export interface SyncAnswer {
  whatHappened: string;
  nextMove: string;
  completedAt: string;
}

// ---------------- SLA helpers ----------------

/** A handoff must be closed within 30 minutes before escalating to the dealer manager. */
export const HANDOFF_SLA_MS = 30 * 60 * 1000;

export type UrgencyBand = "normal" | "warning" | "critical" | "escalated";

export function urgencyBand(remainingMs: number): UrgencyBand {
  if (remainingMs <= 0) return "escalated";
  if (remainingMs < 5 * 60 * 1000) return "critical";
  if (remainingMs < 15 * 60 * 1000) return "warning";
  return "normal";
}

export function formatRelative(createdAt: number, now: number = Date.now()): string {
  const diff = Math.max(0, now - createdAt);
  const min = Math.floor(diff / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} hr ago`;
  const d = Math.floor(hr / 24);
  return `${d}d ago`;
}

export function formatCountdown(remainingMs: number): string {
  const total = Math.max(0, Math.floor(remainingMs / 1000));
  const mm = Math.floor(total / 60)
    .toString()
    .padStart(2, "0");
  const ss = (total % 60).toString().padStart(2, "0");
  return `${mm}:${ss}`;
}

export function formatOverdue(overdueMs: number): string {
  const minutes = Math.max(0, Math.floor(overdueMs / 60000));
  if (minutes < 60) return `${minutes}m over`;
  const hr = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem === 0 ? `${hr}h over` : `${hr}h ${rem}m over`;
}
