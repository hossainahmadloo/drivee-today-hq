import {
  Mail,
  MessageSquare,
  Users,
  Send,
  CheckCircle2,
  Reply,
  Calendar as CalendarIcon,
  Eye,
  Edit3,
  Copy,
  Sparkles,
} from "lucide-react";
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import type { Campaign, CampaignChannelStats, CampaignStatus } from "./campaign-data";

const STATUS_TONE: Record<CampaignStatus, StatusTone> = {
  completed: "positive",
  running: "ai",
  scheduled: "warning",
};

export function CampaignDetailPane({
  campaign,
  onEdit,
}: {
  campaign: Campaign | null;
  onEdit?: (c: Campaign) => void;
}) {
  if (!campaign) {
    return (
      <div className="flex h-full flex-1 items-center justify-center bg-background">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <Sparkles className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="text-sm font-medium text-foreground">Select a campaign</div>
          <p className="mt-1 text-xs text-muted-foreground">
            Pick one from the list to see performance and audience.
          </p>
        </div>
      </div>
    );
  }

  const channels: Array<{ key: "sms" | "email"; label: string; stats: CampaignChannelStats }> = [];
  if (campaign.sms) channels.push({ key: "sms", label: "SMS", stats: campaign.sms });
  if (campaign.email) channels.push({ key: "email", label: "Email", stats: campaign.email });

  const isScheduled = campaign.status === "scheduled";

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex shrink-0 items-center gap-1">
            {campaign.kind !== "email" && (
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-success/10">
                <MessageSquare className="h-3.5 w-3.5 text-success" />
              </div>
            )}
            {campaign.kind !== "sms" && (
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-ai-soft">
                <Mail className="h-3.5 w-3.5 text-ai" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-[15px] font-semibold tracking-tight">{campaign.name}</h2>
              <StatusBadge tone={STATUS_TONE[campaign.status]}>{campaign.status}</StatusBadge>
            </div>
            <p className="mt-0.5 text-[11.5px] text-muted-foreground">
              Created {campaign.createdAt}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-2.5 text-[12px] text-foreground hover:bg-muted/60">
            <Copy className="h-3.5 w-3.5" /> Duplicate
          </button>
          <button
            onClick={() => isScheduled && onEdit?.(campaign)}
            disabled={!isScheduled}
            title={
              isScheduled ? "Edit scheduled campaign" : "Only scheduled campaigns can be edited"
            }
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-2.5 text-[12px] text-foreground transition-colors hover:bg-muted/60 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <Edit3 className="h-3.5 w-3.5" /> Edit
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
        <div className="space-y-5">
          {channels.map((ch) => (
            <ChannelBlock key={ch.key} label={ch.label} stats={ch.stats} />
          ))}
        </div>
      </div>
    </div>
  );
}

function ChannelBlock({ label, stats }: { label: string; stats: CampaignChannelStats }) {
  const metrics = [
    { icon: Users, label: "Total Contacts", value: stats.totalContacts, tone: "ai" as const },
    { icon: Send, label: "Credits Used", value: stats.creditsUsed, tone: "success" as const },
    { icon: Send, label: "Sent", value: stats.sent, tone: "ai" as const },
    {
      icon: CheckCircle2,
      label: "Deliver Rate",
      value: `${stats.deliverRate}%`,
      tone: "success" as const,
    },
  ];
  return (
    <Panel
      title={label}
      icon={
        label === "SMS" ? (
          <MessageSquare className="h-3.5 w-3.5 text-success" />
        ) : (
          <Mail className="h-3.5 w-3.5 text-ai" />
        )
      }
    >
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {metrics.map((m) => (
          <PanelCard key={m.label} padding="sm" className="flex items-center gap-2.5 px-3">
            <div
              className={`flex h-7 w-7 items-center justify-center rounded-md ${m.tone === "ai" ? "bg-ai-soft" : "bg-success/10"}`}
            >
              <m.icon className={`h-3.5 w-3.5 ${m.tone === "ai" ? "text-ai" : "text-success"}`} />
            </div>
            <div>
              <div
                className={`num text-[16px] font-semibold leading-none ${m.tone === "ai" ? "text-ai" : "text-success"}`}
              >
                {m.value}
              </div>
              <div className="mt-1 text-[10.5px] text-muted-foreground">{m.label}</div>
            </div>
          </PanelCard>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
        <InlineStat icon={Eye} label="Deliver Time" value={`${stats.deliverDays} Day`} tone="ai" />
        <InlineStat
          icon={Reply}
          label="Lead Responses"
          value={stats.leadResponses}
          tone="success"
        />
        <InlineStat icon={CalendarIcon} label="Appointments" value={stats.appointments} tone="ai" />
      </div>
    </Panel>
  );
}

function InlineStat({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Eye;
  label: string;
  value: string | number;
  tone: "ai" | "success";
}) {
  return (
    <PanelCard padding="sm" className="flex items-center justify-between px-3 py-1.5 text-[12px]">
      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
        <Icon className={`h-3 w-3 ${tone === "ai" ? "text-ai" : "text-success"}`} />
        {label}
      </span>
      <span className="num font-semibold text-foreground">{value}</span>
    </PanelCard>
  );
}
