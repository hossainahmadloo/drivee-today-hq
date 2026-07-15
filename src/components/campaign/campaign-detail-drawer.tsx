import {
  Mail,
  MessageSquare,
  Users,
  Send,
  CheckCircle2,
  Reply,
  Calendar as CalendarIcon,
  Eye,
  MousePointerClick,
  AlertTriangle,
  TrendingUp,
  Clock,
  Download,
  Copy,
} from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";

type CampaignKind = "sms" | "email" | "both";
type CampaignStatus = "completed" | "scheduled" | "draft" | "running";

type CampaignChannelStats = {
  totalContacts: number;
  creditsUsed: number;
  sent: number;
  deliverRate: number;
  deliverDays: number;
  leadResponses: number;
  appointments: number;
};

export type CampaignDetail = {
  id: string;
  name: string;
  createdAt: string;
  status: CampaignStatus;
  kind: CampaignKind;
  sms?: CampaignChannelStats;
  email?: CampaignChannelStats;
};

export function CampaignDetailDrawer({
  campaign,
  open,
  onOpenChange,
}: {
  campaign: CampaignDetail | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  if (!campaign) return null;

  const totalSent = (campaign.sms?.sent ?? 0) + (campaign.email?.sent ?? 0);
  const totalResponses = (campaign.sms?.leadResponses ?? 0) + (campaign.email?.leadResponses ?? 0);
  const totalAppts = (campaign.sms?.appointments ?? 0) + (campaign.email?.appointments ?? 0);
  const responseRate = totalSent > 0 ? Math.round((totalResponses / totalSent) * 100) : 0;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full p-0 sm:max-w-[620px]">
        <div className="flex h-full flex-col">
          {/* Header */}
          <header className="flex items-start justify-between gap-3 border-b border-border/60 px-5 py-4">
            <div className="min-w-0">
              <div className="mb-1 flex items-center gap-1.5">
                {campaign.kind !== "email" && (
                  <StatusBadge tone="positive" className="gap-1 px-1.5 text-[10px]">
                    <MessageSquare className="h-3 w-3" /> SMS
                  </StatusBadge>
                )}
                {campaign.kind !== "sms" && (
                  <StatusBadge tone="ai" className="gap-1 px-1.5 text-[10px]">
                    <Mail className="h-3 w-3" /> Email
                  </StatusBadge>
                )}
                <StatusBadge tone={STATUS_TONE[campaign.status]}>{campaign.status}</StatusBadge>
              </div>
              <h2 className="truncate text-[16px] font-semibold tracking-tight">{campaign.name}</h2>
              <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                Sent on {campaign.createdAt} · ID {campaign.id}
              </p>
            </div>
          </header>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-5 py-5">
            {/* Headline result */}
            <section className="mb-5 rounded-xl border border-ai/20 bg-ai-soft/40 p-4">
              <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-ai">
                <TrendingUp className="h-3.5 w-3.5" />
                Campaign Result
              </div>
              <div className="mt-2 flex items-baseline gap-3">
                <span className="text-[28px] font-semibold tracking-tight text-foreground">
                  {totalAppts}
                </span>
                <span className="text-[13px] text-muted-foreground">appointments booked</span>
              </div>
              <div className="mt-1 flex items-center gap-4 text-[12px] text-muted-foreground">
                <span>
                  <span className="font-semibold text-foreground">{totalResponses}</span> responses
                </span>
                <span>
                  <span className="font-semibold text-foreground">{responseRate}%</span> response
                  rate
                </span>
              </div>
            </section>

            {/* Per-channel results */}
            {campaign.email && (
              <ChannelResult
                label="Email"
                icon={<Mail className="h-3.5 w-3.5 text-ai" />}
                tone="ai"
                stats={campaign.email}
              />
            )}
            {campaign.sms && (
              <ChannelResult
                label="SMS"
                icon={<MessageSquare className="h-3.5 w-3.5 text-success" />}
                tone="success"
                stats={campaign.sms}
              />
            )}

            {/* Timeline */}
            <section className="mt-5">
              <h3 className="mb-2 text-[12px] font-semibold text-muted-foreground">Timeline</h3>
              <ol className="space-y-2.5">
                <TimelineRow
                  icon={<Send className="h-3 w-3" />}
                  label="Campaign sent"
                  value={`${totalSent} messages delivered`}
                  meta={campaign.createdAt + " · 9:02 AM"}
                />
                <TimelineRow
                  icon={<Reply className="h-3 w-3" />}
                  label="First response"
                  value="Sarah M. replied"
                  meta="14 minutes after send"
                />
                <TimelineRow
                  icon={<CalendarIcon className="h-3 w-3" />}
                  label="First appointment booked"
                  value={totalAppts > 0 ? `${totalAppts} total in first 24h` : "—"}
                  meta="38 minutes after send"
                />
                <TimelineRow
                  icon={<Clock className="h-3 w-3" />}
                  label="Campaign closed"
                  value="All messages settled"
                  meta="24h window"
                  last
                />
              </ol>
            </section>
          </div>

          {/* Footer */}
          <footer className="flex items-center justify-between gap-2 border-t border-border/60 bg-card/40 px-5 py-3">
            <div className="flex items-center gap-1.5">
              <button className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border/60 px-2.5 text-[12px] text-foreground hover:bg-muted/60">
                <Download className="h-3.5 w-3.5" /> Export
              </button>
              <button className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border/60 px-2.5 text-[12px] text-foreground hover:bg-muted/60">
                <Copy className="h-3.5 w-3.5" /> Duplicate
              </button>
            </div>
          </footer>
        </div>
      </SheetContent>
    </Sheet>
  );
}

