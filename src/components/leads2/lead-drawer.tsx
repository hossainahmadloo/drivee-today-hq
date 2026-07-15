import { useEffect, useMemo, useRef, useState } from "react";
import { X, CheckCircle2 } from "lucide-react";
import { LogSaleSheet } from "@/components/sold/log-sale-sheet";
import { AnimatePresence, motion } from "framer-motion";
import {
  ActionCockpit,
  DEALER_INVENTORY,
  defaultAppointmentsFor,
  type ActionCockpitHandle,
  type Appointment,
  type VehicleItem,
} from "@/components/conversations2/action-cockpit";
import { UnifiedDrawer, type UnifiedTab } from "@/components/conversations2/unified-drawer";
import type { CockpitNote } from "@/components/conversations2/action-cockpit";

import { createSeedHandoffs } from "@/components/conversations2/sync-flow";
import type { HandoffTask } from "@/components/conversations2/sync-types";
import type { Lead2 } from "@/lib/leads2-data";
import { useTasks } from "@/components/tasks/tasks-context";
import { toast } from "sonner";

export type Lead2PreStage = "reply" | "confirm-appt" | "handoff" | "re-engage" | null;

export function Lead2Drawer({
  lead,
  preStage: _preStage,
  onClose,
}: {
  lead: Lead2 | null;
  preStage: Lead2PreStage;
  onClose: () => void;
}) {
  const open = !!lead;
  const leadId = lead?.id ?? "";
  const leadName = lead?.customerName ?? "";

  const [vehicles, setVehicles] = useState<VehicleItem[]>([DEALER_INVENTORY[0]]);
  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    leadId ? defaultAppointmentsFor(leadId) : [],
  );
  const [handoffs, setHandoffs] = useState<HandoffTask[]>([]);
  const [unifiedTab, setUnifiedTab] = useState<UnifiedTab | null>(null);
  const [teamUnread, setTeamUnread] = useState(2);
  const [logSaleOpen, setLogSaleOpen] = useState(false);
  const [notes, setNotes] = useState<CockpitNote[]>([]);
  const cockpitRef = useRef<ActionCockpitHandle>(null);

  const parsedVehicle = useMemo(() => {
    if (!lead) return undefined;
    const m = lead.vehicleName.match(/^(\d{4})\s+(\S+)\s+(.*)$/);
    return m
      ? {
          year: Number(m[1]),
          make: m[2],
          model: m[3],
          trim: lead.vehicleTrim,
          condition: "used" as const,
        }
      : {
          year: new Date().getFullYear(),
          make: "",
          model: lead.vehicleName,
          trim: lead.vehicleTrim,
          condition: "used" as const,
        };
  }, [lead]);

  // Re-seed per-lead state when lead changes
  useEffect(() => {
    if (!leadId) return;
    setAppointments(defaultAppointmentsFor(leadId));
    setHandoffs(createSeedHandoffs().filter((h) => h.leadId === leadId));
    setUnifiedTab(null);
  }, [leadId]);

  const activeLeadHandoffs = useMemo(() => handoffs.filter((h) => h.status === "open"), [handoffs]);

  const { tasks } = useTasks();
  const tasksCount = useMemo(
    () => tasks.filter((t) => t.entityId === leadId && t.status !== "cancelled").length,
    [tasks, leadId],
  );

  // ESC closes drawer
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
      {open && lead && (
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
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="fixed right-0 top-0 z-50 flex h-dvh w-[min(560px,100vw)] flex-col border-l border-border bg-card shadow-elevated"
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-foreground">{leadName}</div>
                <div className="truncate text-[11px] text-muted-foreground">
                  {lead.id} · {lead.vehicleName}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setLogSaleOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-success/30 bg-success/10 px-2.5 py-1 text-[11.5px] font-semibold text-success transition-colors hover:bg-success/15"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Mark as sold
                </button>
                <button
                  onClick={onClose}
                  aria-label="Close"
                  className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-hidden">
              <ActionCockpit
                ref={cockpitRef}
                onExecute={() => toast.success("Action executed")}
                leadId={leadId}
                leadName={leadName}
                teamUnread={teamUnread}
                onOpenTab={(tab) => {
                  setUnifiedTab(tab);
                  if (tab === "team-thread") setTeamUnread(0);
                }}
                tasksCount={tasksCount}
                notesCount={0}
                syncCount={activeLeadHandoffs.length}
                activeHandoffs={activeLeadHandoffs}
                onAppointmentEvent={(title, detail) =>
                  toast.success(title, { description: detail })
                }
                vehicles={vehicles}
                setVehicles={setVehicles}
                appointments={appointments}
                setAppointments={setAppointments}
              />
            </div>
          </motion.aside>

          <UnifiedDrawer
            open={unifiedTab !== null}
            activeTab={unifiedTab}
            onTabChange={(tab) => {
              setUnifiedTab(tab);
              if (tab === "team-thread") setTeamUnread(0);
            }}
            onClose={() => setUnifiedTab(null)}
            lead={{
              id: lead.id,
              name: lead.customerName,
              vehicle: lead.vehicleName,
              ownership: "Human Owned",
              stage: "Engaged",
              lastActivity: "just now",
              attention: "none",
              priority: 1,
            }}
            teamUnread={teamUnread}
            handoffs={handoffs}
            onSyncHandoff={(id) =>
              setHandoffs((list) => list.map((h) => (h.id === id ? { ...h, status: "synced" } : h)))
            }
            notes={notes}
            setNotes={setNotes}
            tasksCount={tasksCount}
          />

          <LogSaleSheet
            open={logSaleOpen}
            onOpenChange={setLogSaleOpen}
            prefill={{
              customer: { name: lead.customerName, phone: "", email: "" },
              vehicle: parsedVehicle,
              price: lead.vehiclePrice,
              sourceLeadId: lead.id,
              enteredVia: "auto",
            }}
          />
        </>
      )}
    </AnimatePresence>
  );
}
