import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export type LeadQualifiers = {
  financeApp: boolean;
  location: "in-state" | "out-of-state";
  credit: "good" | "bad" | "unknown";
  downPayment: number;
  tradeIn: boolean;
};

export const DEFAULT_QUALIFIERS: LeadQualifiers = {
  financeApp: false,
  location: "in-state",
  credit: "unknown",
  downPayment: 0,
  tradeIn: false,
};

export function QualifiersDialog({
  open,
  onOpenChange,
  value,
  leadName,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: LeadQualifiers;
  leadName: string;
  onSave: (next: LeadQualifiers) => void;
}) {
  const [draft, setDraft] = useState<LeadQualifiers>(value);

  useEffect(() => {
    if (open) setDraft(value);
  }, [open, value]);

  const update = <K extends keyof LeadQualifiers>(k: K, v: LeadQualifiers[K]) =>
    setDraft((d) => ({ ...d, [k]: v }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit qualifiers</DialogTitle>
          <DialogDescription>{leadName}</DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Finance app */}
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Finance app submitted</Label>
              <p className="text-[11px] text-muted-foreground">
                Customer completed an online credit app.
              </p>
            </div>
            <Switch checked={draft.financeApp} onCheckedChange={(v) => update("financeApp", v)} />
          </div>

          {/* Location */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Location</Label>
            <ToggleGroup
              type="single"
              value={draft.location}
              onValueChange={(v) => v && update("location", v as LeadQualifiers["location"])}
              className="justify-start"
            >
              <ToggleGroupItem value="in-state" className="text-xs">
                In state
              </ToggleGroupItem>
              <ToggleGroupItem value="out-of-state" className="text-xs">
                Out of state
              </ToggleGroupItem>
            </ToggleGroup>
          </div>

          {/* Credit */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Credit</Label>
            <ToggleGroup
              type="single"
              value={draft.credit}
              onValueChange={(v) => v && update("credit", v as LeadQualifiers["credit"])}
              className="justify-start"
            >
              <ToggleGroupItem value="good" className="text-xs">
                Good
              </ToggleGroupItem>
              <ToggleGroupItem value="bad" className="text-xs">
                Bad
              </ToggleGroupItem>
              <ToggleGroupItem value="unknown" className="text-xs">
                Unknown
              </ToggleGroupItem>
            </ToggleGroup>
          </div>

          {/* Down payment */}
          <div className="space-y-1.5">
            <Label htmlFor="qual-down" className="text-sm font-medium">
              Down payment
            </Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                $
              </span>
              <Input
                id="qual-down"
                type="number"
                min={0}
                step={100}
                value={draft.downPayment || ""}
                onChange={(e) => update("downPayment", Math.max(0, Number(e.target.value) || 0))}
                placeholder="0"
                className="pl-7"
              />
            </div>
          </div>

          {/* Trade-in */}
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Has trade-in</Label>
              <p className="text-[11px] text-muted-foreground">
                Customer is bringing a vehicle to trade.
              </p>
            </div>
            <Switch checked={draft.tradeIn} onCheckedChange={(v) => update("tradeIn", v)} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={() => onSave(draft)}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function formatDownPayment(n: number): string {
  if (!n) return "No down payment";
  if (n >= 1000)
    return `$${(n / 1000).toLocaleString(undefined, { maximumFractionDigits: 1 })}k down`;
  return `$${n.toLocaleString()} down`;
}
