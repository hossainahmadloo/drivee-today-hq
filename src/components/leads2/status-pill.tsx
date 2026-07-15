import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import type { Lead2Status } from "@/lib/leads2-data";

const TONES: Record<Lead2Status, StatusTone> = {
  New: "ai",
  Working: "warning",
  Negotiating: "ai",
  "Appt Set": "positive",
  Showed: "positive",
  Sold: "positive",
  Lost: "neutral",
};

export function StatusPill({ status }: { status: Lead2Status }) {
  return <StatusBadge tone={TONES[status]}>{status}</StatusBadge>;
}
