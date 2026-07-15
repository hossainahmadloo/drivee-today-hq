import { useState, type ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  recommendSalesperson,
  salespeople as ALL_SALESPEOPLE,
  type Lead2,
  type Salesperson,
} from "@/lib/leads2-data";

type Props = {
  lead: Lead2;
  trigger: ReactNode;
  onAssign: (lead: Lead2, sp: Salesperson) => void;
};

export function AssignPopover({ lead, trigger, onAssign }: Props) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<Salesperson | null>(null);

  const { salesperson: rec, reason } = recommendSalesperson(lead);
  const others = ALL_SALESPEOPLE.filter((sp) => sp.id !== rec.id);
  const isReassign = !!lead.assignedSalespersonId;
  const fromName = lead.assignedSalespersonName ?? null;

  const choose = (sp: Salesperson) => {
    setOpen(false);
    setPending(sp);
  };

  const confirm = () => {
    if (pending) onAssign(lead, pending);
    setPending(null);
  };

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild onClick={(e) => e.stopPropagation()}>
          {trigger}
        </PopoverTrigger>
        <PopoverContent align="start" className="w-80 p-3" onClick={(e) => e.stopPropagation()}>
          <div className="mb-2 border-b border-border/60 pb-2 text-sm font-semibold text-foreground">
            {isReassign ? "Reassign" : "Assign"} {lead.customerName}
          </div>

          <div className="mb-3 rounded-lg border border-ai/30 bg-ai-soft p-3">
            <div className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-ai">
              <Sparkles className="h-3 w-3" /> Drivee recommends
            </div>
            <div className="mb-0.5 text-sm font-semibold text-foreground">{rec.name}</div>
            <div className="mb-2 text-[11px] text-muted-foreground">{reason}</div>
            <button
              onClick={() => choose(rec)}
              className="rounded-md bg-ai px-3 py-1.5 text-xs font-medium text-ai-foreground transition hover:bg-ai/90"
            >
              Assign to {rec.name.split(" ")[0]} →
            </button>
          </div>

          {others.length > 0 && (
            <div className="space-y-0.5">
              {others.map((sp) => (
                <button
                  key={sp.id}
                  onClick={() => choose(sp)}
                  className="flex w-full items-center justify-between rounded-md px-2 py-2 text-sm text-foreground transition hover:bg-accent"
                >
                  <span>{sp.name}</span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {sp.leadCount} leads
                  </span>
                </button>
              ))}
            </div>
          )}
        </PopoverContent>
      </Popover>

      <Dialog open={!!pending} onOpenChange={(v) => !v && setPending(null)}>
        <DialogContent className="sm:max-w-md">
          {pending && (
            <>
              <DialogHeader>
                <DialogTitle className="text-base">
                  {isReassign ? `Move ${lead.customerName}?` : `Assign ${lead.customerName}?`}
                </DialogTitle>
              </DialogHeader>

              {isReassign ? (
                <div className="space-y-3 text-sm text-foreground">
                  <div className="rounded-md border border-border bg-muted/40 p-3">
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      From
                    </div>
                    <div className="font-medium">{fromName}</div>
                    <div className="my-1 text-center text-muted-foreground">↓</div>
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      To
                    </div>
                    <div className="font-medium">{pending.name}</div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {pending.name} will see the full conversation history. {fromName} will lose
                    access to this lead.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 text-sm text-foreground">
                  <p>
                    {lead.customerName} will be assigned to{" "}
                    <span className="font-medium">{pending.name}</span>.
                  </p>
                  <p className="text-muted-foreground">
                    {pending.name} will receive the lead immediately and can start working it.
                  </p>
                </div>
              )}

              <DialogFooter>
                <Button variant="ghost" size="sm" onClick={() => setPending(null)}>
                  Cancel
                </Button>
                <Button size="sm" onClick={confirm}>
                  {isReassign ? "Move lead →" : "Assign →"}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
