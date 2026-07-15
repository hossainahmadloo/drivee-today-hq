import { useMemo, useState } from "react";
import {
  Check,
  ArrowLeft,
  ArrowRight,
  Upload,
  FileText,
  Users,
  Mail,
  MessageSquare,
  Sparkles,
  ChevronDown,
  Rocket,
  X,
  Phone,
  Trash2,
  CalendarIcon,
  Heart,
  Gift,
  Sun,
  Flag,
  PartyPopper,
  Snowflake,
  Sparkle,
  Cake,
} from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { StatusBadge } from "@/components/ui/status-badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { toast } from "sonner";
import type { Campaign } from "./campaign-data";

type StepKey = "contacts" | "message" | "review";
type StepState = "completed" | "in_progress" | "not_started";
type TrailStep = { key: StepKey; index: number; label: string };

const STEPS: TrailStep[] = [
  { key: "contacts", index: 1, label: "Contacts" },
  { key: "message", index: 2, label: "Message" },
  { key: "review", index: 3, label: "Review" },
];

export function CreateCampaignDrawer({
  open,
  onOpenChange,
  editCampaign,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editCampaign?: Campaign;
}) {
  const isEdit = !!editCampaign;
  const [step, setStep] = useState<StepKey>("contacts");
  const currentIdx = STEPS.findIndex((s) => s.key === step);

  const stateFor = (i: number): StepState => {
    if (i < currentIdx) return "completed";
    if (i === currentIdx) return "in_progress";
    return "not_started";
  };

  const go = (key: StepKey) => setStep(key);

  const handleClose = () => {
    onOpenChange(false);
    // Reset after close animation
    setTimeout(() => setStep("contacts"), 250);
  };

  const handleLaunch = () => {
    if (isEdit) {
      toast.success("Campaign updated", { description: `"${editCampaign!.name}" changes saved.` });
    } else {
      toast.success("Campaign launched", { description: "Your campaign is now running." });
    }
    handleClose();
  };

  return (
    <Sheet open={open} onOpenChange={(v) => (v ? onOpenChange(v) : handleClose())}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-[540px]">
        {/* Header */}
        <div className="border-b border-border/60 px-5 pt-5 pb-4">
          <div className="flex items-start gap-3">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                {isEdit ? "Edit" : "Create"}
              </div>
              <h2 className="mt-1 text-[17px] font-semibold tracking-tight">
                {isEdit ? editCampaign!.name : "New Campaign"}
              </h2>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                {isEdit
                  ? "Update audience, message, or schedule."
                  : "Set up and manage campaign details."}
              </p>
            </div>
          </div>

          {/* Trail */}
          <ol className="mt-5 flex items-center gap-2">
            {STEPS.map((s, i) => (
              <li key={s.key} className="flex flex-1 items-center gap-2">
                <TrailNode
                  step={s}
                  state={stateFor(i)}
                  onClick={() => i < currentIdx && go(s.key)}
                />
                {i < STEPS.length - 1 && (
                  <div className={`h-px flex-1 ${i < currentIdx ? "bg-ai" : "bg-border"}`} />
                )}
              </li>
            ))}
          </ol>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {step === "contacts" && <ContactsStep />}
          {step === "message" && <MessageStep />}
          {step === "review" && <ReviewStep />}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-border/60 bg-muted/30 px-5 py-3.5">
          {step === "contacts" ? (
            <button
              onClick={handleClose}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border/60 bg-card px-3.5 text-[13px] font-medium text-foreground hover:bg-muted/60"
            >
              Cancel
            </button>
          ) : (
            <button
              onClick={() => go(step === "review" ? "message" : "contacts")}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border/60 bg-card px-3.5 text-[13px] font-medium text-foreground hover:bg-muted/60"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Previous
            </button>
          )}
          {step !== "review" ? (
            <button
              onClick={() => go(step === "contacts" ? "message" : "review")}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-ai px-3.5 text-[13px] font-medium text-ai-foreground hover:opacity-90"
            >
              Next
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              onClick={handleLaunch}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-ai px-3.5 text-[13px] font-medium text-ai-foreground hover:opacity-90"
            >
              <Rocket className="h-3.5 w-3.5" />
              {isEdit ? "Save changes" : "Launch"}
            </button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function TrailNode({
  step,
  state,
  onClick,
}: {
  step: TrailStep;
  state: StepState;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={state === "not_started"}
      className="flex items-center gap-2 text-left disabled:cursor-default"
    >
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-[11.5px] font-semibold transition-colors ${
          state === "completed"
            ? "border-ai bg-ai text-ai-foreground"
            : state === "in_progress"
              ? "border-ai bg-ai-soft text-ai"
              : "border-border bg-card text-muted-foreground"
        }`}
      >
        {state === "completed" ? <Check className="h-3.5 w-3.5" /> : step.index}
      </span>
      <span
        className={`hidden truncate text-[12px] font-semibold sm:block ${
          state === "in_progress"
            ? "text-ai"
            : state === "completed"
              ? "text-foreground"
              : "text-muted-foreground"
        }`}
      >
        {step.label}
      </span>
    </button>
  );
}

/* ------------ STEP 1 ------------ */

type Channel = "email" | "sms" | "both";

type StoredFile = {
  id: string;
  name: string;
  contacts: number;
  emails: number;
  phones: number;
  usedTimes: number;
  uploadedAt: string;
};

type UploadedFile = {
  id: string;
  name: string;
  size: string;
  contacts: number;
  emails: number;
  phones: number;
};

const STORED_FILES: StoredFile[] = [
  {
    id: "f1",
    name: "leads_data.xlsx",
    contacts: 15,
    emails: 15,
    phones: 12,
    usedTimes: 7,
    uploadedAt: "Mar 2",
  },
  {
    id: "f2",
    name: "vip_buyers.csv",
    contacts: 42,
    emails: 38,
    phones: 42,
    usedTimes: 3,
    uploadedAt: "Feb 18",
  },
  {
    id: "f3",
    name: "service_followups.xlsx",
    contacts: 23,
    emails: 21,
    phones: 23,
    usedTimes: 1,
    uploadedAt: "Feb 4",
  },
];

const DASHBOARD_TOTAL: Record<"3" | "6" | "12", { emails: number; phones: number }> = {
  "3": { emails: 6, phones: 5 },
  "6": { emails: 14, phones: 11 },
  "12": { emails: 28, phones: 22 },
};

function reachOf(channel: Channel, emails: number, phones: number) {
  if (channel === "email") return emails;
  if (channel === "sms") return phones;
  return Math.min(emails, phones);
}

function ContactsStep() {
  const [tab, setTab] = useState<"dashboard" | "files">("dashboard");
  const [channel, setChannel] = useState<Channel>("email");
  const [leadType, setLeadType] = useState<"all" | "engaged">("all");
  const [timeframe, setTimeframe] = useState<"3" | "6" | "12">("3");
  const [useDashboard, setUseDashboard] = useState(true);
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>(["f1"]);
  const [uploads, setUploads] = useState<UploadedFile[]>([]);

  const dashboardReach = useMemo(() => {
    if (!useDashboard) return 0;
    const t = DASHBOARD_TOTAL[timeframe];
    const base = reachOf(channel, t.emails, t.phones);
    return leadType === "engaged" ? Math.round(base * 0.45) : base;
  }, [useDashboard, timeframe, channel, leadType]);

  const storedReach = useMemo(() => {
    return STORED_FILES.filter((f) => selectedFileIds.includes(f.id)).reduce(
      (sum, f) => sum + reachOf(channel, f.emails, f.phones),
      0,
    );
  }, [selectedFileIds, channel]);

  const uploadReach = useMemo(
    () => uploads.reduce((sum, u) => sum + reachOf(channel, u.emails, u.phones), 0),
    [uploads, channel],
  );

  const total = dashboardReach + storedReach + uploadReach;
  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);

  const toggleFile = (id: string) =>
    setSelectedFileIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const handleUpload = () => {
    const id = `u${uploads.length + 1}`;
    setUploads((prev) => [
      ...prev,
      {
        id,
        name: `contacts_${prev.length + 1}.csv`,
        size: "12 KB",
        contacts: 8,
        emails: 8,
        phones: 6,
      },
    ]);
    toast.success("File uploaded", { description: "Added to campaign reach." });
  };

  return (
    <div>
      <h2 className="text-[15px] font-semibold tracking-tight">Select Contacts</h2>
      <p className="text-[12px] text-muted-foreground">
        Choose your contact sources for this campaign.
      </p>

      {/* Campaign Reach */}
      <div className="mt-4 overflow-hidden rounded-xl border border-border/60 bg-gradient-to-br from-ai-soft/30 to-card">
        <div className="flex items-center justify-between gap-2 px-3.5 pt-3.5">
          <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-wider text-ai">
            <span className="h-1.5 w-1.5 rounded-full bg-ai" />
            Campaign Reach
          </div>
          {/* Channel segmented control */}
          <div className="inline-flex items-center rounded-md border border-border/60 bg-card p-0.5">
            {(
              [
                { k: "email", l: "Email", I: Mail },
                { k: "sms", l: "SMS", I: MessageSquare },
                { k: "both", l: "Both", I: null },
              ] as const
            ).map((c) => (
              <button
                key={c.k}
                onClick={() => setChannel(c.k)}
                className={`inline-flex h-6 items-center gap-1 rounded px-2 text-[10.5px] font-semibold transition-colors ${
                  channel === c.k
                    ? c.k === "sms"
                      ? "bg-success/15 text-success"
                      : "bg-ai-soft text-ai"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {c.I && <c.I className="h-3 w-3" />}
                {c.l}
              </button>
            ))}
          </div>
        </div>

        <div className="px-3.5 pt-2">
          <div className="flex items-baseline gap-2">
            <span className="text-[28px] font-semibold tracking-tight text-ai">{total}</span>
            <span className="text-[12px] text-muted-foreground">
              reachable{" "}
              {channel === "sms" ? "by SMS" : channel === "email" ? "by email" : "by both"}
            </span>
          </div>
          {/* Stacked bar */}
          <div className="mt-2 flex h-1.5 w-full overflow-hidden rounded-full bg-muted">
            {uploadReach > 0 && (
              <div className="h-full bg-success" style={{ width: `${pct(uploadReach)}%` }} />
            )}
            {storedReach > 0 && (
              <div className="h-full bg-ai" style={{ width: `${pct(storedReach)}%` }} />
            )}
            {dashboardReach > 0 && (
              <div className="h-full bg-bot" style={{ width: `${pct(dashboardReach)}%` }} />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 p-3.5 pt-3">
          <SourceCard
            icon={<Upload className="h-3.5 w-3.5" />}
            title="New Upload"
            subtitle={`${uploads.length} file${uploads.length === 1 ? "" : "s"} uploaded`}
            count={uploadReach}
            pct={pct(uploadReach)}
            tone="success"
          />
          <SourceCard
            icon={<FileText className="h-3.5 w-3.5" />}
            title="Stored Files"
            subtitle={`${selectedFileIds.length} file${selectedFileIds.length === 1 ? "" : "s"} selected`}
            count={storedReach}
            pct={pct(storedReach)}
            tone="ai"
          />
          <SourceCard
            icon={<Users className="h-3.5 w-3.5" />}
            title="Live Dashboard"
            subtitle={useDashboard ? `Last ${timeframe} months` : "Not included"}
            count={dashboardReach}
            pct={pct(dashboardReach)}
            tone="bot"
            toggle={{ on: useDashboard, onToggle: () => setUseDashboard((v) => !v) }}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-4 inline-flex w-full rounded-lg border border-border/60 bg-card p-0.5">
        {(
          [
            { k: "dashboard", l: "Dashboard leads" },
            { k: "files", l: "Upload & Files" },
          ] as const
        ).map((t) => (
          <button
            key={t.k}
            onClick={() => setTab(t.k)}
            className={`h-8 flex-1 rounded-md text-[12px] font-medium transition-colors ${
              tab === t.k
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.l}
          </button>
        ))}
      </div>

      {tab === "dashboard" ? (
        <div className="mt-4 space-y-4">
          {!useDashboard && (
            <div className="rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-[11.5px] text-warning">
              Dashboard leads are excluded. Toggle on in Campaign Reach to include.
            </div>
          )}
          <div>
            <h3 className="text-[13px] font-semibold tracking-tight">Lead type</h3>
            <div className="mt-2 grid grid-cols-1 gap-2">
              <RadioCard
                checked={leadType === "all"}
                onClick={() => setLeadType("all")}
                title="All Leads"
                subtitle="Include all leads from your dashboard"
              />
              <RadioCard
                checked={leadType === "engaged"}
                onClick={() => setLeadType("engaged")}
                title="Engaged Leads"
                subtitle="Only leads that have shown interest"
              />
            </div>
          </div>

          <div>
            <h3 className="text-[13px] font-semibold tracking-tight">Time frame</h3>
            <div className="mt-2 grid grid-cols-1 gap-2">
              {(
                [
                  { v: "3", l: "Last 3 Months" },
                  { v: "6", l: "Last 6 Months" },
                  { v: "12", l: "Last 12 Months" },
                ] as const
              ).map((t) => (
                <RadioCard
                  key={t.v}
                  checked={timeframe === t.v}
                  onClick={() => setTimeframe(t.v)}
                  title={t.l}
                />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {/* Upload zone */}
          <button
            onClick={handleUpload}
            className="flex w-full flex-col items-center gap-1 rounded-xl border-2 border-dashed border-border/60 bg-muted/20 px-4 py-5 text-center transition-colors hover:border-ai/50 hover:bg-ai-soft/20"
          >
            <Upload className="h-5 w-5 text-muted-foreground" />
            <span className="text-[12.5px] font-medium">Drop CSV or click to upload</span>
            <span className="text-[11px] text-muted-foreground">
              Adds directly to campaign reach
            </span>
          </button>

          {/* Newly uploaded */}
          {uploads.length > 0 && (
            <div>
              <h3 className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-success">
                New uploads
              </h3>
              <div className="space-y-2">
                {uploads.map((u) => (
                  <UploadRow
                    key={u.id}
                    file={u}
                    channel={channel}
                    onRemove={() => setUploads((prev) => prev.filter((x) => x.id !== u.id))}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Stored files */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">
                Previously uploaded
              </h3>
              <button
                onClick={() =>
                  setSelectedFileIds((prev) =>
                    prev.length === STORED_FILES.length ? [] : STORED_FILES.map((f) => f.id),
                  )
                }
                className="text-[11px] font-medium text-ai hover:underline"
              >
                {selectedFileIds.length === STORED_FILES.length ? "Clear all" : "Select all"}
              </button>
            </div>
            <div className="space-y-2">
              {STORED_FILES.map((f) => (
                <FileRow
                  key={f.id}
                  file={f}
                  channel={channel}
                  selected={selectedFileIds.includes(f.id)}
                  onToggle={() => toggleFile(f.id)}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FileRow({
  file,
  channel,
  selected,
  onToggle,
}: {
  file: StoredFile;
  channel: Channel;
  selected: boolean;
  onToggle: () => void;
}) {
  const reach = reachOf(channel, file.emails, file.phones);
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition-all ${
        selected
          ? "border-ai bg-ai-soft/30 shadow-sm"
          : "border-border/60 bg-card hover:border-border"
      }`}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-ai-soft text-ai">
        <FileText className="h-3.5 w-3.5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[12.5px] font-semibold">{file.name}</span>
          <span className="shrink-0 text-[11px] font-semibold text-ai">
            {reach} {channel === "sms" ? "phones" : channel === "email" ? "emails" : "reachable"}
          </span>
        </div>
        <div className="mt-0.5 flex items-center gap-2 text-[10.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Mail className="h-2.5 w-2.5" /> {file.emails}
          </span>
          <span className="inline-flex items-center gap-1">
            <Phone className="h-2.5 w-2.5" /> {file.phones}
          </span>
          <span>·</span>
          <span>Used {file.usedTimes}×</span>
          <span>·</span>
          <span>{file.uploadedAt}</span>
        </div>
      </div>
      <span
        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 ${
          selected ? "border-ai bg-ai text-ai-foreground" : "border-border bg-card"
        }`}
      >
        {selected && <Check className="h-2.5 w-2.5" />}
      </span>
    </button>
  );
}

function UploadRow({
  file,
  channel,
  onRemove,
}: {
  file: UploadedFile;
  channel: Channel;
  onRemove: () => void;
}) {
  const reach = reachOf(channel, file.emails, file.phones);
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-card px-3 py-2.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-success/15 text-success">
        <FileText className="h-3.5 w-3.5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[12.5px] font-semibold">{file.name}</span>
          <span className="shrink-0 text-[11px] font-semibold text-success">{reach} reachable</span>
        </div>
        <div className="mt-0.5 flex items-center gap-2 text-[10.5px] text-muted-foreground">
          <span>{file.size}</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <Mail className="h-2.5 w-2.5" /> {file.emails}
          </span>
          <span className="inline-flex items-center gap-1">
            <Phone className="h-2.5 w-2.5" /> {file.phones}
          </span>
        </div>
      </div>
      <button
        onClick={onRemove}
        className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-destructive"
      >
        <Trash2 className="h-3 w-3" />
      </button>
    </div>
  );
}

/* ------------ STEP 2 ------------ */

type SpecialDay = {
  id: string;
  label: string;
  date: string;
  icon: typeof Heart;
  tone: string;
};

const SPECIAL_DAYS: SpecialDay[] = [
  {
    id: "valentines",
    label: "Valentine's Day",
    date: "Feb 14",
    icon: Heart,
    tone: "bg-destructive/15 text-destructive",
  },
  {
    id: "presidents",
    label: "Presidents' Day",
    date: "Feb 17",
    icon: Flag,
    tone: "bg-ai-soft text-ai",
  },
  {
    id: "stpatricks",
    label: "St. Patrick's Day",
    date: "Mar 17",
    icon: Sparkle,
    tone: "bg-success/15 text-success",
  },
  {
    id: "easter",
    label: "Easter Sale",
    date: "Apr 20",
    icon: Gift,
    tone: "bg-warning/15 text-warning",
  },
  { id: "memorial", label: "Memorial Day", date: "May 26", icon: Flag, tone: "bg-ai-soft text-ai" },
  {
    id: "summerkickoff",
    label: "Summer Kickoff",
    date: "Jun 21",
    icon: Sun,
    tone: "bg-warning/15 text-warning",
  },
  {
    id: "july4",
    label: "4th of July",
    date: "Jul 4",
    icon: PartyPopper,
    tone: "bg-destructive/15 text-destructive",
  },
  { id: "laborday", label: "Labor Day", date: "Sep 1", icon: Flag, tone: "bg-ai-soft text-ai" },
  {
    id: "halloween",
    label: "Halloween",
    date: "Oct 31",
    icon: Gift,
    tone: "bg-warning/15 text-warning",
  },
  {
    id: "blackfriday",
    label: "Black Friday",
    date: "Nov 28",
    icon: Sparkles,
    tone: "bg-foreground/10 text-foreground",
  },
  {
    id: "cyberweek",
    label: "Cyber Week",
    date: "Dec 1",
    icon: Sparkles,
    tone: "bg-ai-soft text-ai",
  },
  {
    id: "holiday",
    label: "Holiday Season",
    date: "Dec 15",
    icon: Snowflake,
    tone: "bg-ai-soft text-ai",
  },
  {
    id: "yearend",
    label: "Year-End Clearance",
    date: "Dec 26",
    icon: Cake,
    tone: "bg-success/15 text-success",
  },
  {
    id: "newyear",
    label: "New Year Sale",
    date: "Jan 1",
    icon: PartyPopper,
    tone: "bg-ai-soft text-ai",
  },
];

function MessageStep() {
  const [kind, setKind] = useState<"email" | "sms" | "both">("email");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [specialDays, setSpecialDays] = useState<string[]>(["valentines"]);
  const [specialOpen, setSpecialOpen] = useState(false);

  const toggleDay = (id: string) =>
    setSpecialDays((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div>
      <h2 className="text-[15px] font-semibold tracking-tight">Campaign Type</h2>

      <div className="mt-3 grid grid-cols-1 gap-2">
        <TypeCard
          active={kind === "email"}
          onClick={() => setKind("email")}
          icon={<Mail className="h-4 w-4 text-ai" />}
          title="Email Campaign"
          credits="2,560"
        />
        <TypeCard
          active={kind === "sms"}
          onClick={() => setKind("sms")}
          icon={<MessageSquare className="h-4 w-4 text-success" />}
          title="SMS Campaign"
          credits="696"
        />
        <TypeCard
          active={kind === "both"}
          onClick={() => setKind("both")}
          icon={
            <span className="flex items-center gap-0.5">
              <Mail className="h-3.5 w-3.5 text-ai" />
              <MessageSquare className="h-3.5 w-3.5 text-success" />
            </span>
          }
          title="Email & Text"
          credits="3,256"
        />
      </div>

      <div className="mt-5">
        <h3 className="text-[13px] font-semibold tracking-tight">Special Days</h3>
        <p className="mt-1 text-[11.5px] text-muted-foreground">
          Pick high-engagement dates to anchor your campaign.
        </p>
        <Popover open={specialOpen} onOpenChange={setSpecialOpen}>
          <PopoverTrigger asChild>
            <button className="mt-2 inline-flex h-9 w-full items-center justify-between rounded-lg border border-border/60 bg-card px-3 text-[12.5px] text-foreground hover:bg-muted/40">
              <span className={specialDays.length === 0 ? "text-muted-foreground" : ""}>
                {specialDays.length === 0
                  ? "Select special days…"
                  : `${specialDays.length} day${specialDays.length === 1 ? "" : "s"} selected`}
              </span>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] p-1.5">
            <div className="max-h-72 overflow-y-auto">
              {SPECIAL_DAYS.map((d) => {
                const checked = specialDays.includes(d.id);
                const Icon = d.icon;
                return (
                  <button
                    key={d.id}
                    onClick={() => toggleDay(d.id)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[12.5px] transition-colors",
                      checked ? "bg-ai-soft/60" : "hover:bg-muted/60",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-md",
                        d.tone,
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{d.label}</span>
                      <span className="block truncate text-[10.5px] text-muted-foreground">
                        {d.date}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                        checked ? "border-ai bg-ai text-ai-foreground" : "border-border bg-card",
                      )}
                    >
                      {checked && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </PopoverContent>
        </Popover>

        {specialDays.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {specialDays.map((id) => {
              const d = SPECIAL_DAYS.find((x) => x.id === id);
              if (!d) return null;
              const Icon = d.icon;
              return (
                <span
                  key={id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-card py-1 pl-2 pr-1 text-[11px] font-medium"
                >
                  <Icon className="h-3 w-3 text-ai" />
                  {d.label}
                  <button
                    onClick={() => toggleDay(id)}
                    className="flex h-4 w-4 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </span>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-4 rounded-xl border border-panel-border bg-panel p-3.5">
        <div className="mb-3 flex items-center gap-2">
          {kind !== "sms" && (
            <StatusBadge tone="ai" className="gap-1 px-1.5 text-[10px]">
              <Mail className="h-3 w-3" /> Email
            </StatusBadge>
          )}
          {kind !== "email" && (
            <StatusBadge tone="positive" className="gap-1 px-1.5 text-[10px]">
              <MessageSquare className="h-3 w-3" /> SMS
            </StatusBadge>
          )}
        </div>

        {kind !== "sms" && (
          <Field label="Email title">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter email title"
              className="h-9 w-full rounded-lg border border-border/60 bg-card px-3 text-[12.5px] outline-none focus:border-ai/60"
            />
          </Field>
        )}

        <Field label="Message" className="mt-3">
          <div className="rounded-lg border border-ai/40 bg-card p-2.5 focus-within:border-ai">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write a message …"
              rows={5}
              className="block w-full resize-none bg-transparent text-[12.5px] outline-none placeholder:text-muted-foreground"
            />
            <div className="mt-2 inline-flex items-center rounded-md bg-muted px-2 py-1 text-[11px] font-semibold">
              {"{Customer Name}"}
            </div>
          </div>
          <div className="mt-2 flex justify-end">
            <button className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-gradient-to-r from-ai to-ai/80 px-3 text-[11.5px] font-medium text-ai-foreground shadow-sm hover:opacity-90">
              <Sparkles className="h-3.5 w-3.5" />
              Generate with AI
            </button>
          </div>
        </Field>
      </div>
    </div>
  );
}

/* ------------ STEP 3 ------------ */

function ReviewStep() {
  const [name, setName] = useState("");
  const [schedule, setSchedule] = useState<"now" | "later">("now");
  const [scheduledAt, setScheduledAt] = useState<Date | undefined>();
  const [scheduledTime, setScheduledTime] = useState("09:00");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [desc, setDesc] = useState("");

  return (
    <div>
      <h2 className="text-[15px] font-semibold tracking-tight">Review Campaign</h2>

      <Field label="Campaign Name" className="mt-4">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter campaign name"
          className="h-9 w-full rounded-lg border border-border/60 bg-card px-3 text-[12.5px] outline-none focus:border-ai/60"
        />
      </Field>

      <Field label="Schedule" className="mt-4">
        <div className="flex items-center gap-4">
          <RadioPill
            checked={schedule === "now"}
            onClick={() => setSchedule("now")}
            label="Send now"
          />
          <RadioPill
            checked={schedule === "later"}
            onClick={() => setSchedule("later")}
            label="Schedule"
          />
        </div>

        {schedule === "later" && (
          <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <button
                  className={cn(
                    "inline-flex h-9 items-center justify-between gap-2 rounded-lg border border-border/60 bg-card px-3 text-[12.5px] hover:bg-muted/40",
                    !scheduledAt && "text-muted-foreground",
                  )}
                >
                  <span className="inline-flex items-center gap-2">
                    <CalendarIcon className="h-3.5 w-3.5" />
                    {scheduledAt ? format(scheduledAt, "PPP") : "Pick a date"}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={scheduledAt}
                  onSelect={(d) => {
                    setScheduledAt(d);
                    setCalendarOpen(false);
                  }}
                  disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
            <input
              type="time"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              className="h-9 rounded-lg border border-border/60 bg-card px-2.5 text-[12.5px] outline-none focus:border-ai/60"
            />
          </div>
        )}
      </Field>

      <Field label="Description" className="mt-4">
        <textarea
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Brief description for your campaign"
          rows={4}
          className="block w-full resize-none rounded-lg border border-border/60 bg-card p-3 text-[12.5px] outline-none focus:border-ai/60"
        />
      </Field>

      <div className="mt-5 rounded-xl border border-panel-border bg-panel p-3.5">
        <div className="text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Summary
        </div>
        <dl className="mt-2 space-y-1.5 text-[12px]">
          <SummaryRow k="Contacts" v="0 selected" />
          <SummaryRow k="Channel" v="Email" />
          <SummaryRow
            k="Send"
            v={
              schedule === "now"
                ? "Immediately"
                : scheduledAt
                  ? `${format(scheduledAt, "MMM d, yyyy")} at ${scheduledTime}`
                  : "Scheduled"
            }
          />
        </dl>
      </div>
    </div>
  );
}

/* ------------ primitives ------------ */

function SourceCard({
  icon,
  title,
  subtitle,
  count,
  pct,
  tone,
  toggle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  count: number;
  pct?: number;
  tone: "success" | "ai" | "bot";
  toggle?: { on: boolean; onToggle: () => void };
}) {
  const bg = {
    success: "bg-success/10 text-success",
    ai: "bg-ai-soft text-ai",
    bot: "bg-bot/15 text-bot",
  }[tone];
  const fg = {
    success: "text-success",
    ai: "text-ai",
    bot: "text-bot",
  }[tone];
  const dim = toggle && !toggle.on;

  return (
    <div
      className={`flex items-center gap-3 rounded-lg border border-border/60 bg-card p-2.5 transition-opacity ${
        dim ? "opacity-50" : ""
      }`}
    >
      <div className={`flex h-8 w-8 items-center justify-center rounded-md ${bg}`}>{icon}</div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-semibold">{title}</span>
          {pct !== undefined && count > 0 && (
            <span className="text-[10px] font-medium text-muted-foreground">{pct}%</span>
          )}
        </div>
        <div className="text-[10.5px] text-muted-foreground">{subtitle}</div>
      </div>
      <div className="flex items-center gap-2">
        <div className={`text-[16px] font-semibold ${dim ? "text-muted-foreground" : fg}`}>
          {count}
        </div>
        {toggle && (
          <button
            type="button"
            onClick={toggle.onToggle}
            className={`relative h-4 w-7 rounded-full transition-colors ${
              toggle.on ? "bg-ai" : "bg-muted"
            }`}
            aria-label="Toggle source"
          >
            <span
              className={`absolute top-0.5 h-3 w-3 rounded-full bg-card transition-transform ${
                toggle.on ? "translate-x-3.5" : "translate-x-0.5"
              }`}
            />
          </button>
        )}
      </div>
    </div>
  );
}

function RadioCard({
  checked,
  onClick,
  title,
  subtitle,
}: {
  checked: boolean;
  onClick: () => void;
  title: string;
  subtitle?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all ${
        checked
          ? "border-ai bg-ai-soft/40 shadow-sm"
          : "border-border/60 bg-card hover:border-border"
      }`}
    >
      <span
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
          checked ? "border-ai" : "border-border"
        }`}
      >
        {checked && <span className="h-2 w-2 rounded-full bg-ai" />}
      </span>
      <div>
        <div className="text-[12.5px] font-semibold">{title}</div>
        {subtitle && <div className="text-[11px] text-muted-foreground">{subtitle}</div>}
      </div>
    </button>
  );
}

function RadioPill({
  checked,
  onClick,
  label,
}: {
  checked: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 text-[12.5px] font-medium"
    >
      <span
        className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
          checked ? "border-ai" : "border-border"
        }`}
      >
        {checked && <span className="h-2 w-2 rounded-full bg-ai" />}
      </span>
      <span className={checked ? "text-foreground" : "text-muted-foreground"}>{label}</span>
    </button>
  );
}

function TypeCard({
  active,
  onClick,
  icon,
  title,
  credits,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  credits: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all ${
        active
          ? "border-ai bg-ai-soft/40 shadow-sm"
          : "border-border/60 bg-card hover:border-border"
      }`}
    >
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-[12.5px] font-semibold">{title}</span>
      </div>
      <div className="text-[11px] text-muted-foreground">
        Credits: <span className="font-semibold text-foreground">{credits}</span>
      </div>
    </button>
  );
}

function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="mb-1.5 text-[12px] font-semibold">{label}</div>
      {children}
    </div>
  );
}

function SummaryRow({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="font-semibold text-foreground">{v}</dd>
    </div>
  );
}
