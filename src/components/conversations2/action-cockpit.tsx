import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  ChevronDown,
  ChevronUp,
  Sparkles,
  Car,
  MessageCircle,
  CheckCircle2,
  FileText,
  X,
  Plus,
  Calendar,
  ArrowRight,
  Handshake,
  Trash2,
  Search,
  Check,
  MapPin,
  PanelRightClose,
  PanelRightOpen,
  Activity,
  Clock,
  Pencil,
  AlertTriangle,
} from "lucide-react";

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { PanelCard } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { AppointmentSheet } from "@/components/appointments/appointment-sheet";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";
import { getLeadScore, type LeadScoreData } from "./lead-score";
import type { UnifiedTab } from "./unified-drawer";
import {
  HANDOFF_SLA_MS,
  formatCountdown,
  formatOverdue,
  urgencyBand,
  type HandoffTask,
  type UrgencyBand,
} from "./sync-types";
import { HandoffCard, SofiaChat } from "./sync-flow";
import { useTasks } from "@/components/tasks/tasks-context";
import { QuickAddModal } from "@/components/tasks/quick-add-modal";
import { formatDueFriendly, dueColor, SOURCE_META, type Task } from "@/lib/tasks-data";
import { getMember, avatarTint } from "@/lib/team";
import { GuideAiSheet, EMPTY_GUIDANCE, type GuidanceState } from "./guide-ai-sheet";
import { getCarQuestionPrompts, getGeneralQuestionPrompts } from "@/lib/guide-ai-data";
import { ReportIssueDialog } from "./report-issue-dialog";
import { LeadAssignButton } from "./lead-assign-button";

export type CockpitTask = {
  id: string;
  title: string;
  dueAt?: string;
  assignee?: string;
  done?: boolean;
};
export type CockpitNote = { id: string; text: string; author?: string; createdAt?: string };

export type ActionCockpitHandle = { openCreateAppointment: () => void };

type DrawerKey = "appointments";

export interface VehicleItem {
  id: string;
  name: string;
  year: number;
  make: string;
  model: string;
  trim?: string;
  vin: string;
  stock: string;
  price?: number;
  daysOnLot?: number;
}

export const DEALER_INVENTORY: VehicleItem[] = [
  {
    id: "v1",
    year: 2024,
    make: "Mercedes-Benz",
    model: "Sprinter 2500",
    trim: "High Roof",
    name: "2024 Mercedes-Benz Sprinter 2500",
    vin: "W1Y4ECVY8PT012345",
    stock: "S24-1187",
    price: 54900,
    daysOnLot: 22,
  },
  {
    id: "v2",
    year: 2024,
    make: "Mercedes-Benz",
    model: "EQE",
    trim: "350+ Sedan",
    name: "2024 Mercedes-Benz EQE 350+",
    vin: "W1KEG4HB1RA222111",
    stock: "S24-1042",
    price: 78900,
    daysOnLot: 14,
  },
  {
    id: "v3",
    year: 2024,
    make: "Mercedes-Benz",
    model: "GLE",
    trim: "450 4MATIC",
    name: "2024 Mercedes-Benz GLE 450",
    vin: "4JGFB5KB1RA333222",
    stock: "S24-0987",
    price: 82400,
    daysOnLot: 31,
  },
  {
    id: "v4",
    year: 2023,
    make: "Mercedes-Benz",
    model: "C-Class",
    trim: "C300 Sedan",
    name: "2023 Mercedes-Benz C300",
    vin: "W1KAF4HB7PR098765",
    stock: "S23-0918",
    price: 49250,
    daysOnLot: 47,
  },
  {
    id: "v5",
    year: 2025,
    make: "Mercedes-Benz",
    model: "GLC",
    trim: "300 4MATIC",
    name: "2025 Mercedes-Benz GLC 300",
    vin: "W1NKM4HB0SF778899",
    stock: "S25-0044",
    price: 56800,
    daysOnLot: 6,
  },
  {
    id: "v6",
    year: 2024,
    make: "Mercedes-Benz",
    model: "S-Class",
    trim: "S500 4MATIC",
    name: "2024 Mercedes-Benz S500",
    vin: "W1K6G6DB3RA112233",
    stock: "S24-0876",
    price: 121300,
    daysOnLot: 19,
  },
];

type ApptDrawerMode = "create" | "edit" | "list";

export type ApptStatus =
  | "Rescheduled"
  | "Confirmed"
  | "Scheduled"
  | "Cancelled"
  | "Completed"
  | "No-show";
export type Appointment = {
  id: string;
  date: string; // human label, e.g. "Tue, Mar 31"
  time: string; // e.g. "11:00 AM"
  status: ApptStatus;
  type: string; // Test drive, etc.
  assignedTo: string;
  confirmedByAI?: boolean;
  notes?: string;
  past?: boolean;
};

const APPT_TYPES = ["Test drive", "Sales consultation", "Finance & paperwork", "Service", "Other"];

export function defaultAppointmentsFor(leadId: string): Appointment[] {
  // Lead-specific mock data
  if (leadId === "1") {
    return [
      {
        id: "a1",
        date: "Tue, Mar 31",
        time: "11:00 AM",
        status: "Rescheduled",
        type: "Test drive",
        assignedTo: "Sarah Chen",
        confirmedByAI: true,
      },
      {
        id: "a0",
        date: "Mon, Mar 24",
        time: "3:00 PM",
        status: "Rescheduled",
        type: "Test drive",
        assignedTo: "Sarah Chen",
        past: true,
      },
      {
        id: "a-1",
        date: "Fri, Mar 15",
        time: "4:30 PM",
        status: "Completed",
        type: "Sales consultation",
        assignedTo: "Marcus Lee",
        past: true,
      },
    ];
  }
  if (leadId === "4") {
    return [
      {
        id: "b1",
        date: "Thu, Apr 2",
        time: "2:00 PM",
        status: "Confirmed",
        type: "Test drive",
        assignedTo: "Sarah Chen",
      },
    ];
  }
  // Default: no appointments
  return [];
}

type CockpitTab = "pulse" | "calendar" | "vehicles";

export const ActionCockpit = forwardRef<
  ActionCockpitHandle,
  {
    onExecute: () => void;
    leadId: string;
    leadName?: string;
    teamUnread: number;
    onOpenTab: (tab: UnifiedTab) => void;
    tasksCount: number;
    notesCount: number;
    syncCount: number;
    activeHandoffs?: HandoffTask[];
    onAppointmentEvent?: (title: string, detail: string) => void;
    collapsed?: boolean;
    onToggleCollapsed?: () => void;
    vehicles: VehicleItem[];
    setVehicles: React.Dispatch<React.SetStateAction<VehicleItem[]>>;
    appointments: Appointment[];
    setAppointments: React.Dispatch<React.SetStateAction<Appointment[]>>;
    onCreateApptCancel?: () => void;
  }
