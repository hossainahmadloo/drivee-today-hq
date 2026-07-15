export type HandoffStatus = "calm" | "warning" | "critical";
export type PromiseType =
  | "carfax"
  | "accident_history"
  | "video_walkaround"
  | "trade_in_quote"
  | "payment_quote"
  | "financing_approval"
  | "callback"
  | "documents"
  | "other";

export type Handoff = {
  id: string;
  customerName: string;
  leadId: string;
  vehicle: string;
  channel: "sms" | "email" | "phone" | "chat";
  promiseType: PromiseType;
  promiseLabel: string; // short label e.g. "Carfax"
  promiseText: string;
  promisedAt: Date;
  slaMinutes: number;
  assignedTo: string;
  customerLastMessage: string;
};

export type EscalationEvent = {
  id: string;
  at: string;
  text: string;
};

export const MOCK_ESCALATIONS: EscalationEvent[] = [
  { id: "e1", at: "10:24 AM", text: "SMS sent to Sarah re: Sarah Chen Carfax" },
  {
    id: "e2",
    at: "10:54 AM",
    text: "SMS sent to BDC Manager re: Sarah Chen Carfax (still unresolved)",
  },
];

// Build mock handoffs anchored to "now" so they age live
export function buildMockHandoffs(): Handoff[] {
  const now = Date.now();
  const minutesAgo = (m: number) => new Date(now - m * 60_000);
  return [
    {
      id: "h-sarah-chen",
      customerName: "Sarah Chen",
      leadId: "sarah-chen",
      vehicle: "2024 RAV4 Hybrid",
      channel: "sms",
      promiseType: "carfax",
      promiseLabel: "Carfax",
      promiseText: "I'll send the Carfax over in the next 15 minutes",
      promisedAt: minutesAgo(47),
      slaMinutes: 15,
      assignedTo: "Sarah",
      customerLastMessage: "Sounds good, I'll wait for it before deciding",
    },
    {
      id: "h-marcus-johnson",
      customerName: "Marcus Johnson",
      leadId: "marcus-johnson",
      vehicle: "2023 Ford F-150 Lariat",
      channel: "sms",
      promiseType: "trade_in_quote",
      promiseLabel: "Trade-in worksheet",
      promiseText: "Let me get the trade-in worksheet from finance — back to you within the hour",
      // Start at warning, will escalate to critical as the demo runs
      promisedAt: minutesAgo(38),
      slaMinutes: 30,
      assignedTo: "Sarah",
      customerLastMessage: "OK thanks, looking forward to it",
    },
    {
      id: "h-priya-patel",
      customerName: "Priya Patel",
      leadId: "priya-patel",
      vehicle: "2024 CR-V Touring",
      channel: "email",
      promiseType: "video_walkaround",
      promiseLabel: "Video walkaround",
      promiseText:
        "I'll record a quick video walkaround of the CR-V Touring and send it by end of day",
      promisedAt: minutesAgo(75),
      slaMinutes: 30,
      assignedTo: "Sarah",
      customerLastMessage: "Take your time, no rush — appreciate it",
    },
    {
      id: "h-david-kim",
      customerName: "David Kim",
      leadId: "david-kim",
      vehicle: "2024 Tacoma TRD Off-Road",
      channel: "sms",
      promiseType: "payment_quote",
      promiseLabel: "Payment quote",
      promiseText: "I'll text you payment options on the Tacoma in about 20 minutes",
      promisedAt: minutesAgo(22),
      slaMinutes: 20,
      assignedTo: "Marcus",
      customerLastMessage: "Perfect, need it before I leave the office",
    },
    {
      id: "h-emily-rodriguez",
      customerName: "Emily Rodriguez",
      leadId: "emily-rodriguez",
      vehicle: "2023 Highlander Platinum",
      channel: "phone",
      promiseType: "callback",
      promiseLabel: "Callback",
      promiseText: "I'll give you a call back within 30 minutes to go over financing",
      promisedAt: minutesAgo(12),
      slaMinutes: 30,
      assignedTo: "Jess",
      customerLastMessage: "Thanks, I'll keep my phone close",
    },
    {
      id: "h-james-oconnor",
      customerName: "James O'Connor",
      leadId: "james-oconnor",
      vehicle: "2024 4Runner Limited",
      channel: "email",
      promiseType: "financing_approval",
      promiseLabel: "Financing approval",
      promiseText: "I'll have the financing approval back to you by 4pm today",
      promisedAt: minutesAgo(120),
      slaMinutes: 30,
      assignedTo: "Sarah",
      customerLastMessage: "Sounds good, fingers crossed",
    },
    {
      id: "h-aisha-williams",
      customerName: "Aisha Williams",
      leadId: "aisha-williams",
      vehicle: "2024 Camry XSE",
      channel: "chat",
      promiseType: "documents",
      promiseLabel: "Pre-approval docs",
      promiseText: "I'll email the pre-approval docs over in the next 10 minutes",
      promisedAt: minutesAgo(8),
      slaMinutes: 10,
      assignedTo: "Marcus",
      customerLastMessage: "Great, watching my inbox",
    },
  ];
}

export function elapsedMinutes(h: Handoff, nowMs: number = Date.now()): number {
  return Math.max(0, Math.floor((nowMs - h.promisedAt.getTime()) / 60_000));
}

export function computeStatus(h: Handoff, nowMs: number = Date.now()): HandoffStatus {
  const elapsed = elapsedMinutes(h, nowMs);
  const ratio = elapsed / h.slaMinutes;
  if (ratio > 1) return "critical";
  if (ratio >= 0.5) return "warning";
  return "calm";
}

export function formatElapsed(mins: number): string {
  if (mins < 60) return `${mins} min ago`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h} hr ago` : `${h} hr ${m} min ago`;
}

export function formatDuration(mins: number): string {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}

export function actionLabelFor(p: PromiseType): string {
  switch (p) {
    case "carfax":
      return "Send Carfax now";
    case "accident_history":
      return "Send report";
    case "video_walkaround":
      return "Record video";
    case "trade_in_quote":
      return "Send worksheet";
    case "payment_quote":
      return "Send quote";
    case "financing_approval":
      return "Send approval";
    case "callback":
      return "Call now";
    case "documents":
      return "Send documents";
    default:
      return "Resolve";
  }
}
