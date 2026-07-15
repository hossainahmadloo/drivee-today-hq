import { Sparkles } from "lucide-react";

export function MockCRM() {
  return (
    <div className="flex h-full flex-col bg-muted/40 text-muted-foreground">
      {/* Top bar */}
      <div className="flex shrink-0 items-center justify-between border-b border-border bg-card/60 px-5 py-3">
        <div className="flex items-center gap-6">
          <div className="text-sm font-semibold text-foreground/70">AutoHub CRM</div>
          <nav className="flex items-center gap-4 text-xs">
            {["Leads", "Inventory", "Deals", "Reports"].map((n, i) => (
              <span key={n} className={i === 0 ? "text-foreground/70" : "text-muted-foreground/70"}>
                {n}
              </span>
            ))}
          </nav>
        </div>
        <div className="h-6 w-6 rounded-full bg-muted-foreground/20" />
      </div>

      {/* Breadcrumb */}
      <div className="shrink-0 border-b border-border bg-background/40 px-5 py-2 text-2xs text-muted-foreground/70">
        Leads &nbsp;/&nbsp; Marcus Reyes
      </div>

      {/* Body */}
      <div className="flex-1 overflow-hidden p-5">
        <div className="mx-auto grid h-full max-w-4xl grid-cols-3 gap-4">
          {/* Lead card */}
          <div className="col-span-2 space-y-4">
            <div className="rounded-lg border border-border bg-card/70 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-lg font-semibold text-foreground/80">Marcus Reyes</div>
                  <div className="mt-0.5 text-xs text-muted-foreground/80">
                    (802) 555-0148 · marcus.r@email.com
                  </div>
                </div>
                {/* Drivee trigger pill — active */}
                <div className="inline-flex items-center gap-1.5 rounded-full bg-ai px-2.5 py-1 text-2xs font-semibold uppercase tracking-wider text-ai-foreground shadow-sm">
                  <span className="grid h-4 w-4 place-items-center rounded-full bg-ai-foreground/20 text-[10px] font-bold">
                    D
                  </span>
                  Drivee
                  <Sparkles className="h-2.5 w-2.5" />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-xs">
                <Field label="Source" value="Facebook Marketplace" />
                <Field label="Vehicle interest" value="2019 Chevy Silverado LT" />
                <Field label="Assigned rep" value="Jamie Chen" />
                <Field label="Created" value="6 days ago" />
              </div>
            </div>

            {/* Activity */}
            <SectionBlock title="Activity" rows={4} />
            <SectionBlock title="Notes" rows={2} />
          </div>

          {/* Side rail */}
          <div className="space-y-4">
            <SectionBlock title="Tasks" rows={3} />
            <SectionBlock title="Documents" rows={2} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-2xs uppercase tracking-wider text-muted-foreground/60">{label}</div>
      <div className="mt-0.5 text-foreground/75">{value}</div>
    </div>
  );
}

function SectionBlock({ title, rows }: { title: string; rows: number }) {
  return (
    <div className="rounded-lg border border-border bg-card/50 p-4">
      <div className="mb-3 text-2xs font-semibold uppercase tracking-wider text-muted-foreground/70">
        {title}
      </div>
      <div className="space-y-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-muted-foreground/20" />
            <div
              className="h-2 rounded bg-muted-foreground/15"
              style={{ width: `${55 + ((i * 13) % 35)}%` }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