>(function ActionCockpit(
  {
    onExecute,
    leadId,
    leadName: _leadName,
    teamUnread,
    onOpenTab,
    tasksCount,
    notesCount,
    syncCount: _syncCount,
    activeHandoffs = [],
    onAppointmentEvent,
    collapsed = false,
    onToggleCollapsed,
    vehicles,
    setVehicles,
    appointments,
    setAppointments,
    onCreateApptCancel: _onCreateApptCancel,
  },
  ref,
) {
  const [drawer, setDrawer] = useState<null | DrawerKey>(null);
  const [apptMode, setApptMode] = useState<ApptDrawerMode>("create");
  const [editingApptId, setEditingApptId] = useState<string | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      openCreateAppointment: () => {
        setApptMode("create");
        setEditingApptId(null);
        setDrawer("appointments");
      },
    }),
    [],
  );

  const [responderOn, setResponderOn] = useState(true);
  const [followupOn, setFollowupOn] = useState(true);
  const [strategy, setStrategy] = useState<"Chill" | "Moderate" | "Aggressive">("Moderate");

  // Guide AI sheet + per-lead guidance
  const [guideOpen, setGuideOpen] = useState(false);
  const [guidanceByLead, setGuidanceByLead] = useState<Record<string, GuidanceState>>({});
  const guidance = guidanceByLead[leadId] ?? EMPTY_GUIDANCE;
  const conversationCars = useMemo(
    () =>
      vehicles.map((v) => ({
        id: v.id,
        year: v.year,
        make: v.make,
        model: v.model,
        mileage: 0,
        price: v.price ?? 0,
      })),
    [vehicles],
  );
  const carQuestionPrompts = useMemo(() => getCarQuestionPrompts(), []);
  const generalQuestionPrompts = useMemo(() => getGeneralQuestionPrompts(), []);
  const guidanceCount = useMemo(() => {
    const countAnswers = (rec: Record<string, string>) =>
      Object.values(rec).filter((v) => v.trim().length > 0).length;
    let n = countAnswers(guidance.generalAnswers);
    for (const rec of Object.values(guidance.carAnswers)) {
      n += countAnswers(rec);
    }
    for (const c of Object.values(guidance.perCar)) {
      n += c.carNotes.length;
      n += Object.values(c.questionnaire).filter(Boolean).length;
    }
    return n;
  }, [guidance]);

  // Report issue dialog
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawer(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawer]);

  const openAppt = (mode: ApptDrawerMode, id?: string) => {
    setApptMode(mode);
    setEditingApptId(id ?? null);
    setDrawer("appointments");
  };

  const handleCreateAppt = (a: Omit<Appointment, "id">) => {
    const id = `a-${Date.now()}`;
    setAppointments((list) => [{ ...a, id }, ...list]);
    onAppointmentEvent?.("Appointment scheduled", `${a.date}, ${a.time} by ${a.assignedTo}`);
    setDrawer(null);
  };

  const handleUpdateAppt = (id: string, next: Omit<Appointment, "id">) => {
    const prev = appointments.find((x) => x.id === id);
    setAppointments((list) =>
      list.map((x) => (x.id === id ? { ...x, ...next, status: "Rescheduled" } : x)),
    );
    if (prev) {
      onAppointmentEvent?.(
        "Appointment rescheduled",
        `${prev.date} ${prev.time} → ${next.date} ${next.time}`,
      );
    }
    setDrawer(null);
  };

  const handleCancelAppt = (id: string) => {
    const prev = appointments.find((x) => x.id === id);
    setAppointments((list) => list.map((x) => (x.id === id ? { ...x, status: "Cancelled" } : x)));
    if (prev)
      onAppointmentEvent?.(
        "Appointment cancelled",
        `${prev.date}, ${prev.time} by ${prev.assignedTo}`,
      );
  };

  if (collapsed) {
    return (
      <aside className="relative hidden w-[var(--rail-cockpit-collapsed)] shrink-0 flex-col items-center gap-1 border-l border-panel-border bg-panel py-2 lg:flex">
        <button
          onClick={onToggleCollapsed}
          className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
          aria-label="Expand context"
          title="Expand context"
        >
          <PanelRightOpen className="h-4 w-4" />
        </button>
        <div className="my-1 h-px w-6 bg-border" />
        <CockpitIconBtn
          Icon={MessageCircle}
          label="Team"
          count={teamUnread}
          onClick={() => onOpenTab("team-thread")}
        />
        <SyncIconBtn handoffs={activeHandoffs} onClick={() => onOpenTab("sync")} />
      </aside>
    );
  }

  return (
    <aside className="relative hidden w-[var(--rail-cockpit)] shrink-0 flex-col border-l border-panel-border bg-panel lg:flex xl:w-[var(--rail-cockpit-xl)] 2xl:w-[var(--rail-cockpit-2xl)]">
      <div className="flex-1 overflow-y-auto">
        {/* Sticky top: collapse + Team/Sync/Tasks/Notes peers */}
        <div className="sticky top-0 z-10 border-b border-border bg-panel px-3 py-2.5">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              <Sparkles className="h-3 w-3 text-ai" /> Context
            </div>
            <div className="flex items-center gap-2">
              <LeadAssignButton leadId={leadId} compact />
              <button
                onClick={onToggleCollapsed}
                className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="Collapse context"
                title="Collapse"
              >
                <PanelRightClose className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <ConnectedIconBar>
            <TopBoxButton
              icon={<MessageCircle className="h-[18px] w-[18px]" />}
              label="Team"
              count={teamUnread}
              onClick={() => onOpenTab("team-thread")}
            />
            <TopBoxSyncButton handoffs={activeHandoffs} onClick={() => onOpenTab("sync")} />
            <TopBoxButton
              icon={<CheckCircle2 className="h-[18px] w-[18px]" />}
              label="Tasks"
              count={tasksCount}
              onClick={() => onOpenTab("tasks")}
            />
            <TopBoxButton
              icon={<FileText className="h-[18px] w-[18px]" />}
              label="Notes"
              count={notesCount}
              onClick={() => onOpenTab("notes")}
            />
          </ConnectedIconBar>
        </div>

        <LeadIntelligenceSection leadId={leadId} data={getLeadScore(leadId)} />
        <AiModeSection
          responderOn={responderOn}
          setResponderOn={setResponderOn}
          followupOn={followupOn}
          setFollowupOn={setFollowupOn}
          strategy={strategy}
          setStrategy={setStrategy}
          guidanceCount={guidanceCount}
          onOpenGuideAi={() => setGuideOpen(true)}
        />
        <AppointmentsSection
          appointments={appointments}
          onCreate={() => openAppt("create")}
          onReschedule={(id) => openAppt("edit", id)}
          onCancel={handleCancelAppt}
          onViewAll={() => openAppt("list")}
        />

        <NextBestActionSection onExecute={onExecute} />

        <VehiclesOfInterestSection vehicles={vehicles} setVehicles={setVehicles} />

        {/* Footer: Report issue */}
        <div className="px-3 py-3">
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="flex w-full items-center justify-center gap-1.5 rounded-md border border-border bg-card px-3 py-2 text-[11px] font-medium text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive"
          >
            <AlertTriangle className="h-3 w-3" /> Report an issue
          </button>
        </div>
      </div>

      {/* List view stays as a slide-over; create/edit use a centered dialog */}
      <ContextDrawer
        open={drawer === "appointments" && apptMode === "list"}
        onClose={() => setDrawer(null)}
        apptMode="list"
        appointments={appointments}
        editingApptId={editingApptId}
        onCreateAppt={handleCreateAppt}
        onUpdateAppt={handleUpdateAppt}
        onCancelAppt={handleCancelAppt}
        onSwitchApptMode={(m, id) => {
          setApptMode(m);
          setEditingApptId(id ?? null);
        }}
      />

      <AppointmentSheet
        open={drawer === "appointments" && (apptMode === "create" || apptMode === "edit")}
        mode={apptMode === "edit" ? "edit" : "create"}
        types={APPT_TYPES}
        customerName={_leadName}
        initial={
          editingApptId
            ? (() => {
                const a = appointments.find((x) => x.id === editingApptId);
                return a
                  ? {
                      date: a.date,
                      time: a.time,
                      type: a.type,
                      assignedTo: a.assignedTo,
                      notes: a.notes ?? "",
                    }
                  : undefined;
              })()
            : undefined
        }
        onClose={() => setDrawer(null)}
        onSubmit={(draft) => {
          const payload: Omit<Appointment, "id"> = {
            date: draft.date,
            time: draft.time,
            type: draft.type,
            assignedTo: draft.assignedTo,
            notes: draft.notes,
            status:
              (editingApptId && appointments.find((a) => a.id === editingApptId)?.status) ||
              "Scheduled",
          };
          if (apptMode === "edit" && editingApptId) handleUpdateAppt(editingApptId, payload);
          else handleCreateAppt(payload);
        }}
        onCancelAppointment={() => {
          if (editingApptId) {
            handleCancelAppt(editingApptId);
            setDrawer(null);
          }
        }}
      />

      <GuideAiSheet
        open={guideOpen}
        onOpenChange={setGuideOpen}
        leadId={leadId}
        leadName={_leadName}
        conversationCars={conversationCars}
        guidance={guidance}
        onChange={(next) => setGuidanceByLead((m) => ({ ...m, [leadId]: next }))}
        questionPrompts={{ car: carQuestionPrompts, general: generalQuestionPrompts }}
      />

      <ReportIssueDialog
        open={reportOpen}
        onOpenChange={setReportOpen}
        context={{
          leadId,
          leadName: _leadName,
          reporter: { name: "Sarah Chen", email: "sarah.chen@drivee.app", role: "BDC Lead" },
        }}
      />
    </aside>
  );
});

// ---------------- Lead Intelligence (card pattern) ----------------

function intelligenceTier(score: number) {
  if (score >= 80) return { label: "HIGH INTENT", bg: "#16A34A" };
  if (score >= 60) return { label: "ENGAGED", bg: "#D97706" };
  if (score >= 40) return { label: "QUIET", bg: "#94A3B8" };
  return { label: "STALE", bg: "#64748B" };
}

const intelligenceChipsByLeadId: Record<string, { description: string; chips: string[] }> = {
  "1": {
    description: "4 signals trending positive",
    chips: [
      "Replies in <5 min",
      "Clicked OTD link 4 min ago",
      "3 website visits today",
      "Last message 8 min ago",
    ],
  },
  "2": {
    description: "3 signals trending positive",
    chips: [
      "Replies in <10 min",
      "Clicked inventory link",
      "2 website visits today",
      "Last message 32 min ago",
    ],
  },
  "3": {
    description: "Engagement increasing",
    chips: [
      "Replies in <15 min",
      "Visited site yesterday",
      "Trade-in form submitted",
      "Last message 1 hr ago",
    ],
  },
  "4": {
    description: "Steady engagement",
    chips: ["Replies in <30 min", "Visited site this week", "Last message 3 hr ago"],
  },
  "5": {
    description: "Some activity, mixed signals",
    chips: ["Replies in <1 hr", "1 link click yesterday", "Last message 5 hr ago"],
  },
  "6": {
    description: "Moderate engagement",
    chips: ["Replies in <2 hr", "Visited site Monday", "Last message yesterday"],
  },
  "7": { description: "Some activity", chips: ["Replies in <4 hr", "Last message yesterday"] },
  "8": { description: "Slowing down", chips: ["Replies in <12 hr", "Last message 2 days ago"] },
  "9": {
    description: "Low activity",
    chips: ["Last message 4 days ago", "1 site visit last week"],
  },
  "10": {
    description: "No recent activity",
    chips: ["Last message 14 days ago", "No site visits in 2 weeks"],
  },
};

