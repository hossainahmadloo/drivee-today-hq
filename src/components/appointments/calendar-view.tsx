import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Appointment, ApptStage } from "@/lib/appointments-data";
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { ShowProbability } from "./show-probability";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const stageDot: Record<ApptStage, string> = {
  "Not confirmed": "bg-muted-foreground/60",
  Confirmed: "bg-success",
  "At Risk": "bg-destructive",
  Showed: "bg-ai",
  "No-Show": "bg-warning",
};

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isToday(d: Date) {
  return isSameDay(d, new Date());
}

function dateForOffset(offset: number) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d;
}

export function CalendarView({
  appts,
  onSelect,
}: {
  appts: Appointment[];
  onSelect: (id: string) => void;
}) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);
  const [cursor, setCursor] = useState<Date>(today);
  const [selectedDate, setSelectedDate] = useState<Date>(today);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startPad = firstDay.getDay();
    const days: (Date | null)[] = [];
    for (let i = 0; i < startPad; i++) days.push(null);
    for (let d = 1; d <= lastDay.getDate(); d++) days.push(new Date(year, month, d));
    while (days.length % 7 !== 0) days.push(null);
    return days;
  }, [year, month]);

  const aptsByDay = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    appts.forEach((a) => {
      const d = dateForOffset(a.dayOffset);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(a);
    });
    return map;
  }, [appts]);

  const selectedKey = `${selectedDate.getFullYear()}-${selectedDate.getMonth()}-${selectedDate.getDate()}`;
  const selectedAppts = (aptsByDay.get(selectedKey) ?? [])
    .slice()
    .sort((a, b) => a.time.localeCompare(b.time));

  const prevMonth = () => setCursor(new Date(year, month - 1, 1));
  const nextMonth = () => setCursor(new Date(year, month + 1, 1));
  const goToday = () => {
    setCursor(today);
    setSelectedDate(today);
  };

  const dateLabel = selectedDate.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_340px]">
      {/* Month grid */}
      <Panel
        title={`${MONTH_NAMES[month]} ${year}`}
        className="self-start"
        action={
          <>
            <button
              onClick={goToday}
              className="rounded-md border border-border bg-card px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              Today
            </button>
            <button
              onClick={prevMonth}
              className="rounded-full border border-border bg-card p-1 shadow-sm hover:bg-muted"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={nextMonth}
              className="rounded-full border border-border bg-card p-1 shadow-sm hover:bg-muted"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        }
      >
        <PanelCard className="grid grid-cols-7 overflow-hidden p-0">
          {DAY_NAMES.map((d) => (
            <div
              key={d}
              className="border-b border-border py-2 text-center text-[10.5px] font-medium uppercase tracking-wide text-muted-foreground"
            >
              {d}
            </div>
          ))}

          {calendarDays.map((day, i) => {
            if (!day)
              return (
                <div
                  key={`pad-${i}`}
                  className="min-h-[96px] border-b border-r border-border bg-muted/20 last:border-r-0"
                />
              );
            const key = `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`;
            const dayApts = aptsByDay.get(key) ?? [];
            const isSelected = isSameDay(day, selectedDate);
            const todayCell = isToday(day);
            const visible = dayApts.slice(0, 2);
            const extra = dayApts.length - visible.length;
            const atRisk = dayApts.filter((a) => a.stage === "At Risk").length;
            const isLastCol = (i + 1) % 7 === 0;

            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedDate(day)}
                className={`group relative min-h-[104px] border-b border-border p-1.5 pt-6 text-left align-top transition-all hover:z-20 hover:shadow-lg hover:ring-1 hover:ring-ai/30 ${
                  isLastCol ? "" : "border-r"
                } ${isSelected ? "bg-ai-soft/40" : "bg-card hover:bg-card"}`}
              >
                <span
                  className={`num absolute left-1.5 top-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[11px] font-semibold ${
                    todayCell
                      ? "bg-foreground text-background"
                      : isSelected
                        ? "text-foreground"
                        : "text-foreground/80"
                  }`}
                >
                  {day.getDate()}
                </span>
                {atRisk > 0 && (
                  <StatusBadge
                    tone="critical"
                    className="absolute right-1.5 top-1 gap-0.5 px-1 py-px text-[9.5px]"
                  >
                    <AlertTriangle className="h-2 w-2" />
                    {atRisk}
                  </StatusBadge>
                )}
                <div className="space-y-0.5 overflow-hidden transition-all duration-[375ms] ease-out max-h-[72px] group-hover:max-h-[480px]">
                  {dayApts.length === 0 ? (
                    <div className="overflow-hidden transition-all duration-[375ms] ease-out max-h-0 opacity-0 group-hover:max-h-10 group-hover:opacity-100">
                      <span className="block pl-1 text-[10px] text-muted-foreground/70">
                        No events
                      </span>
                    </div>
                  ) : (
                    <>
                      {dayApts.map((apt, idx) => (
                        <div
                          key={apt.id}
                          className={cn(
                            "overflow-hidden transition-all duration-[375ms] ease-out",
                            idx >= 2 && "max-h-0 opacity-0 group-hover:max-h-14 group-hover:opacity-100"
                          )}
                        >
                          <AppointmentChip apt={apt} onSelect={onSelect} />
                        </div>
                      ))}
                      {extra > 0 && (
                        <div className="overflow-hidden transition-all duration-[375ms] ease-out max-h-5 opacity-100 group-hover:max-h-0 group-hover:opacity-0">
                          <span className="block pl-1 text-[10px] font-medium text-muted-foreground">
                            +{extra} more
                          </span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </PanelCard>
      </Panel>

      {/* Side panel — combined status + schedule */}
      <div className="space-y-3">
        <Panel title={dateLabel}>
          <p className="num px-1 text-[11px] text-muted-foreground">
            {selectedAppts.length} appointment{selectedAppts.length === 1 ? "" : "s"}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(["Confirmed", "Not confirmed", "At Risk", "Showed"] as ApptStage[]).map((stage) => {
              const count = selectedAppts.filter((a) => a.stage === stage).length;
              return (
                <PanelCard key={stage} className="flex items-center gap-2 px-2.5 py-2">
                  <span className={`h-2 w-2 rounded-full ${stageDot[stage]}`} />
                  <div className="min-w-0">
                    <p className="num text-[15px] font-semibold leading-none text-foreground">
                      {count}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-muted-foreground">{stage}</p>
                  </div>
                </PanelCard>
              );
            })}
          </div>

          <div className="mt-3">
            <p className="mb-1.5 px-1 text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
              Schedule
            </p>
            <PanelCard className="max-h-[460px] divide-y divide-border/60 overflow-y-auto p-0">
              {selectedAppts.length === 0 && (
                <div className="px-4 py-8 text-center text-[12px] text-muted-foreground">
                  No appointments this day
                </div>
              )}
              {selectedAppts.map((apt) => (
                <button
                  key={apt.id}
                  onClick={() => onSelect(apt.id)}
                  className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted/40"
                >
                  <div className="flex w-12 shrink-0 flex-col items-end">
                    <span className="num text-[11px] font-semibold text-foreground">
                      {apt.time.replace(/\s?(AM|PM)/, "")}
                    </span>
                    <span className="text-[9.5px] font-medium text-muted-foreground">
                      {apt.time.includes("PM") ? "PM" : "AM"}
                    </span>
                  </div>
                  <span
                    className={`h-8 w-[2px] shrink-0 rounded-full ${stageDot[apt.stage]}`}
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-[12.5px] font-semibold text-foreground">
                        {apt.customer}
                      </span>
                      {apt.priority === "high" && (
                        <StatusBadge tone="ai" className="shrink-0 px-1 py-px text-[9px]">
                          Hot
                        </StatusBadge>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {apt.purpose} · {apt.vehicle}
                    </p>
                  </div>
                  <ShowProbability value={apt.showProbability} size="sm" />
                </button>
              ))}
            </PanelCard>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function AppointmentChip({
  apt,
  onSelect,
}: {
  apt: Appointment;
  onSelect: (id: string) => void;
}) {
  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onSelect(apt.id);
      }}
      className="flex items-center gap-1 truncate rounded-md border border-border/70 bg-background px-1.5 py-0.5 text-[10px] font-medium text-foreground/85 shadow-[0_1px_0_rgba(0,0,0,0.02)] transition-colors hover:border-ai/40 hover:bg-ai-soft/50"
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${stageDot[apt.stage]}`} />
      <span className="num truncate text-muted-foreground">{apt.time}</span>
      <span className="truncate">{apt.customer.split(" ")[0]}</span>
    </div>
  );
}
