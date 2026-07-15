import { useState } from "react";
import { toast } from "sonner";
import { HelpCircle, Plus, Trash2, CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PanelCard } from "@/components/ui/panel";
import { SettingsSection } from "../settings-section";

type Holiday = {
  id: string;
  name: string;
  date: string;
  closedAllDay: boolean;
  from?: string;
  to?: string;
};

const HOURS = Array.from(
  { length: 12 },
  (_, i) => `${(i + 1).toString().padStart(2, "0")}:00 ${i + 1 < 12 ? "Am" : "Pm"}`,
);

export function AddHolidayBody() {
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [closedAllDay, setClosedAllDay] = useState(true);
  const [from, setFrom] = useState("09:00 Am");
  const [to, setTo] = useState("05:00 Pm");

  const reset = () => {
    setName("");
    setDate("");
    setClosedAllDay(true);
    setFrom("09:00 Am");
    setTo("05:00 Pm");
  };

  const onAdd = () => {
    if (!name || !date) {
      toast.error("Holiday name and date are required");
      return;
    }
    setHolidays((h) => [
      ...h,
      {
        id: crypto.randomUUID(),
        name,
        date,
        closedAllDay,
        from: closedAllDay ? undefined : from,
        to: closedAllDay ? undefined : to,
      },
    ]);
    toast.success("Holiday added");
    setOpen(false);
    reset();
  };

  const hasHolidays = holidays.length > 0;

  return (
    <>
      {hasHolidays ? (
        <div className="space-y-3">
          <div className="flex justify-end">
            <Button onClick={() => setOpen(true)} className="gap-1.5">
              <Plus className="h-4 w-4" /> Add Holiday
            </Button>
          </div>
          {holidays.map((h) => (
            <PanelCard key={h.id} className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-foreground">{h.name}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">
                  {h.date} · {h.closedAllDay ? "Closed all day" : `${h.from} – ${h.to}`}
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setHolidays((s) => s.filter((x) => x.id !== h.id))}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </PanelCard>
          ))}
        </div>
      ) : (
        <PanelCard className="p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-ai-soft text-ai">
            <CalendarPlus className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-foreground">No Holidays Added Yet.</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            You haven't added any holiday dates. Once you do, they'll appear here.
          </p>
          <div className="mx-auto mt-5 max-w-sm rounded-xl border border-border bg-muted/40 p-4 text-left text-xs text-muted-foreground">
            <div>1. Add holiday dates.</div>
            <div>2. Set hours and settings.</div>
            <div>3. Save changes.</div>
          </div>
          <Button onClick={() => setOpen(true)} className="mt-5 gap-1.5">
            <Plus className="h-4 w-4" /> Add Holiday
          </Button>
        </PanelCard>
      )}

      <Dialog
        open={open}
        onOpenChange={(v) => {
          setOpen(v);
          if (!v) reset();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Holiday</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">Holiday Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Thanksgiving"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">Date</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <label className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2">
              <span className="text-sm text-foreground">Closed all day</span>
              <Switch checked={closedAllDay} onCheckedChange={setClosedAllDay} />
            </label>
            {!closedAllDay && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">From</Label>
                  <Select value={from} onValueChange={setFrom}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {HOURS.map((h) => (
                        <SelectItem key={h} value={h}>
                          {h}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">To</Label>
                  <Select value={to} onValueChange={setTo}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {HOURS.map((h) => (
                        <SelectItem key={h} value={h}>
                          {h}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={onAdd}>Save Holiday</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function AddHolidayPage() {
  return (
    <SettingsSection
      title="Add Holidays"
      description="Set dates when your dealership is closed or operating on special hours."
      titleAdornment={<HelpCircle className="h-4 w-4 text-muted-foreground" />}
    >
      <AddHolidayBody />
    </SettingsSection>
  );
}
