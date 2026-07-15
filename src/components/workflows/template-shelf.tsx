import { Sparkles, ArrowRight, Users, TrendingUp, Calendar } from "lucide-react";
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
  return (
    <Panel
      title="Drivee · Recommended playbooks"
      icon={<span className="ai-dot" aria-hidden />}
      count={templates.length}
      action={
        <button className="text-[11.5px] font-medium text-muted-foreground hover:text-foreground">
          Browse all templates →
        </button>
      }
    >
      <h2 className="px-1 text-[13px] font-semibold tracking-tight text-foreground">
        Best-practice workflows ready to deploy
      </h2>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {templates.map((t) => (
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
