import { Mail, MessageSquare, TrendingUp, Users, Sparkles } from "lucide-react";
import { PanelCard } from "@/components/ui/panel";
import type { Campaign } from "./campaign-data";

export function CampaignSidePanel({
  campaigns,
  selected,
}: {
  campaigns: Campaign[];
  selected: Campaign | null;
}) {
  const running = campaigns.filter((c) => c.status === "running").length;
  const scheduled = campaigns.filter((c) => c.status === "scheduled").length;
  const completed = campaigns.filter((c) => c.status === "completed").length;

  const totalContacts = campaigns.reduce(
    (sum, c) => sum + (c.sms?.totalContacts ?? 0) + (c.email?.totalContacts ?? 0),
    0,
  );
  const totalResponses = campaigns.reduce(
    (sum, c) => sum + (c.sms?.leadResponses ?? 0) + (c.email?.leadResponses ?? 0),
    0,
  );
  const totalAppts = campaigns.reduce(
    (sum, c) => sum + (c.sms?.appointments ?? 0) + (c.email?.appointments ?? 0),
    0,
  );

  return (
    <aside className="hidden h-full w-[300px] shrink-0 flex-col gap-4 border-l border-panel-border bg-panel p-4 lg:flex">
      {/* Credits */}
      <section>
        <div className="mb-2 text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Credits
        </div>
        <div className="space-y-2">
          <CreditRow
            icon={<Mail className="h-3.5 w-3.5 text-ai" />}
            label="Email"
            value="2,560"
            tone="ai"
          />
          <CreditRow
            icon={<MessageSquare className="h-3.5 w-3.5 text-success" />}
            label="Text"
            value="696"
            tone="success"
          />
        </div>
      </section>

      {/* Pipeline */}
      <section>
        <div className="mb-2 text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Pipeline
        </div>
        <div className="grid grid-cols-3 gap-2">
          <PipeTile label="Running" value={running} tone="ai" />
          <PipeTile label="Scheduled" value={scheduled} tone="warning" />
          <PipeTile label="Completed" value={completed} tone="muted" />
        </div>
      </section>

      {/* Totals */}
      <section>
        <div className="mb-2 text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          All-time
        </div>
        <PanelCard padding="sm" className="space-y-1.5 p-1.5">
          <StatRow icon={Users} label="Contacts reached" value={totalContacts} />
          <StatRow icon={TrendingUp} label="Replies" value={totalResponses} />
          <StatRow icon={Sparkles} label="Appointments booked" value={totalAppts} />
        </PanelCard>
      </section>

      {/* Selected snapshot */}
      {selected && (
        <section className="mt-auto">
          <div className="mb-2 text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            In view
          </div>
          <PanelCard padding="sm" className="p-3">
            <div className="truncate text-[13px] font-medium text-foreground">{selected.name}</div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Mini
                label="Contacts"
                value={(selected.sms?.totalContacts ?? 0) + (selected.email?.totalContacts ?? 0)}
              />
              <Mini
                label="Replies"
                value={(selected.sms?.leadResponses ?? 0) + (selected.email?.leadResponses ?? 0)}
              />
            </div>
          </PanelCard>
        </section>
      )}
    </aside>
  );
}

function CreditRow({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: "ai" | "success";
}) {
  return (
    <PanelCard padding="sm" className="flex items-center justify-between px-3 py-2">
      <div className="flex items-center gap-2">
        <div
          className={`flex h-7 w-7 items-center justify-center rounded-md ${tone === "ai" ? "bg-ai-soft" : "bg-success/10"}`}
        >
          {icon}
        </div>
        <span className="text-[12px] text-muted-foreground">{label}</span>
      </div>
      <span
        className={`num text-[15px] font-semibold ${tone === "ai" ? "text-ai" : "text-success"}`}
      >
        {value}
      </span>
    </PanelCard>
  );
}

function PipeTile({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "ai" | "warning" | "muted";
}) {
  const cls =
    tone === "ai" ? "text-ai" : tone === "warning" ? "text-warning" : "text-muted-foreground";
  return (
    <PanelCard padding="sm" className="px-2 py-2 text-center">
      <div className={`num text-[18px] font-semibold leading-none ${cls}`}>{value}</div>
      <div className="mt-1 text-[11px] text-muted-foreground">{label}</div>
    </PanelCard>
  );
}

function StatRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Users;
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center justify-between rounded-md px-2 py-1.5 text-[12px] hover:bg-muted/40">
      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
        <Icon className="h-3 w-3" /> {label}
      </span>
      <span className="num font-semibold text-foreground">{value}</span>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md bg-muted px-2 py-1.5">
      <div className="num text-[14px] font-semibold text-foreground">{value}</div>
      <div className="text-[11px] text-muted-foreground">{label}</div>
    </div>
  );
}
