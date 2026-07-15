import { Calendar, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { upNextAppointments } from "@/lib/today2-data";

export function UpNext() {
  return (
    <aside className="rounded-2xl border border-border bg-card p-4">
      <div className="mb-3 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-purple-600" />
            <h2 className="text-lg font-semibold">Up Next</h2>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {upNextAppointments.length} appointments today
          </p>
        </div>
        <Link
          to="/appointments"
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          View all <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="space-y-3">
        {upNextAppointments.map((a) => (
          <Link
            key={a.time}
            to="/appointments"
            className="block rounded-xl border border-border/60 bg-card p-3 transition-all hover:-translate-y-0.5 hover:bg-muted/40"
          >
            <div className="flex items-center gap-3">
              <div className="font-mono text-xs text-muted-foreground">{a.time}</div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{a.customer}</div>
                <div className="truncate text-xs text-muted-foreground">{a.vehicle}</div>
              </div>
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  a.status === "confirmed"
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                    : "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                }`}
              >
                {a.status === "confirmed" ? "Confirmed" : "Confirm"}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </aside>
  );
}
