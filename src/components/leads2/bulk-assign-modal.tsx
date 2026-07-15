import { Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { distributeRoundRobin, type Lead2, type Salesperson } from "@/lib/leads2-data";

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  unassigned: Lead2[];
  onConfirm: (assignments: { lead: Lead2; salesperson: Salesperson }[]) => void;
};

export function BulkAssignModal({ open, onOpenChange, unassigned, onConfirm }: Props) {
  const distributions = distributeRoundRobin(unassigned);
  const preview = distributions.slice(0, 5);
  const remaining = distributions.length - preview.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">
            Assign all {distributions.length} unassigned leads?
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 text-sm">
          <p className="text-muted-foreground">
            Drivee will distribute them using your current strategy:
          </p>
          <StatusBadge tone="ai">
            <Sparkles className="h-3 w-3" /> Round-robin
          </StatusBadge>

          <div className="rounded-md border border-border bg-muted/30 p-3">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              This will assign:
            </div>
            <ul className="space-y-1.5">
              {preview.map(({ lead, salesperson }) => (
                <li key={lead.id} className="flex items-center justify-between text-sm">
                  <span className="text-foreground">{lead.customerName}</span>
                  <span className="text-muted-foreground">→ {salesperson.name}</span>
                </li>
              ))}
              {remaining > 0 && (
                <li className="text-xs text-muted-foreground">… and {remaining} more</li>
              )}
            </ul>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="sm" onClick={() => onConfirm(distributions)}>
            Assign all →
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
