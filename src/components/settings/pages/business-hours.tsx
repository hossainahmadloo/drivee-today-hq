import { useState } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PanelCard } from "@/components/ui/panel";
import { SettingsSection } from "../settings-section";
import { SettingsSaveBar } from "../save-bar";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;
type Day = (typeof DAYS)[number];

type DayHours = {
  fromHour: string;
  fromMeridiem: "Am" | "Pm";
  toHour: string;
  toMeridiem: "Am" | "Pm";
  appointmentOnly: boolean;
  closed: boolean;
};

const HOURS = Array.from({ length: 12 }, (_, i) => {
  const h = i + 1;
  return `${h.toString().padStart(2, "0")}:00`;
});

const defaults: Record<Day, DayHours> = {
  Monday: {
    fromHour: "10:00",
    fromMeridiem: "Am",
    toHour: "07:00",
    toMeridiem: "Pm",
    appointmentOnly: false,
    closed: false,
  },
  Tuesday: {
    fromHour: "10:00",
    fromMeridiem: "Am",
    toHour: "07:00",
    toMeridiem: "Pm",
    appointmentOnly: false,
    closed: false,
  },
  Wednesday: {
    fromHour: "10:00",
    fromMeridiem: "Am",
    toHour: "07:00",
    toMeridiem: "Pm",
    appointmentOnly: false,
    closed: false,
  },
  Thursday: {
    fromHour: "10:00",
    fromMeridiem: "Am",
    toHour: "07:00",
    toMeridiem: "Pm",
    appointmentOnly: false,
    closed: false,
  },
  Friday: {
    fromHour: "10:00",
    fromMeridiem: "Am",
    toHour: "06:00",
    toMeridiem: "Pm",
    appointmentOnly: false,
    closed: false,
  },
  Saturday: {
    fromHour: "10:00",
    fromMeridiem: "Am",
    toHour: "06:00",
    toMeridiem: "Pm",
    appointmentOnly: false,
    closed: false,
  },
  Sunday: {
    fromHour: "10:00",
    fromMeridiem: "Am",
    toHour: "06:00",
    toMeridiem: "Pm",
    appointmentOnly: false,
    closed: true,
  },
};

function summary(h: DayHours) {
  if (h.closed) return "closed";
  return `${h.fromHour} ${h.fromMeridiem} – ${h.toHour} ${h.toMeridiem}`;
}

export function BusinessHoursBody() {
  const [hours, setHours] = useState<Record<Day, DayHours>>(defaults);

  const update = (day: Day, patch: Partial<DayHours>) =>
    setHours((s) => ({ ...s, [day]: { ...s[day], ...patch } }));

  return (
    <div className="space-y-3">
      {DAYS.map((day) => {
        const h = hours[day];
        const disabled = h.closed;
        return (
          <PanelCard key={day}>
            <div className="grid items-center gap-4 lg:grid-cols-[180px_1fr_auto]">
              <div className="rounded-lg border border-border bg-muted/30 px-3 py-2">
                <div className="text-sm font-semibold text-foreground">{day}</div>
                <div className={`text-xs ${disabled ? "text-muted-foreground" : "text-ai"}`}>
                  {summary(h)}
                </div>
              </div>

              <div className="flex flex-wrap items-end gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">From</Label>
                  <div className="flex gap-2">
                    <Select
                      value={h.fromHour}
                      onValueChange={(v) => update(day, { fromHour: v })}
                      disabled={disabled}
                    >
                      <SelectTrigger className="w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {HOURS.map((hr) => (
                          <SelectItem key={hr} value={hr}>
                            {hr}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select
                      value={h.fromMeridiem}
                      onValueChange={(v) => update(day, { fromMeridiem: v as "Am" | "Pm" })}
                      disabled={disabled}
                    >
                      <SelectTrigger className="w-20">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Am">Am</SelectItem>
                        <SelectItem value="Pm">Pm</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">To</Label>
                  <div className="flex gap-2">
                    <Select
                      value={h.toHour}
                      onValueChange={(v) => update(day, { toHour: v })}
                      disabled={disabled}
                    >
                      <SelectTrigger className="w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {HOURS.map((hr) => (
                          <SelectItem key={hr} value={hr}>
                            {hr}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select
                      value={h.toMeridiem}
                      onValueChange={(v) => update(day, { toMeridiem: v as "Am" | "Pm" })}
                      disabled={disabled}
                    >
                      <SelectTrigger className="w-20">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Am">Am</SelectItem>
                        <SelectItem value="Pm">Pm</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-5">
                <label className="flex items-center gap-2">
                  <Switch
                    checked={h.appointmentOnly}
                    onCheckedChange={(v) => update(day, { appointmentOnly: v })}
                    disabled={disabled}
                  />
                  <span className="text-xs text-muted-foreground">Appointment Only</span>
                </label>
                <label className="flex items-center gap-2">
                  <Switch checked={h.closed} onCheckedChange={(v) => update(day, { closed: v })} />
                  <span className="text-xs text-muted-foreground">Closed</span>
                </label>
              </div>
            </div>
          </PanelCard>
        );
      })}
    </div>
  );
}

export function BusinessHoursPage() {
  return (
    <SettingsSection title="Hours of Operations">
      <BusinessHoursBody />
      <SettingsSaveBar
        className="justify-center pt-6"
        onSave={() => toast.success("Changes saved")}
      />
    </SettingsSection>
  );
}
