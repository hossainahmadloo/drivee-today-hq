import { useMemo, useState } from "react";
import { Sparkles, ArrowRight, Users, TrendingUp, Calendar, LayoutGrid, List } from "lucide-react";
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import type { Template } from "@/lib/workflows-data";

const categoryTone: Record<Template["category"], StatusTone> = {
  Inbound: "ai",
  Service: "positive",
  "Win-back": "warning",
  Appointment: "neutral",
  "Trade-in": "neutral",
};

export function TemplateShelf({
  templates,
  onPreview,
  onActivate,
}: {
  templates: Template[];
  onPreview: (id: string) => void;
  onActivate: (id: string) => void;
}) {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [category, setCategory] = useState<string>("All");

  const categories = useMemo(() => {
    const set = new Set<string>();
    templates.forEach((t) => set.add(t.category));
    return ["All", ...Array.from(set)];
  }, [templates]);

  const filtered = useMemo(
    () => (category === "All" ? templates : templates.filter((t) => t.category === category)),
    [templates, category],
  );

  return (
    <Panel
      title="Recommended playbooks"
      icon={<span className="ai-dot" aria-hidden />}
      count={filtered.length}
      action={
        <div className="flex items-center gap-0.5 rounded-md border border-border bg-card p-0.5">
          <button
            onClick={() => setView("grid")}
            aria-label="Grid view"
            className={`inline-flex h-6 w-6 items-center justify-center rounded transition-colors ${
              view === "grid"
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <LayoutGrid className="h-3 w-3" />
          </button>
          <button
            onClick={() => setView("list")}
            aria-label="List view"
            className={`inline-flex h-6 w-6 items-center justify-center rounded transition-colors ${
              view === "list"
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <List className="h-3 w-3" />
          </button>
        </div>
      }
    >
      <div className="flex flex-wrap items-center gap-1 px-1">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
              category === c
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      {view === "list" ? (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="grid grid-cols-[110px_minmax(0,1fr)_180px_180px] items-center gap-3 border-b border-border bg-muted/40 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            <span>Category</span>
            <span>Playbook</span>
            <span>Metrics</span>
            <span className="text-right">Actions</span>
          </div>
          <ul className="divide-y divide-border">
            {filtered.map((t) => (
              <li
                key={t.id}
                className="grid grid-cols-[110px_minmax(0,1fr)_180px_180px] items-center gap-3 px-3 py-2.5 transition-colors hover:bg-muted/40"
              >
                <StatusBadge tone={categoryTone[t.category]}>{t.category}</StatusBadge>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[13px] font-semibold text-foreground">
                      {t.name}
                    </span>
                    {t.recommended && (
                      <StatusBadge tone="ai">
                        <Sparkles className="h-2.5 w-2.5" /> Rec
                      </StatusBadge>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-[11.5px] text-muted-foreground">
                    {t.description}
                  </p>
                </div>
                <div className="flex flex-col text-[11px] text-muted-foreground">
                  <span className="text-success">+{t.replyLift}% reply</span>
                  <span>
                    <span className="num font-semibold text-foreground">{t.steps}</span> steps ·{" "}
                    {t.duration}
                  </span>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => onPreview(t.id)}
                    className="rounded-md border border-border bg-background px-2.5 py-1 text-[11.5px] font-semibold text-foreground hover:bg-muted"
                  >
                    Preview
                  </button>
                  <button
                    onClick={() => onActivate(t.id)}
                    className="inline-flex items-center gap-1 rounded-md bg-foreground px-2.5 py-1 text-[11.5px] font-semibold text-background hover:opacity-90"
                  >
                    Activate <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((t) => (
          <PanelCard
            key={t.id}
            className={`group relative flex flex-col overflow-hidden ${
              t.recommended ? "border-ai/30" : ""
            }`}
          >
            {t.recommended && (
              <StatusBadge tone="ai" className="absolute right-3 top-3">
                <Sparkles className="h-2.5 w-2.5" /> Recommended
              </StatusBadge>
            )}
            <div className="flex items-center gap-1.5">
              <StatusBadge tone={categoryTone[t.category]}>{t.category}</StatusBadge>
            </div>
            <h3 className="mt-2 text-[14px] font-semibold leading-snug text-foreground">
              {t.name}
            </h3>
            <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">
              {t.description}
            </p>

            <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg border border-border/70 bg-muted/30 p-2">
              <Stat
                label="Reply lift"
                value={`+${t.replyLift}%`}
                icon={TrendingUp}
                tone="success"
              />
              <Stat label="Appt lift" value={`+${t.apptLift}%`} icon={Calendar} tone="ai" />
              <Stat
                label="Used by"
                value={`${t.usedBy.toLocaleString()}`}
                icon={Users}
                tone="muted"
              />
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 text-[10.5px] text-muted-foreground">
              <span>
                <span className="num font-semibold text-foreground">{t.steps}</span> steps ·{" "}
                {t.duration}
              </span>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={() => onPreview(t.id)}
                className="flex-1 rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] font-semibold text-foreground transition-colors hover:bg-muted"
              >
                Preview
              </button>
              <button
                onClick={() => onActivate(t.id)}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-md bg-foreground px-2.5 py-1.5 text-[12px] font-semibold text-background transition-opacity hover:opacity-90"
              >
                Activate <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </PanelCard>
        ))}
      </div>
      )}
    </Panel>
  );
}

function Stat({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: "success" | "ai" | "muted";
}) {
  const toneCls =
    tone === "success" ? "text-success" : tone === "ai" ? "text-ai" : "text-foreground";
  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-1 text-[9.5px] font-semibold uppercase tracking-wider text-muted-foreground">
        <Icon className="h-2.5 w-2.5" /> {label}
      </div>
      <div className={`num mt-0.5 text-[13px] font-semibold ${toneCls}`}>{value}</div>
    </div>
  );
}
