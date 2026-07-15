import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  LeadQueue,
  mockLeads,
  type LeadQualifiers,
  type OwnershipState,
  type FunnelStage,
} from "@/components/conversations2/lead-queue";
import {
  ConversationWorkspace,
  type ThreadMessage,
  type ReplyRef,
  type MediaItem,
} from "@/components/conversations2/conversation-thread";
import {
  ActionCockpit,
  DEALER_INVENTORY,
  defaultAppointmentsFor,
  type ActionCockpitHandle,
  type Appointment,
  type VehicleItem,
} from "@/components/conversations2/action-cockpit";
import { UnifiedDrawer, type UnifiedTab } from "@/components/conversations2/unified-drawer";
import { LogSaleSheet } from "@/components/sold/log-sale-sheet";
import type { CockpitNote } from "@/components/conversations2/action-cockpit";
import { useTasks } from "@/components/tasks/tasks-context";
import {
  initialFilterState,
  matchesFilters,
  type FilterState,
} from "@/components/conversations2/filter-rail";

import { HANDOFF_SLA_MS, type HandoffTask } from "@/components/conversations2/sync-types";
import { createSeedHandoffs } from "@/components/conversations2/sync-flow";
import { useSidebar } from "@/components/ui/sidebar";
import { toast } from "sonner";

export const Route = createFileRoute("/conversations2")({
  head: () => ({
    meta: [
      { title: "Conversations · Drivee" },
      {
        name: "description",
        content:
          "Calm, AI-native conversation workspace for dealership sales reps — prioritized by what the lead needs next.",
      },
    ],
  }),
  component: Conversations2Page,
});