const STATUS_TONE: Record<CampaignStatus, StatusTone> = {
  completed: "positive",
  running: "ai",
  scheduled: "warning",
  draft: "neutral",
};

function ChannelResult({
  label,
  icon,
  tone,
  stats,
}: {
  label: string;
  icon: React.ReactNode;
  tone: "ai" | "success";
  stats: CampaignChannelStats;
}) {
  const deliveredPct = stats.deliverRate;
  const responsePct = stats.sent > 0 ? Math.round((stats.leadResponses / stats.sent) * 100) : 0;
  const apptPct = stats.sent > 0 ? Math.round((stats.appointments / stats.sent) * 100) : 0;

  const bounced = stats.sent - Math.round((stats.sent * stats.deliverRate) / 100);

  return (
    <section className="mt-4 overflow-hidden rounded-xl border border-border/60 bg-card">
      <header className="flex items-center justify-between border-b border-border/60 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <div
            className={`flex h-6 w-6 items-center justify-center rounded-md ${
              tone === "ai" ? "bg-ai-soft" : "bg-success/10"
            }`}
          >
            {icon}
          </div>
          <span className="text-[13px] font-semibold tracking-tight">{label}</span>
        </div>
        <span className="text-[11px] text-muted-foreground">{stats.creditsUsed} credits used</span>
      </header>

      <div className="grid grid-cols-2 gap-px bg-border/60">
        <Metric icon={Users} label="Audience" value={stats.totalContacts} tone={tone} />
        <Metric icon={Send} label="Sent" value={stats.sent} tone={tone} />
        <Metric icon={CheckCircle2} label="Delivered" value={`${deliveredPct}%`} tone={tone} />
        <Metric icon={AlertTriangle} label="Bounced" value={bounced} tone="muted" />
      </div>

      {/* Funnel bars */}
      <div className="space-y-2.5 px-4 py-3.5">
        <FunnelBar
          icon={Eye}
          label="Delivered"
          pct={deliveredPct}
          count={Math.round((stats.sent * deliveredPct) / 100)}
          tone={tone}
        />
        <FunnelBar
          icon={MousePointerClick}
          label="Responses"
          pct={responsePct}
          count={stats.leadResponses}
          tone={tone}
        />
        <FunnelBar
          icon={CalendarIcon}
          label="Appointments"
          pct={apptPct}
          count={stats.appointments}
          tone={tone}
        />
      </div>
    </section>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Users;
  label: string;
  value: string | number;
  tone: "ai" | "success" | "muted";
}) {
  const color = tone === "ai" ? "text-ai" : tone === "success" ? "text-success" : "text-foreground";
  return (
    <div className="flex items-center gap-2.5 bg-card px-4 py-3">
      <Icon className={`h-3.5 w-3.5 ${tone === "muted" ? "text-muted-foreground" : color}`} />
      <div>
        <div className={`text-[15px] font-semibold leading-none ${color}`}>{value}</div>
        <div className="mt-1 text-[10.5px] text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}

function FunnelBar({
  icon: Icon,
  label,
  pct,
  count,
  tone,
}: {
  icon: typeof Eye;
  label: string;
  pct: number;
  count: number;
  tone: "ai" | "success";
}) {
  const bar = tone === "ai" ? "bg-ai" : "bg-success";
  const text = tone === "ai" ? "text-ai" : "text-success";
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[11.5px]">
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <Icon className={`h-3 w-3 ${text}`} />
          {label}
        </span>
        <span className="font-semibold text-foreground">
          {count} <span className="text-[10.5px] font-normal text-muted-foreground">({pct}%)</span>
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted/60">
        <div
          className={`h-full rounded-full ${bar} transition-all`}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
    </div>
  );
}

function TimelineRow({
  icon,
  label,
  value,
  meta,
  last,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  meta: string;
  last?: boolean;
}) {
  return (
    <li className="relative flex gap-3 pl-1">
      <div className="relative flex flex-col items-center">
        <div className="flex h-6 w-6 items-center justify-center rounded-full border border-border/60 bg-card text-muted-foreground">
          {icon}
        </div>
        {!last && <div className="mt-1 w-px flex-1 bg-border/60" />}
      </div>
      <div className="-mt-0.5 flex-1 pb-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[12.5px] font-medium text-foreground">{label}</span>
          <span className="text-[10.5px] text-muted-foreground">{meta}</span>
        </div>
        <div className="text-[11.5px] text-muted-foreground">{value}</div>
      </div>
    </li>
  );
}
