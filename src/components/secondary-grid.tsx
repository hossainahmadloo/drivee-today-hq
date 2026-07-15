import { useState } from "react";
import { Calendar, Clock, ArrowRight, Trophy, AlertTriangle, ChevronDown } from "lucide-react";
import { appointments, followUps, wins, slipping } from "@/lib/mock-data";

function CompactCard({
  title,
  count,
  icon: Icon,
  children,
}: {
  title: string;
  count?: number | string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-card shadow-soft">
      <div className="flex items-center justify-between border-b border-border px-3.5 py-2">
        <div className="flex items-center gap-2">
          <Icon className="h-3.5 w-3.5 text-muted-foreground" />
          <h3 className="text-[12.5px] font-semibold tracking-tight text-foreground">{title}</h3>
          {count !== undefined && (
            <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
              {count}
            </span>
          )}
        </div>
        <button className="text-[11px] font-medium text-muted-foreground hover:text-foreground">
          View all
        </button>
      </div>
      <div className="p-2">{children}</div>
    </section>
  );
}

// Urgency cue derived from the note copy
function urgencyFor(note: string): { label: string; cls: string } {
  const n = note.toLowerCase();
  if (n.includes("week") || n.match(/\b([4-9]|\d{2,})\s*day/)) {
    return { label: "Stale", cls: "bg-destructive/12 text-destructive" };
  }
  if (n.includes("3 days") || n.includes("2 days")) {
    return { label: "Overdue", cls: "bg-warning/15 text-warning" };
  }
  return { label: "Due today", cls: "bg-muted text-muted-foreground" };
}

export function SecondaryGrid() {
  const appts = appointments.slice(0, 4);
  const fups = followUps.slice(0, 4);
  const winsTop = wins.slice(0, 4);
  const slipTop = slipping.slice(0, 4);

  return (
    <div className="flex flex-col gap-4">
      <CompactCard title="Today's appointments" count={appointments.length} icon={Calendar}>
        <ul className="divide-y divide-border/60">
          {appts.map((a) => (
            <li
              key={a.time}
              className="flex items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-muted"
            >
              <span className="num w-14 shrink-0 text-[11.5px] font-semibold tabular-nums text-foreground">
                {a.time}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12.5px] font-medium leading-tight text-foreground">
                  {a.customer}
                </div>
                <div className="truncate text-[10.5px] leading-tight text-muted-foreground">
                  {a.vehicle}
                </div>
              </div>
              <span
                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                  a.status === "confirmed"
                    ? "bg-success/12 text-success"
                    : "bg-warning/15 text-warning"
                }`}
              >
                {a.status === "confirmed" ? "Confirmed" : "Confirm"}
              </span>
            </li>
          ))}
        </ul>
      </CompactCard>

      <CompactCard title="Follow-ups due" count={followUps.length} icon={Clock}>
        <ul className="divide-y divide-border/60">
          {fups.map((f) => {
            const u = urgencyFor(f.note);
            return (
              <li
                key={f.name}
                className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-muted"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[12.5px] font-medium leading-tight text-foreground">
                      {f.name}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide ${u.cls}`}
                    >
                      {u.label}
                    </span>
                  </div>
                  <div className="truncate text-[10.5px] leading-tight text-muted-foreground">
                    {f.vehicle} · {f.note}
                  </div>
                </div>
                <button className="shrink-0 rounded-md border border-border bg-card px-2 py-1 text-[11px] font-medium text-foreground hover:bg-muted">
                  Reach out
                </button>
              </li>
            );
          })}
        </ul>
      </CompactCard>

      <CompactCard title="Slipping leads" count={slipping.length} icon={AlertTriangle}>
        <ul className="divide-y divide-border/60">
          {slipTop.map((s) => (
            <li
              key={s.name}
              className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-muted"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-warning/15 text-[10.5px] font-semibold text-warning">
                {s.days}d
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12.5px] font-medium leading-tight text-foreground">
                  {s.name}
                </div>
                <div className="truncate text-[10.5px] leading-tight text-muted-foreground">
                  {s.vehicle} · {s.reason}
                </div>
              </div>
              <button className="shrink-0 text-muted-foreground hover:text-ai">
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      </CompactCard>

      <WinsFeedCollapsed wins={winsTop} total={wins.length} />
    </div>
  );
}

function WinsFeedCollapsed({
  wins,
  total,
}: {
  wins: { rep: string; action: string; customer: string; vehicle: string; time: string }[];
  total: number;
}) {
  const [open, setOpen] = useState(true);
  return (
    <section className="rounded-xl border border-border bg-card shadow-soft">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 px-3.5 py-2 text-left transition hover:bg-muted/40"
      >
        <Trophy className="h-3.5 w-3.5 text-muted-foreground" />
        <h3 className="text-[12.5px] font-semibold tracking-tight text-foreground">Wins feed</h3>
        <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
          {total}
        </span>
        <ChevronDown
          className={`ml-auto h-3.5 w-3.5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <ul className="divide-y divide-border/60 p-2 pt-0">
          {wins.map((w, i) => (
            <li key={i} className="flex items-center gap-2.5 rounded-md px-2 py-2 hover:bg-muted">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success/15 text-[10px] font-semibold text-success">
                {w.rep[0]}
              </span>
              <p className="min-w-0 flex-1 truncate text-[12px] leading-tight text-foreground">
                <span className="font-semibold">{w.rep}</span>{" "}
                <span className="text-muted-foreground">{w.action}</span>{" "}
                <span className="font-medium">{w.customer}</span>{" "}
                <span className="text-muted-foreground">· {w.vehicle}</span>
              </p>
              <span className="num shrink-0 text-[10px] text-muted-foreground">{w.time}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