function getIntelligenceChips(id: string) {
  return intelligenceChipsByLeadId[id] ?? intelligenceChipsByLeadId["1"];
}

function LeadIntelligenceSection({ leadId, data }: { leadId: string; data: LeadScoreData }) {
  const [expanded, setExpanded] = useState(false);
  const t = intelligenceTier(data.score);
  const { description, chips } = getIntelligenceChips(leadId);

  return (
    <div className="px-3 py-3">
      <button
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Lead Intelligence
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${expanded ? "rotate-180" : ""}`}
        />
      </button>

      <div className="mt-3 flex items-stretch overflow-hidden rounded-lg border border-border bg-card">
        <div
          className="flex h-16 w-16 shrink-0 items-center justify-center"
          style={{ backgroundColor: t.bg }}
        >
          <span className="text-[28px] font-bold tabular-nums leading-none text-white">
            {data.score}
          </span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center px-3 py-2">
          <p className="text-[13px] font-semibold text-foreground">{t.label}</p>
          <p className="mt-0.5 text-[12px] text-muted-foreground">{description}</p>
        </div>
      </div>

      {expanded && (
        <>
          <p className="mt-3.5 text-[10px] font-semibold uppercase tracking-[0.05em] text-muted-foreground">
            What we're seeing
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {chips.map((c) => (
              <span
                key={c}
                className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground"
              >
                {c}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ---------------- Tasks / Notes Views (used by UnifiedDrawer) ----------------

export function TasksView({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex h-14 items-center gap-2 border-b border-border px-4">
        <span className="text-[14px] font-semibold text-foreground">Tasks</span>
        <button
          onClick={onClose}
          className="ml-auto rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="border-b border-border px-4 py-2.5">
        <button
          onClick={() => toast("Add task — coming soon")}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-ai/30 px-3 py-2 text-[12px] font-medium text-ai hover:bg-ai-soft"
        >
          <Plus className="h-3.5 w-3.5" /> Add task
        </button>
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        <div className="space-y-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Your tasks
          </span>
          <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-border bg-background px-3 py-2 hover:bg-card">
            <input type="checkbox" className="mt-0.5 h-3.5 w-3.5 accent-[#6D28D9]" />
            <div className="min-w-0">
              <p className="text-[12px] text-foreground">Review pricing conversation</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">Today, 4:30 PM · Sarah</p>
            </div>
          </label>
        </div>
      </div>
    </div>
  );
}

export function SyncView({
  handoffs,
  onSyncHandoff,
  onDeleteHandoff,
  onAddHandoff,
  leadId = "1",
}: {
  handoffs: HandoffTask[];
  onSyncHandoff: (handoffId: string) => void;
  onDeleteHandoff?: (handoffId: string) => void;
  onAddHandoff?: (h: HandoffTask) => void;
  leadId?: string;
}) {
  const openHandoffs = handoffs.filter((h) => h.status === "open");
  const historyHandoffs = handoffs.filter((h) => h.status === "synced");
  const [activeSyncHandoff, setActiveSyncHandoff] = useState<HandoffTask | null>(null);
  const [contextDraftHandoff, setContextDraftHandoff] = useState<HandoffTask | null>(null);
  const [segment, setSegment] = useState<"open" | "history">("open");
  const [pendingDelete, setPendingDelete] = useState<HandoffTask | null>(null);

  if (contextDraftHandoff) {
    return (
      <SofiaChat
        handoff={contextDraftHandoff}
        firstQuestion="What is this related to?"
        skipPending
        onCancel={() => setContextDraftHandoff(null)}
        onDone={(answers) => {
          const topic = answers?.[0]?.trim() || "Note from you";
          const detail = (answers ?? []).slice(1).join(" — ").trim();
          const saved: HandoffTask = {
            id: `ctx-${Date.now()}`,
            leadId,
            createdBy: "sofia",
            createdAt: Date.now(),
            type: "other",
            title: `Context: ${topic}`,
            context: detail || topic,
            status: "synced",
          };
          onAddHandoff?.(saved);
          setContextDraftHandoff(null);
          setSegment("history");
          toast.success("Context saved to history");
        }}
      />
    );
  }

  if (activeSyncHandoff) {
    return (
      <SofiaChat
        handoff={activeSyncHandoff}
        skipPending
        onCancel={() => setActiveSyncHandoff(null)}
        onDone={() => {
          onSyncHandoff(activeSyncHandoff.id);
          setActiveSyncHandoff(null);
        }}
      />
    );
  }

  const startAddContext = () => {
    setContextDraftHandoff({
      id: `ctx-draft-${Date.now()}`,
      leadId,
      createdBy: "sofia",
      createdAt: Date.now(),
      type: "other",
      title: "New context from you",
      context: "Tell Sofia what she should know.",
      status: "open",
    });
  };

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex h-14 items-center gap-2 border-b border-border px-4">
        <Sparkles className="h-4 w-4 text-ai" />
        <span className="text-[14px] font-semibold text-foreground">Sync with Sofia</span>
      </div>

      {/* Segmented control */}
      <div className="border-b border-border px-4 py-2">
        <div className="inline-flex rounded-lg bg-muted p-0.5 text-[11px] font-medium">
          <button
            onClick={() => setSegment("open")}
            className={`rounded-md px-3 py-1 transition-colors ${
              segment === "open"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Open handoffs
            {openHandoffs.length > 0 && (
              <span className="ml-1.5 rounded-full bg-ai/15 px-1.5 text-[10px] font-semibold text-ai">
                {openHandoffs.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setSegment("history")}
            className={`rounded-md px-3 py-1 transition-colors ${
              segment === "history"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            History
            {historyHandoffs.length > 0 && (
              <span className="ml-1.5 rounded-full bg-muted-foreground/15 px-1.5 text-[10px] font-semibold text-muted-foreground">
                {historyHandoffs.length}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {segment === "open" ? (
          <>
            {/* Add context — opens Sofia chat */}
            <button
              onClick={startAddContext}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-ai/40 px-3 py-2 text-[12px] font-medium text-ai hover:bg-ai-soft"
            >
              <Plus className="h-3.5 w-3.5" /> Add context
            </button>

            {openHandoffs.length === 0 ? (
              <p className="py-6 text-center text-[12px] text-muted-foreground">
                No open handoffs. Sofia will let you know when she needs you.
              </p>
            ) : (
              <>
                <div className="flex items-center gap-1.5 pt-1">
                  <span className="inline-flex items-center gap-1 rounded-full bg-ai-soft px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-ai">
                    <Sparkles className="h-2.5 w-2.5" /> Sofia handoffs
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {openHandoffs.length} open
                  </span>
                </div>
                {openHandoffs.map((h) => (
                  <HandoffCard key={h.id} handoff={h} onStartSync={() => setActiveSyncHandoff(h)} />
                ))}
              </>
            )}
          </>
        ) : historyHandoffs.length === 0 ? (
          <p className="py-6 text-center text-[12px] text-muted-foreground">
            No synced handoffs yet. Completed syncs will show up here.
          </p>
        ) : (
          <div className="space-y-2">
            {historyHandoffs.map((h) => (
              <div key={h.id} className="group rounded-lg border border-border bg-muted/30 p-3">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3 w-3 text-success" />
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Synced
                  </span>
                  <div className="ml-auto flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      onClick={() => setActiveSyncHandoff(h)}
                      className="rounded p-1 text-muted-foreground hover:bg-card hover:text-ai"
                      aria-label="Edit handoff"
                      title="Edit — sync again with Sofia"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    {onDeleteHandoff && (
                      <button
                        onClick={() => setPendingDelete(h)}
                        className="rounded p-1 text-muted-foreground hover:bg-card hover:text-destructive"
                        aria-label="Delete handoff"
                        title="Delete"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-1.5 text-[13px] font-medium text-foreground">{h.title}</p>
                <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{h.context}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <AlertDialog open={!!pendingDelete} onOpenChange={(o) => !o && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this synced handoff?</AlertDialogTitle>
            <AlertDialogDescription>
              "{pendingDelete?.title}" will be removed from history. This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (pendingDelete && onDeleteHandoff) {
                  onDeleteHandoff(pendingDelete.id);
                  toast.success("Handoff deleted");
                }
                setPendingDelete(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function NotesView({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex h-14 items-center gap-2 border-b border-border px-4">
        <span className="text-[14px] font-semibold text-foreground">Notes</span>
        <button
          onClick={onClose}
          className="ml-auto rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="border-b border-border px-4 py-2.5">
        <button
          onClick={() => toast("Add note — coming soon")}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-ai/30 px-3 py-2 text-[12px] font-medium text-ai hover:bg-ai-soft"
        >
          <Plus className="h-3.5 w-3.5" /> Add note
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        <p className="py-6 text-center text-[12px] text-muted-foreground">
          No notes yet. Add the first note to capture deal context.
        </p>
      </div>
    </div>
  );
}

// ---------------- Next Best Action (compact + expandable reasoning) ----------------

function NextBestActionSection({ onExecute }: { onExecute: () => void }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="px-3 py-3">
      <div className="rounded-xl border border-ai/30 bg-ai-soft p-4 shadow-sm ring-1 ring-inset ring-ai/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-ai">
            <Sparkles className="h-3 w-3" /> Next Best Action
          </div>
          <button
            onClick={() => setExpanded((v) => !v)}
            className="rounded p-0.5 text-muted-foreground hover:bg-ai-soft hover:text-foreground"
            aria-label={expanded ? "Hide reasoning" : "Show reasoning"}
          >
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${expanded ? "rotate-180" : ""}`}
            />
          </button>
        </div>
        <p className="mt-2 text-[13px] font-medium leading-snug text-foreground">
          Send OTD pricing breakdown — customer has asked twice and is high-intent.
        </p>
        {expanded ? (
          <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground">
            Buying intent: High · Last asked 12 min ago · Similar leads convert 3× faster when
            pricing is sent within 30 min. Sending now keeps momentum and prevents competitor
            pricing comparison from anchoring the conversation.
          </p>
        ) : (
          <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground">
            Buying intent: High · Last asked 12 min ago · Similar leads convert 3× faster.
          </p>
        )}
        <div className="mt-3 flex items-center gap-3">
          <button
            onClick={() => {
              onExecute();
              toast.success("Action executed by AI");
            }}
            className="rounded-lg bg-ai px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-ai/90"
          >
            Execute
          </button>
          <button className="text-[11px] font-medium text-muted-foreground hover:text-foreground">
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------- AI Behavior (collapsed default + status line) ----------------

function AiBehaviorSection() {
  const [open, setOpen] = useState(false);
  const [responderOn, setResponderOn] = useState(true);
  const [followupOn, setFollowupOn] = useState(true);
  const [strategy, setStrategy] = useState<"Chill" | "Moderate" | "Aggressive">("Moderate");

  return (
    <div className="border-t border-border px-4 py-3">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          AI Behavior
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${open ? "" : "-rotate-90"}`}
        />
      </button>
      {!open && (
        <p className="mt-2 text-[13px] text-foreground">
          AI Responder ·{" "}
          <span
            className={
              responderOn ? "font-semibold text-success" : "font-semibold text-muted-foreground"
            }
          >
            {responderOn ? "ON" : "OFF"}
          </span>{" "}
          · {strategy} follow-up
        </p>
      )}
      {open && (
        <div className="mt-3">
          <ToggleRow label="AI Responder" on={responderOn} setOn={setResponderOn} />
          <ToggleRow label="AI Follow-up" on={followupOn} setOn={setFollowupOn} />
          <div className="mt-2">
            <p className="mb-1.5 text-[11px] text-muted-foreground">Follow-up Strategy</p>
            <div className="inline-flex w-full rounded-lg border border-border bg-background p-0.5">
              {(["Chill", "Moderate", "Aggressive"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStrategy(s)}
                  className={`flex-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                    strategy === s
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={() => toast("Guide AI — panel coming soon")}
            className="mt-3 w-full rounded-lg border border-ai/30 px-3 py-1.5 text-[11px] font-medium text-ai hover:bg-ai-soft"
          >
            Guide AI
          </button>
        </div>
      )}
    </div>
  );
}

function AiBehaviorFooter({
  open,
  onToggle,
  responderOn,
  setResponderOn,
  followupOn,
  setFollowupOn,
  strategy,
  setStrategy,
}: {
  open: boolean;
  onToggle: () => void;
  responderOn: boolean;
  setResponderOn: (v: boolean) => void;
  followupOn: boolean;
  setFollowupOn: (v: boolean) => void;
  strategy: "Chill" | "Moderate" | "Aggressive";
  setStrategy: (s: "Chill" | "Moderate" | "Aggressive") => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onToggle();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onToggle]);

  const onCls = "font-semibold text-success";
  const offCls = "font-semibold text-muted-foreground";
  let statusContent: ReactNode;
  if (responderOn && followupOn) {
    statusContent = (
      <>
        AI · <span className={onCls}>ON</span> · {strategy}
      </>
    );
  } else if (!responderOn && !followupOn) {
    statusContent = (
      <>
        AI · <span className={offCls}>OFF</span>
      </>
    );
  } else if (!responderOn && followupOn) {
    statusContent = (
      <>
        Responder · <span className={offCls}>OFF</span> · Follow-up ·{" "}
        <span className={onCls}>ON</span> · {strategy}
      </>
    );
  } else {
    statusContent = (
      <>
        Responder · <span className={onCls}>ON</span> · Follow-up ·{" "}
        <span className={offCls}>OFF</span> · {strategy}
      </>
    );
  }

  return (
    <div className="relative">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-6 left-0 right-0 h-6 bg-gradient-to-t from-violet-200/40 to-transparent"
      />
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute bottom-full left-0 right-0 z-20 border-t border-x border-border bg-card px-4 py-3 shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.12)]"
          >
            <div className="mb-2 flex items-center justify-between text-[12px]">
              <span className="text-muted-foreground">AI Confidence</span>
              <span className="font-semibold text-foreground">87%</span>
            </div>
            <ToggleRow label="AI Responder" on={responderOn} setOn={setResponderOn} />
            <ToggleRow label="AI Follow-up" on={followupOn} setOn={setFollowupOn} />
            <div className="mt-2">
              <p className="mb-1.5 text-[11px] text-muted-foreground">Follow-up Strategy</p>
              <div className="inline-flex w-full rounded-lg border border-border bg-background p-0.5">
                {(["Chill", "Moderate", "Aggressive"] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setStrategy(s)}
                    className={`flex-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                      strategy === s
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={() => toast("Guide AI — panel coming soon")}
              className="mt-3 w-full rounded-lg border border-ai/30 px-3 py-1.5 text-[11px] font-medium text-ai hover:bg-ai-soft"
            >
              Guide AI
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={onToggle}
        className="flex h-10 w-full items-center justify-between border-t border-border bg-ai-soft px-4 text-left transition-colors hover:bg-ai-soft/50"
      >
        <span className="text-[12px] text-foreground">{statusContent}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
    </div>
  );
}

function ToggleRow({
  label,
  on,
  setOn,
}: {
  label: string;
  on: boolean;
  setOn: (v: boolean) => void;
}) {
  // placeholder anchor
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-[12px] text-foreground">{label}</span>
      <button
        onClick={() => setOn(!on)}
        className={`relative h-4 w-7 rounded-full transition-colors ${on ? "bg-ai" : "bg-border"}`}
      >
        <span
          className={`absolute top-0.5 h-3 w-3 rounded-full bg-card transition-all ${on ? "left-3.5" : "left-0.5"}`}
        />
      </button>
    </div>
  );
}

// ---------------- AI Mode (in-trail) ----------------

function AiModeSection({
  responderOn,
  setResponderOn,
  followupOn,
  setFollowupOn,
  strategy,
  setStrategy,
  guidanceCount,
  onOpenGuideAi,
}: {
  responderOn: boolean;
  setResponderOn: (v: boolean) => void;
  followupOn: boolean;
  setFollowupOn: (v: boolean) => void;
  strategy: "Chill" | "Moderate" | "Aggressive";
  setStrategy: (s: "Chill" | "Moderate" | "Aggressive") => void;
  guidanceCount: number;
  onOpenGuideAi: () => void;
}) {
  const [open, setOpen] = useState(true);

  const onCls = "font-semibold text-success";
  const offCls = "font-semibold text-muted-foreground";

  let statusContent: ReactNode;
  if (responderOn && followupOn) {
    statusContent = (
      <>
        AI · <span className={onCls}>ON</span> · {strategy}
      </>
    );
  } else if (!responderOn && !followupOn) {
    statusContent = (
      <>
        AI · <span className={offCls}>OFF</span>
      </>
    );
  } else if (!responderOn && followupOn) {
    statusContent = (
      <>
        Responder · <span className={offCls}>OFF</span> · Follow-up ·{" "}
        <span className={onCls}>ON</span> · {strategy}
      </>
    );
  } else {
    statusContent = (
      <>
        Responder · <span className={onCls}>ON</span> · Follow-up ·{" "}
        <span className={offCls}>OFF</span> · {strategy}
      </>
    );
  }

  return (
    <div className="shrink-0 border-t border-border bg-panel">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-3 py-2.5 text-left transition-colors hover:bg-muted/30"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-ai" />
          <span className="text-[11px] font-medium text-foreground">{statusContent}</span>
        </div>
        {open ? (
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        ) : (
          <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
        )}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="ai-mode-expand"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3">
              <PanelCard padding="sm">
                <ToggleRow label="AI Responder" on={responderOn} setOn={setResponderOn} />
                <ToggleRow label="AI Follow-up" on={followupOn} setOn={setFollowupOn} />
                <div className="mt-2">
                  <p className="mb-1.5 text-[11px] text-muted-foreground">Follow-up Strategy</p>
                  <div className="inline-flex w-full rounded-lg border border-border bg-background p-0.5">
                    {(["Chill", "Moderate", "Aggressive"] as const).map((s) => (
                      <button
                        key={s}
                        onClick={() => setStrategy(s)}
                        className={`flex-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                          strategy === s
                            ? "bg-card text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  onClick={onOpenGuideAi}
                  className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-ai/30 px-3 py-1.5 text-[11px] font-medium text-ai hover:bg-ai-soft"
                >
                  <Sparkles className="h-3 w-3" /> Guide AI
                  {guidanceCount > 0 && (
                    <span className="ml-1 rounded-full bg-ai px-1.5 py-0.5 text-[9px] font-semibold text-ai-foreground">
                      {guidanceCount}
                    </span>
                  )}
                </button>
              </PanelCard>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------- Generic Section ----------------

function Section({
  title,
  children,
  defaultOpen = false,
  headerRight,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  headerRight?: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="px-3 py-3">
      <div className="flex w-full items-center justify-between gap-2">
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex flex-1 items-center justify-between text-left"
        >
          <span className="text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            {title}
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${open ? "" : "-rotate-90"}`}
          />
        </button>
        {headerRight && <div className="shrink-0">{headerRight}</div>}
      </div>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

// ---------------- Team Thread Card (sticky-compact) ----------------

function TeamThreadCard({ onOpen, unread }: { onOpen: () => void; unread: number }) {
  const active = unread > 0;
  return (
    <button
      onClick={onOpen}
      className={`group flex h-[52px] min-w-0 flex-1 items-center gap-1.5 rounded-lg border border-ai/30 px-2.5 transition-colors ${
        active ? "bg-accent hover:bg-ai-soft" : "bg-card hover:bg-ai-soft"
      }`}
    >
      <MessageCircle className="h-4 w-4 shrink-0 fill-current text-ai" />
      <span className="text-[13px] font-semibold text-foreground">Team</span>
      {unread > 0 && (
        <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ai px-1 text-[11px] font-semibold tabular-nums text-white">
          {unread}
        </span>
      )}
    </button>
  );
}

// Adaptive clock — ticks every second when any handoff is within 5 min or overdue,
// otherwise every 60 seconds. Returns Date.now().
function useHandoffNow(handoffs: HandoffTask[]): number {
  const [now, setNow] = useState(() => Date.now());
  const minRemaining = handoffs.reduce<number>((min, h) => {
    const r = HANDOFF_SLA_MS - (now - h.createdAt);
    return r < min ? r : min;
  }, Number.POSITIVE_INFINITY);
  const fast = handoffs.length > 0 && minRemaining <= 5 * 60 * 1000;
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), fast ? 1000 : 60000);
    return () => clearInterval(id);
  }, [fast]);
  return now;
}

function bandColors(band: UrgencyBand) {
  switch (band) {
    case "escalated":
    case "critical":
      return {
        text: "text-destructive",
        bar: "bg-destructive",
        icon: "text-destructive",
        pill: "bg-destructive text-destructive-foreground",
      };
    case "warning":
      return {
        text: "text-warning",
        bar: "bg-warning",
        icon: "text-warning",
        pill: "bg-warning text-warning-foreground",
      };
    default:
      return { text: "text-foreground", bar: "bg-ai", icon: "text-ai", pill: "bg-ai text-white" };
  }
}

function mostUrgent(handoffs: HandoffTask[], now: number) {
  if (handoffs.length === 0) return null;
  let urgent = handoffs[0];
  let urgentRemaining = HANDOFF_SLA_MS - (now - urgent.createdAt);
  for (const h of handoffs) {
    const r = HANDOFF_SLA_MS - (now - h.createdAt);
    if (r < urgentRemaining) {
      urgent = h;
      urgentRemaining = r;
    }
  }
  return { handoff: urgent, remaining: urgentRemaining };
}

function SyncCard({ onOpen, handoffs }: { onOpen: () => void; handoffs: HandoffTask[] }) {
  const now = useHandoffNow(handoffs);
  const urgent = mostUrgent(handoffs, now);
  const count = handoffs.length;

  if (!urgent) {
    return (
      <button
        onClick={onOpen}
        className="group relative flex h-[52px] min-w-0 flex-1 items-center gap-2 overflow-hidden rounded-lg border border-border bg-card px-2.5 transition-colors hover:bg-ai-soft"
      >
        <Handshake className="h-4 w-4 shrink-0 text-muted-foreground" />
        <span className="text-[11px] text-muted-foreground">All handoffs resolved</span>
      </button>
    );
  }

  const band = urgencyBand(urgent.remaining);
  const colors = bandColors(band);
  const progress = Math.min(1, Math.max(0, 1 - urgent.remaining / HANDOFF_SLA_MS));
  const escalated = band === "escalated";
  const label = escalated
    ? `Escalated · ${formatOverdue(-urgent.remaining)}`
    : `${count} open · ${formatCountdown(urgent.remaining)} left`;

  return (
    <button
      onClick={onOpen}
      className={`group relative flex h-[52px] min-w-0 flex-1 items-center gap-2 overflow-hidden rounded-lg border border-ai/30 px-2.5 transition-colors hover:bg-ai-soft ${
        escalated ? "ring-2 ring-destructive/40 animate-pulse" : ""
      }`}
    >
      <Handshake className={`relative h-4 w-4 shrink-0 transition-colors ${colors.icon}`} />
      <span className={`relative truncate text-[11px] font-medium tabular-nums ${colors.text}`}>
        {label}
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-muted/40"
      >
        <span
          className={`block h-full transition-all duration-300 ${colors.bar}`}
          style={{ width: `${progress * 100}%` }}
        />
      </span>
    </button>
  );
}

function SyncIconBtn({ handoffs, onClick }: { handoffs: HandoffTask[]; onClick: () => void }) {
  const now = useHandoffNow(handoffs);
  const urgent = mostUrgent(handoffs, now);
  const count = handoffs.length;

  if (!urgent) {
    return (
      <button
        onClick={onClick}
        title="Sync"
        aria-label="Sync"
        className="group relative flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-all duration-300 ease-out hover:scale-110 hover:bg-ai-soft hover:text-ai"
      >
        <Handshake className="h-4 w-4" strokeWidth={1.75} />
      </button>
    );
  }

  const band = urgencyBand(urgent.remaining);
  const colors = bandColors(band);
  const progress = Math.min(1, Math.max(0, 1 - urgent.remaining / HANDOFF_SLA_MS));
  const escalated = band === "escalated";
  const tooltip = escalated
    ? `${count} open · Escalated`
    : `${count} open · ${formatCountdown(urgent.remaining)} left`;
  const r = 14;
  const c = 2 * Math.PI * r;

  return (
    <button
      onClick={onClick}
      title={tooltip}
      aria-label={tooltip}
      className={`group relative flex h-9 w-9 items-center justify-center rounded-lg transition-all duration-300 ease-out hover:scale-110 ${
        escalated ? "animate-pulse" : ""
      }`}
    >
      <svg className="absolute inset-0 m-auto h-8 w-8 -rotate-90" viewBox="0 0 32 32" aria-hidden>
        <circle cx="16" cy="16" r={r} fill="none" className="stroke-muted/40" strokeWidth="2" />
        <circle
          cx="16"
          cy="16"
          r={r}
          fill="none"
          className={`transition-all duration-300 ${
            band === "escalated" || band === "critical"
              ? "stroke-destructive"
              : band === "warning"
                ? "stroke-warning"
                : "stroke-ai"
          }`}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - progress)}
        />
      </svg>
      <Handshake className={`relative h-4 w-4 ${colors.icon}`} strokeWidth={1.75} />
      {count > 0 && (
        <span
          className={`absolute -right-0.5 -top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full px-1 text-[9px] font-bold ${colors.pill}`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

// ---------------- Footer Buttons + Drawer ----------------

function IconFooterButton({
  icon,
  label,
  count,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className="relative inline-flex h-[52px] w-[52px] items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:border-border hover:bg-muted"
    >
      {icon}
      {count > 0 && (
        <span className="absolute -top-1 -right-1 inline-flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-ai px-1 text-[9px] font-bold leading-none text-white">
          {count}
        </span>
      )}
    </button>
  );
}

function ContextDrawer({
  open,
  onClose,
  apptMode = "create",
  appointments = [],
  editingApptId = null,
  onCreateAppt,
  onUpdateAppt,
  onCancelAppt,
  onSwitchApptMode,
}: {
  open: boolean;
  onClose: () => void;
  apptMode?: ApptDrawerMode;
  appointments?: Appointment[];
  editingApptId?: string | null;
  onCreateAppt?: (a: Omit<Appointment, "id">) => void;
  onUpdateAppt?: (id: string, next: Omit<Appointment, "id">) => void;
  onCancelAppt?: (id: string) => void;
  onSwitchApptMode?: (m: ApptDrawerMode, id?: string) => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-foreground/25 backdrop-blur-[3px]"
          />
          <motion.aside
            initial={{ x: "100%", maxWidth: 480 }}
            animate={{ x: 0, maxWidth: 800 }}
            exit={{ x: "100%" }}
            transition={{
              x: { duration: 0.36, ease: [0.16, 1, 0.3, 1] },
              maxWidth: { duration: 0.42, ease: [0.16, 1, 0.3, 1], delay: 0.08 },
            }}
            className="fixed right-0 top-0 z-50 flex h-dvh w-full flex-col overflow-hidden border-l border-border bg-card shadow-elevated"
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-foreground">
                <Calendar className="h-4 w-4 text-muted-foreground" />{" "}
                {apptMode === "create"
                  ? "Schedule appointment"
                  : apptMode === "edit"
                    ? "Reschedule appointment"
                    : "All appointments"}
              </span>
              <button
                onClick={onClose}
                className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-3">
              <AppointmentsDrawerBody
                mode={apptMode}
                appointments={appointments}
                editingApptId={editingApptId}
                onClose={onClose}
                onCreate={onCreateAppt}
                onUpdate={onUpdateAppt}
                onCancel={onCancelAppt}
                onSwitchMode={onSwitchApptMode}
              />
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

// ---------------- Appointments Section ----------------

function statusTone(status: ApptStatus) {
  switch (status) {
    case "Confirmed":
      return "text-success";
    case "Rescheduled":
      return "text-warning";
    case "Cancelled":
      return "text-destructive";
    case "Completed":
      return "text-muted-foreground";
    case "No-show":
      return "text-destructive";
    default:
      return "text-muted-foreground";
  }
}

function statusBadgeTone(status: ApptStatus): StatusTone {
  switch (status) {
    case "Confirmed":
      return "positive";
    case "Rescheduled":
      return "warning";
    case "Cancelled":
      return "critical";
    case "No-show":
      return "critical";
    default:
      return "neutral";
  }
}

function AppointmentsSection({
  appointments,
  onCreate,
  onReschedule,
  onCancel,
  onViewAll,
}: {
  appointments: Appointment[];
  onCreate: () => void;
  onReschedule: (id: string) => void;
  onCancel: (id: string) => void;
  onViewAll?: () => void;
}) {
  const upcoming = useMemo(
    () => appointments.filter((a) => !a.past && a.status !== "Cancelled"),
    [appointments],
  );
  const next = upcoming[0];
  const muted = next?.status === "Cancelled";

  return (
    <div className="px-3 py-3">
      <div className="flex items-center justify-between">
        <span className="text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Appointments
        </span>
        <button
          onClick={onCreate}
          className="rounded p-0.5 text-muted-foreground hover:bg-ai-soft hover:text-ai"
          aria-label="New appointment"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {next ? (
        <PanelCard padding="sm" className={`mt-2 ${muted ? "opacity-60" : ""}`}>
          <div className="flex items-start gap-2.5">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-ai" />
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium text-foreground">
                {next.date} · {next.time}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-1 text-[12px] text-muted-foreground">
                <StatusBadge tone={statusBadgeTone(next.status)}>{next.status}</StatusBadge>
                {next.confirmedByAI && <> · Confirmed by AI</>}
              </p>
              {upcoming.length > 1 && (
                <button
                  onClick={onViewAll}
                  className="mt-1 text-[12px] text-muted-foreground hover:text-ai"
                >
                  +{upcoming.length - 1} more upcoming →
                </button>
              )}
            </div>
          </div>
          <div className="mt-2 flex items-center gap-3 pl-6 text-[12px] font-medium text-ai">
            <button onClick={() => onReschedule(next.id)} className="hover:underline">
              Reschedule
            </button>
            <button onClick={() => onCancel(next.id)} className="hover:underline">
              Cancel
            </button>
            <button onClick={onViewAll} className="hover:underline">
              View all →
            </button>
          </div>
        </PanelCard>
      ) : (
        <PanelCard padding="sm" className="mt-2 flex flex-col items-center gap-2 py-4">
          <Calendar className="h-6 w-6 text-muted-foreground" />
          <p className="text-[13px] italic text-muted-foreground">No appointment scheduled</p>
          <button
            onClick={onCreate}
            className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-ai/40 px-3 py-1.5 text-[13px] font-medium text-ai hover:bg-ai-soft"
          >
            <Plus className="h-3.5 w-3.5" /> Schedule appointment
          </button>
        </PanelCard>
      )}
    </div>
  );
}

// ---------------- Appointments Drawer Body ----------------

function AppointmentsDrawerBody({
  mode,
  appointments,
  editingApptId,
  onClose,
  onCreate,
  onUpdate,
  onCancel,
  onSwitchMode,
}: {
  mode: ApptDrawerMode;
  appointments: Appointment[];
  editingApptId: string | null;
  onClose: () => void;
  onCreate?: (a: Omit<Appointment, "id">) => void;
  onUpdate?: (id: string, next: Omit<Appointment, "id">) => void;
  onCancel?: (id: string) => void;
  onSwitchMode?: (m: ApptDrawerMode, id?: string) => void;
}) {
  const editing = editingApptId ? appointments.find((a) => a.id === editingApptId) : undefined;

  if (mode === "list") {
    const upcoming = appointments.filter((a) => !a.past && a.status !== "Cancelled");
    const past = appointments.filter((a) => a.past || a.status === "Cancelled");
    return (
      <div className="space-y-4">
        <button
          onClick={() => onSwitchMode?.("create")}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-ai/30 px-3 py-2 text-[12px] font-medium text-ai hover:bg-ai-soft"
        >
          <Plus className="h-3.5 w-3.5" /> New appointment
        </button>
        <ApptListSection
          title="Upcoming"
          items={upcoming}
          onReschedule={(id) => onSwitchMode?.("edit", id)}
          onCancel={(id) => onCancel?.(id)}
          showActions
        />
        <ApptListSection title="Past" items={past} />
      </div>
    );
  }

  return (
    <ApptForm
      initial={editing}
      submitLabel={mode === "edit" ? "Update appointment" : "Schedule"}
      onCancel={onClose}
      onSubmit={(a) => {
        if (mode === "edit" && editing) onUpdate?.(editing.id, a);
        else onCreate?.(a);
      }}
    />
  );
}

function ApptListSection({
  title,
  items,
  onReschedule,
  onCancel,
  showActions,
}: {
  title: string;
  items: Appointment[];
  onReschedule?: (id: string) => void;
  onCancel?: (id: string) => void;
  showActions?: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <div>
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </p>
      <div className="space-y-2">
        {items.map((a) => (
          <div key={a.id} className="rounded-lg border border-border bg-background px-3 py-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2">
                <Calendar className="mt-0.5 h-3.5 w-3.5 text-ai" />
                <div>
                  <p className="text-[13px] font-medium text-foreground">
                    {a.date} · {a.time}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {a.type} · {a.assignedTo}
                  </p>
                </div>
              </div>
              <span className={`text-[11px] font-medium ${statusTone(a.status)}`}>{a.status}</span>
            </div>
            {showActions && (
              <div className="mt-1.5 flex items-center gap-3 pl-5 text-[11px] font-medium text-ai">
                <button onClick={() => onReschedule?.(a.id)} className="hover:underline">
                  Reschedule
                </button>
                <button onClick={() => onCancel?.(a.id)} className="hover:underline">
                  Cancel
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ApptForm({
  initial,
  submitLabel,
  onCancel,
  onSubmit,
}: {
  initial?: Appointment;
  submitLabel: string;
  onCancel: () => void;
  onSubmit: (a: Omit<Appointment, "id">) => void;
}) {
  const [date, setDate] = useState(initial?.date ?? "Tue, Mar 31");
  const [time, setTime] = useState(initial?.time ?? "11:00 AM");
  const [type, setType] = useState(initial?.type ?? "Test drive");
  const [assignedTo, setAssignedTo] = useState(initial?.assignedTo ?? "Sarah Chen");
  const [notes, setNotes] = useState(initial?.notes ?? "");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ date, time, type, assignedTo, notes, status: initial?.status ?? "Scheduled" });
      }}
      className="flex flex-col gap-3"
    >
      <Field label="Date *">
        <input
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          className="ccb-input"
        />
      </Field>
      <Field label="Time *">
        <input
          value={time}
          onChange={(e) => setTime(e.target.value)}
          required
          className="ccb-input"
        />
      </Field>
      <Field label="Appointment type *">
        <select value={type} onChange={(e) => setType(e.target.value)} className="ccb-input">
          {APPT_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Assigned to">
        <input
          value={assignedTo}
          onChange={(e) => setAssignedTo(e.target.value)}
          className="ccb-input"
        />
      </Field>
      <Field label="Notes (optional)">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Add any context for this appointment..."
          className="ccb-input resize-none"
        />
      </Field>

      <div className="mt-1 flex items-center justify-between border-t border-border pt-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-border px-3 py-1.5 text-[12px] font-medium text-foreground hover:bg-muted"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-ai px-3 py-1.5 text-[12px] font-medium text-white shadow-sm hover:bg-ai/90"
        >
          {submitLabel} <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}

function InlineKV({ k, v, vClass }: { k: string; v: string; vClass?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
        {k}
      </span>
      <span className={`text-[12px] font-semibold text-foreground ${vClass ?? ""}`}>{v}</span>
    </div>
  );
}

// ============================================================
// Vehicles of Interest (multi + add/delete + dealer search)
// ============================================================

function VehiclesOfInterestSection({
  vehicles,
  setVehicles,
}: {
  vehicles: VehicleItem[];
  setVehicles: React.Dispatch<React.SetStateAction<VehicleItem[]>>;
}) {
  const [pickerOpen, setPickerOpen] = useState(false);

  const addVehicle = (v: VehicleItem) => {
    if (vehicles.find((x) => x.id === v.id)) return;
    setVehicles((prev) => [...prev, v]);
    setPickerOpen(false);
  };
  const removeVehicle = (id: string) => setVehicles((prev) => prev.filter((v) => v.id !== id));

  return (
    <Section
      title={`Vehicles of Interest${vehicles.length ? ` · ${vehicles.length}` : ""}`}
      defaultOpen
      headerRight={
        <button
          onClick={(e) => {
            e.stopPropagation();
            setPickerOpen(true);
          }}
          className="inline-flex items-center gap-1 rounded-md border border-ai/30 bg-ai/10 px-2 py-0.5 text-[10.5px] font-semibold text-ai transition-colors hover:bg-ai/20"
        >
          <Plus className="h-3 w-3" /> Add
        </button>
      }
    >
      {vehicles.length === 0 ? (
        <div className="rounded-md border border-dashed border-border px-3 py-5 text-center">
          <Car className="mx-auto mb-1.5 h-4 w-4 text-muted-foreground" />
          <p className="text-[11px] text-muted-foreground">
            No vehicles yet. Click <span className="font-medium text-foreground">Add</span> to
            search inventory.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {vehicles.map((v) => (
            <li key={v.id}>
              <PanelCard padding="sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground">
                    <Car className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-medium text-foreground">{v.name}</p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      VIN {v.vin.slice(0, 11)}… · #{v.stock}
                    </p>
                  </div>
                  <button
                    onClick={() => removeVehicle(v.id)}
                    aria-label="Remove vehicle"
                    className="rounded-md border border-border p-1.5 text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
                  <InlineKV k="Stock #" v={v.stock} />
                  {v.price && <InlineKV k="Price" v={`$${v.price.toLocaleString()}`} />}
                  {v.daysOnLot != null && <InlineKV k="Days on lot" v={String(v.daysOnLot)} />}
                  {v.trim && <InlineKV k="Trim" v={v.trim} />}
                </div>
              </PanelCard>
            </li>
          ))}
        </ul>
      )}

      <VehiclePickerSheet
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        excludeIds={vehicles.map((v) => v.id)}
        onPick={addVehicle}
      />
    </Section>
  );
}

function VehiclePickerSheet({
  open,
  onClose,
  excludeIds,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  excludeIds: string[];
  onPick: (v: VehicleItem) => void;
}) {
  const [year, setYear] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [vin, setVin] = useState("");

  const results = DEALER_INVENTORY.filter((v) => {
    if (year && String(v.year) !== year.trim()) return false;
    if (make && !v.make.toLowerCase().includes(make.toLowerCase())) return false;
    if (model && !v.model.toLowerCase().includes(model.toLowerCase())) return false;
    if (vin && !v.vin.toLowerCase().includes(vin.toLowerCase())) return false;
    return true;
  });

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border px-5 py-4">
          <SheetTitle className="flex items-center gap-2 text-[14px]">
            <Car className="h-4 w-4 text-ai" />
            Add Vehicle from Inventory
          </SheetTitle>
          <p className="text-[11.5px] text-muted-foreground">
            Search dealer inventory by year, make, model, or VIN.
          </p>
        </SheetHeader>

        <div className="border-b border-border bg-muted/30 px-5 py-3">
          <div className="grid grid-cols-2 gap-2">
            <PickerField label="Year" value={year} onChange={setYear} placeholder="2024" />
            <PickerField label="Make" value={make} onChange={setMake} placeholder="Mercedes-Benz" />
            <PickerField label="Model" value={model} onChange={setModel} placeholder="EQE" />
            <PickerField label="VIN" value={vin} onChange={setVin} placeholder="W1Y4…" />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">
              {results.length} match{results.length === 1 ? "" : "es"}
            </span>
            {(year || make || model || vin) && (
              <button
                onClick={() => {
                  setYear("");
                  setMake("");
                  setModel("");
                  setVin("");
                }}
                className="text-[10.5px] font-medium text-muted-foreground hover:text-foreground"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-3">
          {results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Search className="mb-2 h-6 w-6 text-muted-foreground" />
              <p className="text-[12px] text-muted-foreground">No vehicles match these filters.</p>
            </div>
          ) : (
            <ul className="space-y-1.5">
              {results.map((v) => {
                const already = excludeIds.includes(v.id);
                return (
                  <li key={v.id}>
                    <button
                      disabled={already}
                      onClick={() => onPick(v)}
                      className="group flex w-full items-center gap-3 rounded-lg border border-border bg-card p-3 text-left transition-all hover:border-ai/40 hover:bg-ai/5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-border disabled:hover:bg-card"
                    >
                      <div className="flex h-10 w-12 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground">
                        <Car className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12.5px] font-semibold text-foreground">
                          {v.name}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {v.trim ?? ""} {v.price ? `· $${v.price.toLocaleString()}` : ""}
                        </p>
                        <p className="mt-0.5 truncate text-[10.5px] text-muted-foreground">
                          VIN {v.vin} · #{v.stock}
                        </p>
                      </div>
                      {already ? (
                        <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                          Added
                        </span>
                      ) : (
                        <Plus className="h-4 w-4 text-ai opacity-0 transition-opacity group-hover:opacity-100" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function PickerField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-8 rounded-md border border-border bg-background px-2 text-[12px] text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-ai"
      />
    </label>
  );
}

function CockpitTabBtn({
  Icon,
  label,
  active,
  onClick,
}: {
  Icon: typeof Calendar;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium transition-all ${
        active ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      <Icon
        className={`h-3.5 w-3.5 ${active ? "text-ai" : ""}`}
        strokeWidth={active ? 2.25 : 1.75}
      />
      <span>{label}</span>
    </button>
  );
}

function CockpitIconBtn({
  Icon,
  label,
  count,
  onClick,
}: {
  Icon: typeof Calendar;
  label: string;
  count?: number;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className="group relative flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-all duration-300 ease-out hover:scale-110 hover:bg-ai-soft hover:text-ai hover:shadow-[0_0_18px_-4px_hsl(var(--ai)/0.55)]"
    >
      <Icon
        className="h-4 w-4 transition-transform duration-300 group-hover:scale-110"
        strokeWidth={1.75}
      />
      {count != null && count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-ai px-1 text-[9px] font-bold text-white">
          {count}
        </span>
      )}
    </button>
  );
}

// ---------------- Tasks / Notes — Cockpit cards ----------------

function seedNotes(_leadId: string): CockpitNote[] {
  return [];
}

export function TasksCard({
  tasks,
  onAdd,
  onEdit,
  onToggle,
  onViewAll,
}: {
  tasks: Task[];
  onAdd: () => void;
  onEdit: (t: Task) => void;
  onToggle: (id: string) => void;
  onViewAll?: () => void;
}) {
  const open = tasks.filter((t) => t.status !== "completed");
  const completed = tasks.filter((t) => t.status === "completed");
  const ordered = [...open, ...completed];
  const visible = ordered.slice(0, 4);
  const extra = ordered.length - visible.length;

  return (
    <div className="px-3 py-3">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          <CheckCircle2 className="h-3 w-3" />
          Tasks
          {open.length > 0 && (
            <span className="ml-1 text-[11px] font-medium normal-case tracking-normal text-muted-foreground">
              {open.length} open
              {completed.length > 0 && ` · ${completed.length} done`}
            </span>
          )}
        </div>
        <button
          onClick={onAdd}
          className="inline-flex items-center gap-1 text-[11.5px] font-medium text-ai hover:underline"
        >
          <Plus className="h-3 w-3" /> Add
        </button>
      </div>
      <PanelCard padding="sm">
        {visible.length === 0 ? (
          <p className="py-1 text-[12px] italic text-muted-foreground">No tasks yet.</p>
        ) : (
          <ul className="space-y-1">
            {visible.map((t) => {
              const done = t.status === "completed";
              const due = formatDueFriendly(t);
              const assignee = getMember(t.assignedTo);
              const source = SOURCE_META[t.source];
              const SourceIcon = source.icon;
              return (
                <li
                  key={t.id}
                  className={`group flex items-start gap-2 rounded-lg px-1.5 py-1.5 transition-colors hover:bg-muted/40 ${
                    done ? "opacity-70" : ""
                  }`}
                >
                  <button
                    onClick={() => onToggle(t.id)}
                    aria-label={done ? "Mark as open" : "Mark as done"}
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
                      done
                        ? "border-ai bg-ai text-ai-foreground"
                        : "border-muted-foreground/40 hover:border-ai"
                    }`}
                  >
                    {done && <Check className="h-2.5 w-2.5" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start gap-1.5">
                      <p
                        className={`flex-1 text-[12.5px] leading-snug ${
                          done ? "text-muted-foreground line-through" : "text-foreground"
                        }`}
                      >
                        {t.title}
                      </p>
                      <button
                        onClick={() => onEdit(t)}
                        className="opacity-0 transition-opacity group-hover:opacity-100"
                        aria-label="Edit task"
                      >
                        <Pencil className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                      </button>
                    </div>
                    {t.notes && (
                      <p
                        className={`mt-0.5 line-clamp-2 text-[11px] leading-snug ${
                          done ? "text-muted-foreground/70" : "text-muted-foreground"
                        }`}
                      >
                        {t.notes}
                      </p>
                    )}
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px]">
                      {due && (
                        <span
                          className={`inline-flex items-center gap-1 ${done ? "text-muted-foreground/70" : dueColor(t)}`}
                        >
                          <Clock className="h-2.5 w-2.5" />
                          {due}
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-1.5 py-[1px] font-medium ${avatarTint(
                          assignee.id,
                        )}`}
                        title={`Assigned to ${assignee.name}`}
                      >
                        <span className="text-[9px]">{assignee.initials}</span>
                        <span className="text-[10px]">{assignee.name.split(" ")[0]}</span>
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-1.5 py-[1px] ${source.tint}`}
                        title={`From ${source.label}`}
                      >
                        <SourceIcon className="h-2.5 w-2.5" />
                        <span className="text-[10px] font-medium">{source.label}</span>
                      </span>
                      {done && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-1.5 py-[1px] text-[10px] font-medium text-emerald-600 dark:text-emerald-300">
                          <Check className="h-2.5 w-2.5" /> Completed
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {extra > 0 && (
          <button
            onClick={onViewAll}
            className="mt-2 text-[11.5px] font-medium text-ai hover:underline"
          >
            View all ({ordered.length})
          </button>
        )}
      </PanelCard>
    </div>
  );
}

export function NotesCard({
  notes,
  onCreate,
  onUpdate,
  onDelete,
  onViewAll,
}: {
  notes: CockpitNote[];
  onCreate: (text: string) => void;
  onUpdate: (id: string, text: string) => void;
  onDelete: (id: string) => void;
  onViewAll?: () => void;
}) {
  const [mode, setMode] = useState<
    { kind: "idle" } | { kind: "new" } | { kind: "edit"; id: string }
  >({ kind: "idle" });
  const [draft, setDraft] = useState("");

  const visible = notes.slice(0, 3);
  const extra = notes.length - visible.length;

  const startNew = () => {
    setDraft("");
    setMode({ kind: "new" });
  };
  const startEdit = (n: CockpitNote) => {
    setDraft(n.text);
    setMode({ kind: "edit", id: n.id });
  };
  const cancel = () => {
    setMode({ kind: "idle" });
    setDraft("");
  };
  const save = () => {
    const text = draft.trim();
    if (!text) return cancel();
    if (mode.kind === "new") onCreate(text);
    else if (mode.kind === "edit") onUpdate(mode.id, text);
    cancel();
  };

  const InlineEditor = (
    <div className="rounded-lg border border-ai/40 bg-card p-2">
      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            save();
          } else if (e.key === "Escape") {
            e.preventDefault();
            cancel();
          }
        }}
        rows={2}
        autoFocus
        placeholder="Write a note... (⌘/Ctrl+Enter to save)"
        className="w-full resize-none rounded-md border border-border bg-card px-2 py-1.5 text-[12.5px] text-foreground outline-none placeholder:text-muted-foreground focus:border-ai/40 focus:ring-1 focus:ring-ai/30"
      />
      <div className="mt-1.5 flex items-center justify-between">
        {mode.kind === "edit" ? (
          <button
            onClick={() => {
              onDelete(mode.id);
              cancel();
            }}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-destructive hover:underline"
          >
            <Trash2 className="h-3 w-3" /> Delete
          </button>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-1.5">
          <button
            onClick={cancel}
            className="rounded-md px-2 py-1 text-[11.5px] font-medium text-muted-foreground hover:bg-muted"
          >
            Cancel
          </button>
          <button
            onClick={save}
            disabled={!draft.trim()}
            className="inline-flex items-center gap-1 rounded-md bg-foreground px-2 py-1 text-[11.5px] font-semibold text-background hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Check className="h-3 w-3" /> Save
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="px-3 py-3">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          <FileText className="h-3 w-3" /> Notes
          {notes.length > 0 && (
            <span className="ml-1 text-[11px] font-medium text-muted-foreground normal-case tracking-normal">
              {notes.length}
            </span>
          )}
        </div>
        {mode.kind === "idle" && (
          <button
            onClick={startNew}
            className="inline-flex items-center gap-1 text-[11.5px] font-medium text-ai hover:underline"
          >
            <Plus className="h-3 w-3" /> Add
          </button>
        )}
      </div>
      <PanelCard padding="sm">
        {mode.kind === "new" && <div className="mb-2">{InlineEditor}</div>}

        {visible.length === 0 && mode.kind !== "new" ? (
          <p className="py-1 text-[12px] italic text-muted-foreground">No notes yet</p>
        ) : (
          <ul className="space-y-1.5">
            {visible.map((n) => {
              if (mode.kind === "edit" && mode.id === n.id) {
                return <li key={n.id}>{InlineEditor}</li>;
              }
              const firstLine = n.text.split("\n")[0];
              return (
                <li
                  key={n.id}
                  className="group flex items-start gap-2 rounded-lg px-1.5 py-1.5 hover:bg-muted/40"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] text-foreground">{firstLine}</p>
                    {(n.author || n.createdAt) && (
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {[n.author, n.createdAt].filter(Boolean).join(" · ")}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => startEdit(n)}
                    className="opacity-0 transition-opacity group-hover:opacity-100"
                    aria-label="Edit note"
                  >
                    <Pencil className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {extra > 0 && (
          <button
            onClick={onViewAll}
            className="mt-2 text-[11.5px] font-medium text-ai hover:underline"
          >
            View all ({notes.length})
          </button>
        )}
      </PanelCard>
    </div>
  );
}

// ---------------- Top boxes (Team / Sync / Tasks / Notes) ----------------

function ConnectedIconBar({ children }: { children: ReactNode }) {
  return (
    <div className="flex overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      {children}
    </div>
  );
}

function TopBoxButton({
  icon,
  label,
  count,
  onClick,
  tone = "default",
}: {
  icon: ReactNode;
  label: string;
  count?: number;
  onClick: () => void;
  tone?: "default" | "ai";
}) {
  const active = (count ?? 0) > 0;
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`group relative flex flex-1 items-center justify-center border-r border-border py-3 transition-colors last:border-r-0 ${
        active || tone === "ai"
          ? "text-ai hover:bg-ai-soft"
          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
      }`}
    >
      {icon}
      {count != null && count > 0 && (
        <span className="absolute right-1.5 top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-ai px-1 text-[9px] font-semibold tabular-nums text-white">
          {count}
        </span>
      )}
    </button>
  );
}

function TopBoxSyncButton({ handoffs, onClick }: { handoffs: HandoffTask[]; onClick: () => void }) {
  const now = useHandoffNow(handoffs);
  const urgent = mostUrgent(handoffs, now);
  const count = handoffs.length;

  if (!urgent) {
    return (
      <button
        onClick={onClick}
        title="Sync"
        aria-label="Sync"
        className="group relative flex flex-1 items-center justify-center border-r border-border py-3 text-muted-foreground transition-colors last:border-r-0 hover:bg-muted/50 hover:text-foreground"
      >
        <Handshake className="h-[18px] w-[18px]" />
      </button>
    );
  }

  const band = urgencyBand(urgent.remaining);
  const colors = bandColors(band);
  const progress = Math.min(1, Math.max(0, 1 - urgent.remaining / HANDOFF_SLA_MS));
  const escalated = band === "escalated";

  return (
    <button
      onClick={onClick}
      title="Sync"
      aria-label="Sync"
      className={`group relative flex flex-1 items-center justify-center overflow-hidden border-r border-border py-3 transition-colors last:border-r-0 hover:bg-ai-soft ${
        escalated ? "text-destructive" : colors.icon
      }`}
    >
      <Handshake className="h-[18px] w-[18px]" />
      {count > 0 && (
        <span
          className={`absolute right-1.5 top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-semibold tabular-nums ${colors.pill}`}
        >
          {count}
        </span>
      )}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-muted/40"
      >
        <span
          className={`block h-full transition-all duration-300 ${colors.bar}`}
          style={{ width: `${progress * 100}%` }}
        />
      </span>
    </button>
  );
}
