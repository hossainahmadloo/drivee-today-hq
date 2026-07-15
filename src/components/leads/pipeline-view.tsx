import { useState } from "react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  closestCorners,
  type DragEndEvent,
  type DragStartEvent,
  useDroppable,
  useDraggable,
} from "@dnd-kit/core";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import type { Lead, LeadStatus } from "@/lib/leads-data";
import { Panel } from "@/components/ui/panel";
import { ScorePill } from "./score-pill";

const STAGES: LeadStatus[] = ["New", "Working", "Appt set", "Negotiating", "Sold"];

const stageTone: Record<LeadStatus, string> = {
  New: "bg-muted-foreground/40",
  Working: "bg-ai",
  "Appt set": "bg-warning",
  Showed: "bg-success",
  Negotiating: "bg-ai",
  Sold: "bg-success",
  Lost: "bg-muted-foreground/30",
};

export function PipelineView({
  leads,
  onSelect,
}: {
  leads: Lead[];
  onSelect: (id: string) => void;
}) {
  // Local stage overrides — drag/drop doesn't mutate the source dataset
  const [overrides, setOverrides] = useState<Record<string, LeadStatus>>({});
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const stageOf = (l: Lead) => overrides[l.id] ?? l.status;
  const byStage = (stage: LeadStatus) =>
    leads.filter((l) => stageOf(l) === stage).sort((a, b) => b.score - a.score);

  const activeLead = activeId ? (leads.find((l) => l.id === activeId) ?? null) : null;

  function handleDragStart(e: DragStartEvent) {
    setActiveId(String(e.active.id));
  }
  function handleDragEnd(e: DragEndEvent) {
    setActiveId(null);
    const overId = e.over?.id;
    if (!overId) return;
    const targetStage = String(overId) as LeadStatus;
    if (!STAGES.includes(targetStage)) return;
    setOverrides((prev) => ({ ...prev, [String(e.active.id)]: targetStage }));
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="-mx-1 overflow-x-auto px-1 xl:overflow-visible">
        <div className="grid min-w-[1200px] grid-cols-5 gap-3 xl:min-w-0">
          {STAGES.map((stage) => (
            <Column
              key={stage}
              stage={stage}
              leads={byStage(stage)}
              onSelect={onSelect}
              activeId={activeId}
            />
          ))}
        </div>
      </div>

      <DragOverlay dropAnimation={{ duration: 160, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }}>
        {activeLead ? (
          <div className="rotate-1 cursor-grabbing">
            <PipelineCard lead={activeLead} onSelect={() => {}} dragging />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );

  function Column({
    stage,
    leads,
    onSelect,
    activeId,
  }: {
    stage: LeadStatus;
    leads: Lead[];
    onSelect: (id: string) => void;
    activeId: string | null;
  }) {
    const { setNodeRef, isOver } = useDroppable({ id: stage });
    return (
      <Panel
        ref={setNodeRef}
        title={stage}
        count={leads.length}
        icon={<span className={`h-1.5 w-1.5 rounded-full ${stageTone[stage]}`} />}
        className={`flex flex-col transition-colors ${isOver ? "border-ai/40 bg-ai-soft/40" : ""}`}
      >
        <div className="flex flex-1 flex-col gap-1.5">
          <AnimatePresence initial={false}>
            {leads.map((l) => (
              <DraggableCard
                key={l.id}
                lead={l}
                onSelect={onSelect}
                isDragging={activeId === l.id}
              />
            ))}
          </AnimatePresence>
          {leads.length === 0 && (
            <div className="rounded-lg border border-dashed border-border py-6 text-center text-[11px] text-muted-foreground">
              Drop here
            </div>
          )}
          <button className="mt-1 inline-flex items-center justify-center gap-1 rounded-lg border border-dashed border-border py-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground">
            <Plus className="h-3 w-3" /> Add
          </button>
        </div>
      </Panel>
    );
  }
}

function DraggableCard({
  lead,
  onSelect,
  isDragging,
}: {
  lead: Lead;
  onSelect: (id: string) => void;
  isDragging: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id: lead.id });
  const style: React.CSSProperties = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : {};
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: isDragging ? 0.35 : 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
    >
      <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
        <PipelineCard lead={lead} onSelect={onSelect} />
      </div>
    </motion.div>
  );
}

function PipelineCard({
  lead,
  onSelect,
  dragging,
}: {
  lead: Lead;
  onSelect: (id: string) => void;
  dragging?: boolean;
}) {
  return (
    <button
      onClick={() => onSelect(lead.id)}
      className={`group w-full rounded-lg border bg-card p-2.5 text-left transition-all ${
        dragging
          ? "border-ai/45 shadow-elevated"
          : "border-border hover:-translate-y-px hover:border-foreground/15 hover:shadow-soft"
      }`}
    >
      <div className="flex items-start gap-2">
        <ScorePill score={lead.score} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[12.5px] font-semibold text-foreground">
              {lead.customer}
            </span>
            {lead.unread ? (
              <span className="rounded-full bg-ai px-1 py-px text-[9.5px] font-semibold text-ai-foreground">
                {lead.unread}
              </span>
            ) : null}
          </div>
          <div className="mt-0.5 truncate text-[11px] text-muted-foreground">{lead.vehicle}</div>
          <div className="mt-1 flex items-center justify-between text-[10.5px] text-muted-foreground">
            <span className="truncate">{lead.rep}</span>
            <span className="shrink-0">{lead.lastActivityRel}</span>
          </div>
        </div>
      </div>
    </button>
  );
}
