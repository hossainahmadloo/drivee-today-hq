import { useMemo, useState, type ReactNode } from "react";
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
import { repList, type Lead } from "@/lib/leads-data";

type Props = {
  lead: Lead;
  currentRep: string | null;
  trigger: ReactNode;
  loadByRep: Record<string, number>;
  onAssign: (lead: Lead, rep: string) => void;
};

function recommend(lead: Lead, loadByRep: Record<string, number>) {
  // Match by vehicle make first, else lowest load
  const make = lead.vehicle.split(" ")[1] ?? "";
  const specialists: Record<string, string[]> = {
    "Sarah Allen": ["Toyota", "Honda"],
    "Marcus Webb": ["Ford", "Chevy"],
    "Jamal Reed": ["Tesla", "Chevy"],
    "Priya Singh": ["Honda", "Toyota"],
    "Tony Russo": ["Toyota"],
  };
  const match = repList.find((r) => specialists[r]?.includes(make));
  if (match)
    return { rep: match, reason: `Specializes in ${make} buyers · ${loadByRep[match] ?? 0} leads` };
  const sorted = [...repList].sort((a, b) => (loadByRep[a] ?? 0) - (loadByRep[b] ?? 0));
  return { rep: sorted[0], reason: `Lowest load · ${loadByRep[sorted[0]] ?? 0} leads` };
}

export function RepAssignPopover({ lead, currentRep, trigger, loadByRep, onAssign }: Props) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<string | null>(null);

  const { rep: rec, reason } = useMemo(() => recommend(lead, loadByRep), [lead, loadByRep]);
  const others = repList.filter((r) => r !== rec);
  const isReassign = !!currentRep;

  const choose = (rep: string) => {
    setOpen(false);
    setPending(rep);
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
            {isReassign ? "Reassign" : "Assign"} {lead.customer}
          </div>

          <div className="mb-3 rounded-lg border border-ai/25 bg-ai-soft p-3">
            <div className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-ai">
              <Sparkles className="h-3 w-3" /> Drivee recommends
            </div>
            <div className="mb-0.5 text-sm font-semibold text-foreground">{rec}</div>
            <div className="mb-2 text-[11px] text-muted-foreground">{reason}</div>
            <button
              onClick={() => choose(rec)}
              className="rounded-md bg-ai px-3 py-1.5 text-xs font-medium text-ai-foreground transition hover:opacity-90"
            >
              Assign to {rec.split(" ")[0]} →
            </button>
          </div>

          <div className="space-y-0.5">
            {others.map((r) => (
              <button
                key={r}
                onClick={() => choose(r)}
                className="flex w-full items-center justify-between rounded-md px-2 py-2 text-sm text-foreground transition hover:bg-accent"
              >
                <span>{r}</span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {loadByRep[r] ?? 0} leads
                </span>
              </button>
            ))}
          </div>
        </PopoverContent>
      </Popover>

      <Dialog open={!!pending} onOpenChange={(v) => !v && setPending(null)}>
        <DialogContent className="sm:max-w-md">
          {pending && (
            <>
              <DialogHeader>
                <DialogTitle className="text-base">
                  {isReassign ? `Move ${lead.customer}?` : `Assign ${lead.customer}?`}
                </DialogTitle>
              </DialogHeader>

              {isReassign ? (
                <div className="space-y-3 text-sm text-foreground">
                  <div className="rounded-md border border-border bg-muted/40 p-3">
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      From
                    </div>
                    <div className="font-medium">{currentRep}</div>
                    <div className="my-1 text-center text-muted-foreground">↓</div>
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      To
                    </div>
                    <div className="font-medium">{pending}</div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {pending} will see the full conversation history. {currentRep} will lose access
                    to this lead.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 text-sm text-foreground">
                  <p>
                    {lead.customer} will be assigned to{" "}
                    <span className="font-medium">{pending}</span>.
                  </p>
                  <p className="text-muted-foreground">
                    {pending} will receive the lead immediately and can start working it.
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