const baseThread: ThreadMessage[] = [
  {
    id: "m1",
    role: "customer",
    text: "Hey — still interested in the Sprinter 2500. Can we move my Monday visit to later in the week?",
    time: "9:14 AM",
    date: "Mon, Mar 31",
  },
  {
    id: "m2",
    role: "ai",
    text: "Absolutely, Bradford. I have Tuesday 11 AM or Wednesday 2 PM open with the Sprinter pulled up front. Which works better?",
    time: "9:14 AM",
    date: "Mon, Mar 31",
    confidence: 96,
  },
  {
    id: "m3",
    role: "customer",
    text: "Tuesday 11 works. Also — what's the out-the-door on it with my trade?",
    time: "9:16 AM",
    date: "Mon, Mar 31",
  },
  {
    id: "m4",
    role: "ai",
    text: "Locked in Tuesday 11 AM. I'll have a full OTD breakdown ready when you arrive — want me to text it ahead so you can review?",
    time: "9:16 AM",
    date: "Mon, Mar 31",
    confidence: 91,
  },
  {
    id: "m5",
    role: "system",
    text: "",
    eventKind: "appointment",
    eventTitle: "Appointment rescheduled",
    eventDetail: "Monday 3:00 PM → Tuesday 11:00 AM",
    time: "11:42 AM",
    date: "Mon, Mar 31",
  },
  {
    id: "m6",
    role: "customer",
    text: "Yeah send it. Honestly the dealer down the road is at $56,800 OTD on a similar one.",
    time: "9:24 AM",
    date: "Mon, Mar 31",
  },
  {
    id: "m7",
    role: "system",
    text: "",
    eventKind: "handoff",
    eventTitle: "AI handed off",
    eventDetail: "Customer mentioned competitor pricing",
    time: "11:45 AM",
    date: "Mon, Mar 31",
  },
  {
    id: "m8",
    role: "ai",
    text: "Thanks for the heads up. Looping in Sarah from our team — she'll have the full OTD breakdown to you within the hour.",
    time: "9:25 AM",
    date: "Mon, Mar 31",
    confidence: 88,
  },
  {
    id: "m8b",
    role: "system",
    text: "",
    eventKind: "ownership",
    eventTitle: "Ownership changed",
    eventDetail: "AI Owned → Human Owned by Sarah",
    time: "11:44 AM",
    date: "Mon, Mar 31",
  },
  {
    id: "m9",
    role: "human",
    text: "Hey Bradford, Sarah here. Pulling final numbers on the Sprinter with your trade now — back in 10.",
    time: "9:32 AM",
    date: "Mon, Mar 31",
    author: "Sarah Chen",
    replyTo: {
      id: "m6",
      author: "Customer",
      snippet: "Honestly the dealer down the road is at $56,800 OTD on a similar one.",
    },
  },
  {
    id: "m10",
    role: "customer",
    text: "Here are the dings I mentioned — passenger side and bumper.",
    time: "9:33 AM",
    date: "Mon, Mar 31",
    media: [
      {
        id: "seed-img-1",
        type: "image",
        url: "https://images.unsplash.com/photo-1486496572940-2bb2341fdbdf?w=600&q=70",
      },
      {
        id: "seed-img-2",
        type: "image",
        url: "https://images.unsplash.com/photo-1502877338535-766e1452684a?w=600&q=70",
      },
      {
        id: "seed-img-3",
        type: "image",
        url: "https://images.unsplash.com/photo-1493238792000-8113da705763?w=600&q=70",
      },
    ],
  },
  {
    id: "m11",
    role: "customer",
    text: "Appreciate it. Standing by.",
    time: "9:34 AM",
    date: "Mon, Mar 31",
  },
  {
    id: "call-1",
    role: "call",
    text: "",
    time: "9:42 AM",
    date: "Mon, Mar 31",
    callKind: "ai",
    callDirection: "outbound",
    callDuration: 84,
    transcript: [
      {
        speaker: "AI",
        text: "Hi Bradford, this is Drivee calling on behalf of the dealership about your Tuesday 11 AM appointment.",
      },
      { speaker: "Customer", text: "Yeah, that still works for me." },
      {
        speaker: "AI",
        text: "Great — we'll have the Sprinter 2500 pulled up front. Anything you'd like prepped before you arrive?",
      },
      { speaker: "Customer", text: "Just the OTD numbers with my trade." },
      {
        speaker: "AI",
        text: "Already on it. Sarah will have a printed breakdown waiting for you. See you Tuesday.",
      },
    ],
  },
  {
    id: "call-2",
    role: "call",
    text: "",
    time: "10:08 AM",
    date: "Mon, Mar 31",
    author: "Sarah Chen",
    callKind: "human",
    callDirection: "outbound",
    callDuration: 142,
    transcript: [
      {
        speaker: "Rep",
        text: "Hey Bradford, Sarah from the dealership — got a minute to walk through the trade valuation?",
      },
      { speaker: "Customer", text: "Sure, go for it." },
      {
        speaker: "Rep",
        text: "We're at $4,200 on your trade based on the photos. With incentives the OTD lands at $58,420.",
      },
      { speaker: "Customer", text: "And if I put $5k down?" },
      {
        speaker: "Rep",
        text: "Brings the monthly to about $612 over 60 at 6.4 APR. Want me to lock that quote for Tuesday?",
      },
      { speaker: "Customer", text: "Yeah lock it in." },
    ],
  },
  {
    id: "email-1",
    role: "email",
    text: "Hi Bradford,\n\nAttached is the full out-the-door breakdown for the Sprinter 2500 with your trade applied. Numbers are valid through Friday.\n\nLet me know if anything looks off and I'll get it sorted before Tuesday.\n\nThanks,\nSarah",
    time: "Mon 4:12 PM",
    date: "Mon, Mar 31",
    author: "Sarah Chen",
    emailDirection: "outbound",
    emailSubject: "Sprinter 2500 — OTD breakdown attached",
    emailFrom: "sarah@drivee.com",
    emailTo: "bradford@example.com",
    emailAttachments: [
      { name: "Sprinter_OTD_Quote.pdf", size: "184 KB" },
      { name: "Trade_Valuation.pdf", size: "92 KB" },
    ],
  },
  {
    id: "email-2",
    role: "email",
    text: "Sarah,\n\nGot the quote — numbers look right. Quick question on the doc fee, mind walking me through what's included?\n\nAlso, can we add the all-weather floor mats to the deal? Cash add.\n\n— Bradford",
    time: "Mon 6:47 PM",
    date: "Mon, Mar 31",
    emailDirection: "inbound",
    emailSubject: "Re: Sprinter 2500 — OTD breakdown attached",
    emailFrom: "bradford@example.com",
    emailTo: "sarah@drivee.com",
  },
  {
    id: "email-3",
    role: "email",
    text: "Hi Bradford,\n\nGreat questions — the doc fee covers title, registration prep, and dealer processing (itemized on page 2 of the quote). I've added the all-weather mats at cost ($189) to the deal and re-attached the updated OTD.\n\nLooping in Marcus (Finance) so he can have your paperwork queued for Tuesday.\n\nThanks,\nSarah",
    time: "Mon 7:12 PM",
    date: "Mon, Mar 31",
    author: "Sarah Chen",
    emailDirection: "outbound",
    emailSubject: "Re: Sprinter 2500 — OTD breakdown attached",
    emailFrom: "sarah@drivee.com",
    emailTo: "bradford@example.com",
    emailCc: "marcus@drivee.com",
    isReplyAll: true,
    emailAttachments: [{ name: "Sprinter_OTD_Quote_v2.pdf", size: "186 KB" }],
  },
  {
    id: "email-4",
    role: "email",
    text: "Hi Bradford,\n\nJust a quick follow-up — your Tuesday 11 AM appointment is confirmed and the Sprinter 2500 is pulled and prepped up front.\n\nIf anything changes before then, reply to this email and I'll take care of it.\n\nTalk soon,\nDrivee AI Assistant",
    time: "Tue 7:30 AM",
    date: "Tue, Apr 1",
    emailDirection: "outbound",
    emailSubject: "You're confirmed for Tuesday 11 AM",
    emailFrom: "assistant@drivee.com",
    emailTo: "bradford@example.com",
    sentByAi: true,
  },
  {
    id: "email-5",
    role: "email",
    text: "Sarah — one more thing, can you also include the extended warranty options in writing? Want to compare before Tuesday.\n\nThanks for moving fast on this.\n\n— Bradford",
    time: "Tue 8:02 AM",
    date: "Tue, Apr 1",
    emailDirection: "inbound",
    emailSubject: "Re: Sprinter 2500 — OTD breakdown attached",
    emailFrom: "bradford@example.com",
    emailTo: "sarah@drivee.com",
    emailCc: "marcus@drivee.com",
    isReplyAll: true,
  },
  {
    id: "email-6",
    role: "email",
    text: "Hi Bradford,\n\nHere are the three extended warranty tiers available on the Sprinter 2500 — Basic, Plus, and Premier. Coverage details and monthly cost are summarized in the attached one-pager so you can compare side-by-side.\n\nHappy to walk through any of it when you're in tomorrow.\n\n— Drivee AI Assistant",
    time: "Tue 8:04 AM",
    date: "Tue, Apr 1",
    emailDirection: "outbound",
    emailSubject: "Re: Sprinter 2500 — extended warranty options",
    emailFrom: "assistant@drivee.com",
    emailTo: "bradford@example.com",
    sentByAi: true,
    emailAttachments: [{ name: "Warranty_Tiers_Comparison.pdf", size: "78 KB" }],
  },
  // Facebook messages
  {
    id: "fb-1",
    role: "facebook",
    direction: "inbound",
    text: "Saw the Sprinter on your FB page — is it still available?",
    time: "Mon 10:02 AM",
    date: "Mon, Mar 31",
  },
  {
    id: "fb-2",
    role: "facebook",
    direction: "outbound",
    text: "Hi Bradford! Yes, the 2024 Sprinter 2500 is still on the lot. Want me to hold it for a viewing?",
    time: "Mon 10:04 AM",
    date: "Mon, Mar 31",
  },
  {
    id: "fb-3",
    role: "facebook",
    direction: "inbound",
    text: "Yeah please. Tuesday morning works.",
    time: "Mon 10:06 AM",
    date: "Mon, Mar 31",
  },
  // Chat widget messages
  {
    id: "wd-1",
    role: "widget",
    direction: "inbound",
    text: "Hi — does the Sprinter have the high-roof option?",
    time: "Tue 9:48 AM",
    date: "Tue, Apr 1",
  },
  {
    id: "wd-2",
    role: "widget",
    direction: "outbound",
    text: 'Hey Bradford — yes, this trim has the 170" wheelbase with the high-roof. Want me to pull spec sheet?',
    time: "Tue 9:49 AM",
    date: "Tue, Apr 1",
  },
];

