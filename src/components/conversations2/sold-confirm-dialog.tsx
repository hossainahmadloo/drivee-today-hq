import { useEffect, useState } from "react";
import { Car } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import type { VehicleItem } from "./action-cockpit";

export function SoldConfirmDialog({
  open,
  vehicles,
  leadFirstName,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  vehicles: VehicleItem[];
  leadFirstName: string;
  onConfirm: (vehicleId: string, sendReview: boolean) => void;
  onCancel: () => void;
}) {
  const single = vehicles.length === 1;
  const empty = vehicles.length === 0;
  const [vehicleId, setVehicleId] = useState<string>(single ? vehicles[0].id : "");
  const [sendReview, setSendReview] = useState(true);

  useEffect(() => {
    if (open) {
      setVehicleId(single ? vehicles[0].id : "");
      setSendReview(true);
    }
  }, [open, single, vehicles]);

  const canConfirm = !empty && !!vehicleId;

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) onCancel();
      }}
    >
      <DialogContent className="w-[440px] p-6">
        <DialogHeader>
          <DialogTitle>Mark as sold</DialogTitle>
        </DialogHeader>

        <div className="mt-2 space-y-5">
          {empty && (
            <div className="flex items-center gap-2.5 rounded-md border border-dashed border-border p-3 text-[12px] text-muted-foreground">
              <Car className="h-4 w-4" />
              Add a vehicle of interest first.
            </div>
          )}

          {single && (
            <div className="rounded-md border border-border bg-muted/30 p-3">
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
                Selling
              </p>
              <p className="mt-1 text-[13px] font-medium text-foreground">{vehicles[0].name}</p>
              <p className="text-[11px] text-muted-foreground">#{vehicles[0].stock}</p>
            </div>
          )}

          {vehicles.length > 1 && (
            <div>
              <p className="mb-2 text-[12px] font-medium text-foreground">
                Which vehicle was sold?
              </p>
              <RadioGroup value={vehicleId} onValueChange={setVehicleId} className="gap-2">
                {vehicles.map((v) => (
                  <label
                    key={v.id}
                    htmlFor={`sold-v-${v.id}`}
                    className="flex h-12 cursor-pointer items-center gap-3 rounded-md border border-border bg-background px-3 hover:bg-muted/40"
                  >
                    <RadioGroupItem id={`sold-v-${v.id}`} value={v.id} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-foreground">{v.name}</p>
                      <p className="truncate text-[11px] text-muted-foreground">#{v.stock}</p>
                    </div>
                  </label>
                ))}
              </RadioGroup>
            </div>
          )}

          {!empty && (
            <div className="flex items-start gap-2.5 rounded-md border border-border p-3">
              <Checkbox
                id="send-review"
                checked={sendReview}
                onCheckedChange={(c) => setSendReview(c === true)}
                className="mt-0.5"
              />
              <div className="min-w-0">
                <Label
                  htmlFor="send-review"
                  className="cursor-pointer text-[13px] font-medium text-foreground"
                >
                  Send Review Request
                </Label>
                <p className="mt-0.5 text-[11.5px] leading-snug text-muted-foreground">
                  A review request will be sent to {leadFirstName} asking them to share their
                  experience with this vehicle.
                </p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="mt-2 gap-2 sm:gap-2">
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            disabled={!canConfirm}
            onClick={() => canConfirm && onConfirm(vehicleId, sendReview)}
          >
            Confirm sale
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
