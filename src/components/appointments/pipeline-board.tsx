import type { Appointment, ApptStage } from "@/lib/appointments-data";
import { stageOrder, stageDescriptions } from "@/lib/appointments-data";
import { AppointmentCard } from "./appointment-card";
import { Panel, PanelCard } from "@/components/ui/panel";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { useState } from "react";

export function PipelineBoard({
  appts,
  onSelect,
  onIntervene,
  onMove,
}: {
  appts: Appointment[];
  onSelect: (id: string) => void;
  onIntervene: (id: string) => void;
  onMove?: (id: string, stage: ApptStage) => void;
}) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<ApptStage | null>(null);
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3 xl:grid-cols-6">
      {stageOrder.map((stage) => {
        const list = appts.filter((a) => a.stage === stage);
        const isAtRisk = stage === "At Risk";
        const isNoShow = stage === "No-Show";
        const isOver = overStage === stage && dragId !== null;
        return (
          <Panel
            key={stage}
            title={stage}
            count={list.length}
            icon={
              isAtRisk ? (
                <AlertTriangle className="h-3.5 w-3.5 text-destructive" />
              ) : isNoShow ? (
                <RotateCcw className="h-3.5 w-3.5 text-warning" />
              ) : undefined
            }
            onDragOver={(e) => {
              if (!dragId) return;
              e.preventDefault();
              if (overStage !== stage) setOverStage(stage);
            }}
            onDragLeave={() => {
              if (overStage === stage) setOverStage(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (dragId && onMove) onMove(dragId, stage);
              setDragId(null);
              setOverStage(null);
            }}
            className={`min-w-0 transition-colors ${
              isOver ? "bg-ai-soft/20 ring-2 ring-inset ring-ai/40" : ""
            }`}
          >
            <p className="truncate px-1 text-[10.5px] text-muted-foreground">
              {stageDescriptions[stage]}
            </p>
            {list.map((a) => (
              <div
                key={a.id}
                draggable
                onDragStart={(e) => {
                  setDragId(a.id);
                  e.dataTransfer.effectAllowed = "move";
                }}
                onDragEnd={() => {
                  setDragId(null);
                  setOverStage(null);
                }}
                className={dragId === a.id ? "opacity-40" : ""}
              >
                <AppointmentCard appt={a} onSelect={onSelect} onIntervene={onIntervene} />
              </div>
            ))}
            {list.length === 0 && (
              <PanelCard className="border-dashed p-4 text-center text-[11px] text-muted-foreground">
                No appointments in this stage.
              </PanelCard>
            )}
          </Panel>
        );
      })}
    </div>
  );
}