function Conversations2Page() {
  const { setOpen } = useSidebar();
  const [selectedId, setSelectedId] = useState("1");
  const lead = useMemo(
    () => mockLeads.find((l) => l.id === selectedId) ?? mockLeads[0],
    [selectedId],
  );

  // Collapse the global app sidebar once when entering this route, restore on leave.
  // setOpen is intentionally omitted from deps — its reference changes whenever the
  // sidebar opens, and re-running the effect would re-close it and prevent the user
  // from manually reopening it.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    setOpen(false);
    return () => setOpen(true);
  }, []);

  const [ownership, setOwnership] = useState<OwnershipState>(lead.ownership);
  const [thread, setThread] = useState<ThreadMessage[]>(baseThread);
  const [composer, setComposer] = useState("");
  const [unifiedTab, setUnifiedTab] = useState<UnifiedTab | null>(null);
  const [teamUnread, setTeamUnread] = useState(3);
  const [handoffs, setHandoffs] = useState<HandoffTask[]>([]);
  // Seed handoffs on client mount so timestamps don't differ between SSR and hydration.
  useEffect(() => {
    setHandoffs(createSeedHandoffs());
  }, []);
  const activeLeadHandoffs = useMemo(
    () => handoffs.filter((h) => h.leadId === lead.id && h.status === "open"),
    [handoffs, lead.id],
  );
  const { tasks: allTasks, addHandoff } = useTasks();
  const tasksCount = useMemo(
    () =>
      allTasks.filter(
        (t) => t.entityId === lead.id && t.status !== "completed" && t.status !== "cancelled",
      ).length,
    [allTasks, lead.id],
  );
  const syncCount = activeLeadHandoffs.length;
  const [notesByLead, setNotesByLead] = useState<Record<string, CockpitNote[]>>({});
  const notes = notesByLead[lead.id] ?? [];
  const setNotes: React.Dispatch<React.SetStateAction<CockpitNote[]>> = (updater) => {
    setNotesByLead((prev) => {
      const current = prev[lead.id] ?? [];
      const next =
        typeof updater === "function"
          ? (updater as (p: CockpitNote[]) => CockpitNote[])(current)
          : updater;
      return { ...prev, [lead.id]: next };
    });
  };
  const notesCount = notes.length;

  const [filters, setFilters] = useState<FilterState>(initialFilterState);
  const [cockpitCollapsed, setCockpitCollapsed] = useState(false);
  const [queueCollapsed, setQueueCollapsed] = useState(false);

  // One-shot escalation toast when a handoff blows past the 30-min SLA.
  const escalatedIdsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      for (const h of handoffs) {
        if (h.status !== "open") continue;
        const remaining = HANDOFF_SLA_MS - (now - h.createdAt);
        if (remaining <= 0 && !escalatedIdsRef.current.has(h.id)) {
          escalatedIdsRef.current.add(h.id);
          toast.error("Handoff escalated to dealer manager", { description: h.title });
        }
      }
    };
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, [handoffs]);

  // Lifted: vehicles, appointments, stage
  const [vehicles, setVehicles] = useState<VehicleItem[]>([DEALER_INVENTORY[0]]);
  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    defaultAppointmentsFor(lead.id),
  );
  const [stage, setStage] = useState<FunnelStage>(lead.stage);
  const [pendingStage, setPendingStage] = useState<FunnelStage | null>(null);
  const [soldDialogOpen, setSoldDialogOpen] = useState(false);
  const [qualifiersByLead, setQualifiersByLead] = useState<Record<string, LeadQualifiers>>(() => {
    const seed: Record<string, LeadQualifiers> = {};
    for (const l of mockLeads) if (l.qualifiers) seed[l.id] = l.qualifiers;
    return seed;
  });
  const currentQualifiers = qualifiersByLead[lead.id] ?? lead.qualifiers;
  const cockpitRef = useRef<ActionCockpitHandle>(null);

  // Reset lead-scoped state when lead changes
  useEffect(() => {
    setVehicles([DEALER_INVENTORY[0]]);
    setAppointments(defaultAppointmentsFor(lead.id));
    setStage(lead.stage);
    setPendingStage(null);
    setSoldDialogOpen(false);
  }, [lead.id, lead.stage]);

  const filteredLeads = useMemo(
    () => mockLeads.filter((l) => matchesFilters(l, filters)),
    [filters],
  );

  // Auto-open team thread when navigated from /teams
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const leadParam = params.get("lead");
    if (leadParam && mockLeads.some((l) => l.id === leadParam)) {
      setSelectedId(leadParam);
      const next = mockLeads.find((l) => l.id === leadParam);
      if (next) setOwnership(next.ownership);
    }
    if (window.location.hash === "#team") {
      setUnifiedTab("team-thread");
      setTeamUnread(0);
    }
  }, []);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    const next = mockLeads.find((l) => l.id === id);
    if (next) setOwnership(next.ownership);
    setThread(baseThread);
  };

  const handleOwnership = (next: OwnershipState) => {
    if (next === ownership) return;
    // "Take over" = dealer-initiated handoff. Create a task so the rep has to
    // explicitly return control to the AI later.
    if (next === "Human Owned" && ownership !== "Human Owned") {
      addHandoff({
        conversationId: `conv-${lead.id}`,
        leadId: lead.id,
        customerName: lead.name,
        customerSubtext: lead.vehicle ?? undefined,
        trigger: "dealer_initiated",
        assignedTo: "sarah",
        createdBy: "sarah",
        title: `${lead.name} — took over conversation`,
      });
      toast.success("You took over. Added to Handoffs.", {
        description: "Return to AI when you're done.",
      });
    }
    setThread((t) => [
      ...t,
      {
        id: `sys-${Date.now()}`,
        role: "system",
        text: "",
        eventKind: next === "Handoff" ? "handoff" : "ownership",
        eventTitle: next === "Handoff" ? "AI handed off" : "Ownership changed",
        eventDetail: `${ownership} → ${next}${next === "Human Owned" ? " by Sarah" : ""}`,
        time: "now",
        date: "Today",
      },
    ]);
    setOwnership(next);
  };

  const handleExecute = () => {
    setThread((t) => [
      ...t,
      {
        id: `ai-${Date.now()}`,
        role: "ai",
        text: "Here's the OTD on the 2024 Sprinter 2500: $58,420 all-in (MSRP $54,900 + tax/fees − $4,200 trade credit). Full line-item PDF on the way — see you Tuesday at 11.",
        time: "now",
        date: "Today",
        confidence: 94,
      },
    ]);
  };

  const handleAppointmentEvent = (title: string, detail: string) => {
    setThread((t) => [
      ...t,
      {
        id: `appt-${Date.now()}`,
        role: "system",
        text: "",
        eventKind: "appointment",
        eventTitle: title,
        eventDetail: detail,
        time: "now",
        date: "Today",
      },
    ]);
  };

  const handleSchedule = (text: string, whenLabel: string) => {
    const id = `sched-${Date.now()}`;
    setThread((t) => [
      ...t,
      {
        id: `sched-evt-${Date.now()}`,
        role: "system",
        text: "",
        eventKind: "scheduled",
        eventTitle: "Message scheduled",
        eventDetail: `for ${whenLabel}`,
        time: "now",
        date: "Today",
      },
      {
        id,
        role: "scheduled",
        text,
        time: "now",
        date: "Today",
        scheduledFor: whenLabel,
      },
    ]);
  };

  const handleCancelScheduled = (id: string) => {
    setThread((t) => [
      ...t.filter((m) => m.id !== id),
      {
        id: `sched-cancel-${Date.now()}`,
        role: "system",
        text: "",
        eventKind: "scheduled",
        eventTitle: "Scheduled message cancelled",
        time: "now",
        date: "Today",
      },
    ]);
  };

  const handleRemoveScheduled = (id: string) => {
    // Silent removal (used when editing — re-scheduling will add a fresh event)
    setThread((t) => t.filter((m) => m.id !== id));
  };

  const handleSend = (text: string, replyTo?: ReplyRef, media?: MediaItem[]) => {
    setThread((t) => [
      ...t,
      {
        id: `human-${Date.now()}`,
        role: "human",
        text,
        time: "now",
        date: "Today",
        author: "Sarah Chen",
        replyTo,
        media,
      },
    ]);
  };

  const logStageEvent = (title: string, detail?: string) => {
    setThread((t) => [
      ...t,
      {
        id: `stage-${Date.now()}`,
        role: "system",
        text: "",
        eventKind: "status",
        eventTitle: title,
        eventDetail: detail,
        time: "now",
        date: "Today",
      },
    ]);
  };

  const commitStage = (next: FunnelStage, extra?: string) => {
    const prev = stage;
    setStage(next);
    setPendingStage(null);
    logStageEvent("Stage changed", `${prev} → ${next}${extra ? ` (${extra})` : ""}`);
  };

  const handleStageChange = (next: FunnelStage) => {
    if (next === stage) return;
    if (next === "Appt") {
      const hasUpcoming = appointments.some((a) => !a.past && a.status !== "Cancelled");
      if (hasUpcoming) commitStage(next);
      else {
        setPendingStage("Appt");
        cockpitRef.current?.openCreateAppointment();
      }
      return;
    }
    if (next === "Sold") {
      setPendingStage("Sold");
      setSoldDialogOpen(true);
      return;
    }
    // TODO: confirm when moving away from Sold
    commitStage(next);
  };

  const handleApptCreatedFromCockpit = () => {
    if (pendingStage === "Appt") commitStage("Appt");
  };

  const handleApptCancel = () => {
    if (pendingStage === "Appt") setPendingStage(null);
  };

  const handleSoldSaved = () => {
    const first = vehicles[0];
    commitStage("Sold", first ? `vehicle: ${first.name}` : undefined);
    setSoldDialogOpen(false);
    if (pendingStage === "Sold") setPendingStage(null);
  };

  const handleSoldCancel = () => {
    setSoldDialogOpen(false);
    if (pendingStage === "Sold") setPendingStage(null);
  };

  // Wrap handleAppointmentEvent to detect creation
  const wrappedAppointmentEvent = (title: string, detail: string) => {
    handleAppointmentEvent(title, detail);
    if (title === "Appointment scheduled") handleApptCreatedFromCockpit();
  };

  return (
    <div className="relative h-[calc(100dvh-3.5rem)] w-full overflow-hidden bg-background">
      <div className="flex h-full min-h-0">
        <LeadQueue
          selectedId={selectedId}
          onSelect={handleSelect}
          leads={filteredLeads}
          filters={filters}
          setFilters={setFilters}
          collapsed={queueCollapsed}
          onToggleCollapsed={() => setQueueCollapsed((v) => !v)}
        />
        <ConversationWorkspace
          lead={lead}
          messages={thread}
          ownership={ownership}
          onOwnershipChange={handleOwnership}
          composer={composer}
          setComposer={setComposer}
          activeLeadHandoffs={activeLeadHandoffs}
          onOpenTasks={() => setUnifiedTab("sync")}
          onSchedule={handleSchedule}
          onCancelScheduled={handleCancelScheduled}
          onRemoveScheduled={handleRemoveScheduled}
          onSend={handleSend}
          stage={stage}
          onStageChange={handleStageChange}
          qualifiers={currentQualifiers}
          onQualifiersChange={(next) => {
            setQualifiersByLead((prev) => ({ ...prev, [lead.id]: next }));
            toast.success("Qualifiers updated");
          }}
        />
        <ActionCockpit
          onExecute={handleExecute}
          leadId={lead.id}
          leadName={lead.name}
          teamUnread={teamUnread}
          collapsed={cockpitCollapsed}
          onToggleCollapsed={() => setCockpitCollapsed((v) => !v)}
          onOpenTab={(tab) => {
            setUnifiedTab(tab);
            if (tab === "team-thread") setTeamUnread(0);
          }}
          tasksCount={tasksCount}
          notesCount={notesCount}
          syncCount={syncCount}
          activeHandoffs={activeLeadHandoffs}
          onAppointmentEvent={handleAppointmentEvent}
          vehicles={vehicles}
          setVehicles={setVehicles}
          appointments={appointments}
          setAppointments={setAppointments}
          ref={cockpitRef}
        />
      </div>
      <UnifiedDrawer
        open={unifiedTab !== null}
        activeTab={unifiedTab}
        onTabChange={(tab) => {
          setUnifiedTab(tab);
          if (tab === "team-thread") setTeamUnread(0);
        }}
        onClose={() => setUnifiedTab(null)}
        lead={lead}
        teamUnread={teamUnread}
        handoffs={handoffs.filter((h) => h.leadId === lead.id)}
        onSyncHandoff={(id) =>
          setHandoffs((prev) => prev.map((h) => (h.id === id ? { ...h, status: "synced" } : h)))
        }
        onDeleteHandoff={(id) => setHandoffs((prev) => prev.filter((h) => h.id !== id))}
        onAddHandoff={(h) => setHandoffs((prev) => [h, ...prev])}
        notes={notes}
        setNotes={setNotes}
        tasksCount={tasksCount}
      />

      <LogSaleSheet
        open={pendingStage === "Sold"}
        onOpenChange={(o) => {
          if (!o) handleSoldCancel();
        }}
        prefill={{
          customer: { name: lead.name, phone: "", email: "" },
          vehicle: vehicles[0]
            ? {
                year: vehicles[0].year,
                make: vehicles[0].make,
                model: vehicles[0].model,
                trim: vehicles[0].trim,
                vin: vehicles[0].vin,
                stock: vehicles[0].stock,
                condition: "used",
              }
            : undefined,
          price: vehicles[0]?.price,
          sourceLeadId: lead.id,
          enteredVia: "auto",
        }}
        onSaved={handleSoldSaved}
      />
    </div>
  );
}
