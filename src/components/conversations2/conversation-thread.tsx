import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Sparkles,
  Paperclip,
  Save,
  Clock,
  ChevronDown,
  ChevronRight,
  Phone,
  PhoneIncoming,
  PhoneOutgoing,
  PhoneOff,
  Mail,
  MailOpen,
  Send,
  MapPin,
  Globe,
  Power,
  Undo2,
  Calendar,
  UserCheck,
  AlertCircle,
  Tag,
  X,
  RotateCcw,
  Reply,
  CornerDownRight,
  Play,
  Pause,
  Image as ImageIcon,
  FileVideo,
  User as UserIcon,
  ThumbsUp,
  ThumbsDown,
  Pencil,
  Trash2,
  Wand2,
  FileCheck2,
  FileX2,
  MapPinned,
  CreditCard,
  CircleDollarSign,
  ArrowLeftRight,
  HelpCircle,
  Facebook,
  MessageSquare,
  MessagesSquare,
  WifiOff,
  Bot,
  BotMessageSquare,
  Flame,
  Sun,
  Leaf,
  Snowflake,
  Check,
  Activity,
  MoreHorizontal,
  Search,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Lead2Conv, LeadQualifiers, OwnershipState, FunnelStage } from "./lead-queue";
import { DEFAULT_QUALIFIERS, formatDownPayment, QualifiersDialog } from "./qualifiers-dialog";
import { toast } from "sonner";
import type { HandoffTask } from "./sync-types";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LeadSlideover } from "@/components/leads/lead-slideover";
import { leads as allLeadsData } from "@/lib/leads-data";
import type { Lead, LeadStatus } from "@/lib/leads-data";

export type MessageRole =
  | "customer"
  | "ai"
  | "human"
  | "system"
  | "scheduled"
  | "call"
  | "email"
  | "facebook"
  | "widget";
export type ChannelDirection = "inbound" | "outbound";
export type SystemEventKind =
  | "appointment"
  | "score"
  | "ownership"
  | "handoff"
  | "status"
  | "scheduled";
export type CallKind = "ai" | "human";
export type CallDirection = "inbound" | "outbound";
export interface TranscriptLine {
  speaker: "AI" | "Customer" | "Rep";
  text: string;
  /** seconds from call start */
  at?: number;
}
export interface ReplyRef {
  id: string;
  author: string;
  snippet: string;
}
export interface MediaItem {
  id: string;
  type: "image" | "video";
  url: string;
  name?: string;
  /** 0–100 while uploading; omitted/100 when complete */
  progress?: number;
  uploading?: boolean;
}
export interface ThreadMessage {
  id: string;
  role: MessageRole;
  text: string;
  time?: string;
  date?: string;
  author?: string;
  confidence?: number;
  eventKind?: SystemEventKind;
  eventTitle?: string;
  eventDetail?: string;
  scheduledFor?: string;
  replyTo?: ReplyRef;
  media?: MediaItem[];
  // call-only
  callKind?: CallKind;
  callDirection?: CallDirection;
  /** total length in seconds */
  callDuration?: number;
  /** audio file URL (optional — uses mock waveform if absent) */
  audioUrl?: string;
  transcript?: TranscriptLine[];
  // email-only
  emailDirection?: "inbound" | "outbound";
  emailSubject?: string;
  emailFrom?: string;
  emailTo?: string;
  emailCc?: string;
  emailAttachments?: { name: string; size?: string }[];
  /** Sent automatically by AI (vs human-authored) */
  sentByAi?: boolean;
  /** Reply-all on the thread */
  isReplyAll?: boolean;
  /** For facebook/widget channels: who sent the message */
  direction?: ChannelDirection;
}

function authorOf(m: ThreadMessage): string {
  if (m.role === "customer") return "Customer";
  if (m.role === "ai") return "AI";
  if (m.role === "human") return m.author ?? "You";
  return "";
}
function snippetOf(text: string, n = 80) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
}

const stageOrder: FunnelStage[] = ["Fresh", "Contacted", "Engaged", "Hot", "Appt", "Sold"];

const draftChips = [
  {
    tone: "Direct",
    text: "Here's the OTD on the Sprinter 2500: $58,420 all-in, including taxes, fees, and your trade credit. Want me to lock this in?",
  },
  {
    tone: "Consultative",
    text: "Happy to walk through the out-the-door breakdown. The Sprinter 2500 comes to $58,420 total — that's MSRP $54,900 + tax/fees minus your $4,200 trade. Any questions on the line items?",
  },
  {
    tone: "Follow-up",
    text: "Quick follow-up — sending OTD pricing now so you have it before Tuesday. Let me know if anything jumps out.",
  },
];

type Template = { id: string; title: string; text: string };
const TEMPLATES_LS_KEY = "c2:templates";
function loadTemplates(): Template[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(TEMPLATES_LS_KEY);
    if (raw) return JSON.parse(raw) as Template[];
  } catch {}
  return draftChips.map((c, i) => ({ id: `seed-${i}`, title: c.tone, text: c.text }));
}
function persistTemplates(next: Template[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TEMPLATES_LS_KEY, JSON.stringify(next));
  } catch {}
}

function QualifierChips({ q, onEdit }: { q: LeadQualifiers; onEdit: () => void }) {
  const chip =
    "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-medium";
  const pos = "border-success/30 bg-success/10 text-success";
  const neg = "border-destructive/30 bg-destructive/10 text-destructive";
  const neu = "border-border bg-muted text-foreground/70";
  const warn = "border-warning/30 bg-warning/10 text-amber-700 dark:text-warning";

  const creditCls = q.credit === "good" ? pos : q.credit === "bad" ? neg : neu;
  const creditLabel =
    q.credit === "good" ? "Good credit" : q.credit === "bad" ? "Bad credit" : "Credit unknown";
  const CreditIcon = q.credit === "unknown" ? HelpCircle : CreditCard;

  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      <span className={`${chip} ${q.financeApp ? pos : neu}`}>
        {q.financeApp ? <FileCheck2 className="h-3 w-3" /> : <FileX2 className="h-3 w-3" />}
        {q.financeApp ? "Finance app" : "No finance app"}
      </span>
      <span className={`${chip} ${q.location === "in-state" ? pos : warn}`}>
        <MapPinned className="h-3 w-3" />
        {q.location === "in-state" ? "In state" : "Out of state"}
      </span>
      <span className={`${chip} ${creditCls}`}>
        <CreditIcon className="h-3 w-3" />
        {creditLabel}
      </span>
      <span className={`${chip} ${q.downPayment > 0 ? pos : neu}`}>
        <CircleDollarSign className="h-3 w-3" />
        {formatDownPayment(q.downPayment)}
      </span>
      <span className={`${chip} ${q.tradeIn ? pos : neu}`}>
        <ArrowLeftRight className="h-3 w-3" />
        {q.tradeIn ? "Has trade-in" : "No trade-in"}
      </span>
      <button
        type="button"
        onClick={onEdit}
        className="ml-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        aria-label="Edit qualifiers"
        title="Edit qualifiers"
      >
        <Pencil className="h-3 w-3" />
      </button>
    </div>
  );
}

export function ConversationWorkspace({
  lead,
  messages,
  ownership,
  onOwnershipChange,
  composer,
  setComposer,
  activeLeadHandoffs,
  onOpenTasks,
  onSchedule,
  onCancelScheduled,
  onRemoveScheduled,
  onSend,
  stage,
  onStageChange,
  qualifiers,
  onQualifiersChange,
}: {
  lead: Lead2Conv;
  messages: ThreadMessage[];
  ownership: OwnershipState;
  onOwnershipChange: (s: OwnershipState) => void;
  composer: string;
  setComposer: (s: string) => void;
  activeLeadHandoffs?: HandoffTask[];
  onOpenTasks?: () => void;
  onSchedule?: (text: string, whenLabel: string) => void;
  onCancelScheduled?: (id: string) => void;
  onRemoveScheduled?: (id: string) => void;
  onSend?: (text: string, replyTo?: ReplyRef, media?: MediaItem[]) => void;
  stage?: FunnelStage;
  onStageChange?: (next: FunnelStage) => void;
  qualifiers?: LeadQualifiers;
  onQualifiersChange?: (next: LeadQualifiers) => void;
}) {
  // Edit nonce: increment to ask Composer to open its SchedulePopover prefilled
  const [editPrefill, setEditPrefill] = useState<{ label: string; nonce: number } | null>(null);
  const [replyingTo, setReplyingTo] = useState<ReplyRef | null>(null);

  const pendingScheduled = useMemo(
    () => messages.filter((m) => m.role === "scheduled"),
    [messages],
  );

  const handleEditScheduled = (id: string) => {
    const msg = messages.find((m) => m.id === id);
    if (!msg) return;
    setComposer(msg.text);
    onRemoveScheduled?.(id);
    setEditPrefill({ label: msg.scheduledFor ?? "", nonce: Date.now() });
  };

  const [replyEmail, setReplyEmail] = useState<ThreadMessage | null>(null);
  const [composeEmailOpen, setComposeEmailOpen] = useState(false);

  const handleReply = (m: ThreadMessage) => {
    if (m.role === "email") {
      setReplyEmail(m);
      setComposeEmailOpen(true);
      return;
    }
    setReplyingTo({ id: m.id, author: authorOf(m), snippet: snippetOf(m.text) });
  };

  const [channel, setChannel] = useState<
    "Text" | "Call" | "Email" | "Facebook" | "Widget" | "Activity"
  >("Text");

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mediaOpen, setMediaOpen] = useState(false);
  const sharedMedia = useMemo(() => {
    const items: {
      media: MediaItem;
      messageId: string;
      author: string;
      time?: string;
      date?: string;
    }[] = [];
    messages.forEach((m) => {
      if (!m.media?.length) return;
      m.media.forEach((media) => {
        if (media.uploading) return;
        items.push({
          media,
          messageId: m.id,
          author: authorOf(m) || m.author || "—",
          time: m.time,
          date: m.date,
        });
      });
    });
    return items;
  }, [messages]);
  const searchInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
      searchInputRef.current?.select();
    }
  }, [searchOpen]);
  useEffect(() => {
    setSearchQuery("");
    setSearchOpen(false);
  }, [lead.id]);

  const unreadByChannel = useMemo(() => {
    const channelOf = (
      m: ThreadMessage,
    ): "Text" | "Call" | "Email" | "Facebook" | "Widget" | null => {
      if (m.role === "customer" || m.role === "ai" || m.role === "human") return "Text";
      if (m.role === "call") return "Call";
      if (m.role === "email") return "Email";
      if (m.role === "facebook") return "Facebook";
      if (m.role === "widget") return "Widget";
      return null;
    };
    const isInbound = (m: ThreadMessage): boolean => {
      if (m.role === "customer") return true;
      if (m.role === "ai" || m.role === "human") return false;
      if (m.role === "call") return m.callDirection === "inbound";
      if (m.role === "email") return m.emailDirection === "inbound";
      if (m.role === "facebook" || m.role === "widget") return m.direction !== "outbound";
      return false;
    };
    const isOutbound = (m: ThreadMessage): boolean => {
      const ch = channelOf(m);
      if (!ch) return false;
      if (m.role === "ai" || m.role === "human") return true;
      if (m.role === "call") return m.callDirection === "outbound";
      if (m.role === "email") return m.emailDirection === "outbound";
      if (m.role === "facebook" || m.role === "widget") return m.direction === "outbound";
      return false;
    };
    const counts: Record<string, number> = { Text: 0, Call: 0, Email: 0, Facebook: 0, Widget: 0 };
    (["Text", "Call", "Email", "Facebook", "Widget"] as const).forEach((ch) => {
      const chMsgs = messages.filter((m) => channelOf(m) === ch);
      let lastOut = -1;
      chMsgs.forEach((m, i) => {
        if (isOutbound(m)) lastOut = i;
      });
      counts[ch] = chMsgs.slice(lastOut + 1).filter(isInbound).length;
    });
    return counts as Record<"Text" | "Call" | "Email" | "Facebook" | "Widget" | "Activity", number>;
  }, [messages]);
  const activeStage: FunnelStage = stage ?? lead.stage;
  const stageIdx = stageOrder.indexOf(activeStage);

  const [qualifiersOpen, setQualifiersOpen] = useState(false);
  const q = qualifiers ?? DEFAULT_QUALIFIERS;

  // Editable lead contact info (local state — Lead2Conv doesn't carry first/last/email/phone yet)
  const initialFirst = (lead.name.split(" ")[0] ?? "").trim();
  const initialLast = lead.name.split(" ").slice(1).join(" ").trim();
  const [contact, setContact] = useState({
    firstName: initialFirst,
    lastName: initialLast,
    email: "b.mack@example.com",
    phone: "(415) 555-0142",
  });
  useEffect(() => {
    const f = (lead.name.split(" ")[0] ?? "").trim();
    const l = lead.name.split(" ").slice(1).join(" ").trim();
    setContact((c) => ({ ...c, firstName: f, lastName: l }));
  }, [lead.id, lead.name]);
  const [editOpen, setEditOpen] = useState(false);
  const [editDraft, setEditDraft] = useState(contact);
  const openEdit = () => {
    setEditDraft(contact);
    setEditOpen(true);
  };
  const saveEdit = () => {
    setContact(editDraft);
    setEditOpen(false);
    toast.success("Lead info updated");
  };
  const [deleteOpen, setDeleteOpen] = useState(false);
  const confirmDelete = () => {
    setDeleteOpen(false);
    toast.success(`Deleted ${contact.firstName} ${contact.lastName}`.trim());
  };

  type TempKey = "hot" | "engaged" | "fresh" | "cold";
  const tempOptions: { key: TempKey; label: string; Icon: typeof Flame; color: string }[] = [
    { key: "hot", label: "Hot", Icon: Flame, color: "text-destructive" },
    { key: "engaged", label: "Engaged", Icon: Sun, color: "text-warning" },
    { key: "fresh", label: "Fresh", Icon: Leaf, color: "text-success" },
    { key: "cold", label: "Cold", Icon: Snowflake, color: "text-muted-foreground" },
  ];
  const [temperature, setTemperature] = useState<TempKey>("engaged");
  useEffect(() => {
    setTemperature("engaged");
  }, [lead.id]);
  const tempCurrent = tempOptions.find((t) => t.key === temperature)!;

  const [leadPanelOpen, setLeadPanelOpen] = useState(false);
  const leadForPanel: Lead = useMemo(() => {
    const displayName = `${contact.firstName} ${contact.lastName}`.trim() || lead.name;
    const match = allLeadsData.find(
      (l) => l.customer.toLowerCase() === displayName.toLowerCase(),
    );
    if (match) return match;
    const stageToStatus: Record<FunnelStage, LeadStatus> = {
      Fresh: "New",
      Contacted: "Working",
      Engaged: "Working",
      Hot: "Working",
      Appt: "Appt set",
      Sold: "Sold",
    };
    const initials = displayName
      .split(" ")
      .map((p) => p[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase();
    return {
      id: lead.id,
      customer: displayName,
      initials: initials || "??",
      email: contact.email,
      phone: contact.phone,
      vehicle: lead.vehicle,
      budget: 0,
      status: stageToStatus[activeStage] ?? "Working",
      source: "AutoTrader",
      rep: "Unassigned",
      lastActivity: "Recent activity",
      lastActivityRel: lead.lastActivity,
      channel: "SMS",
      score: 78,
      scoreReasons: ["Active in conversation"],
      scoreBreakdown: [
        { label: "Engagement", weight: 40 },
        { label: "Recency", weight: 38 },
      ],
      nextAction: "Follow up",
      segments: [],
      createdAt: "recently",
      bestContactMethod: "text",
    };
  }, [lead.id, lead.name, lead.vehicle, lead.lastActivity, activeStage, contact]);

  return (
    <div className="flex min-w-0 flex-1 flex-col bg-background md:min-w-[var(--workspace-min)]">
      {/* (a) Lead Header Strip */}
      <div className="border-b border-border px-6 pt-5 pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold text-foreground">
              <button
                type="button"
                onClick={() => setLeadPanelOpen(true)}
                className="rounded-sm text-left transition-colors hover:text-ai focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                title="Open lead details"
              >
                {`${contact.firstName} ${contact.lastName}`.trim() || lead.name}
              </button>
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Phone className="h-3 w-3" />
                <span>{contact.phone}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Mail className="h-3 w-3" />
                <span>{contact.email}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Globe className="h-3 w-3" />
                <span>AutoTrader</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                <span>San Mateo, CA</span>
              </span>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2 text-[12px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label="Set lead temperature"
                  title="Lead temperature"
                >
                  <tempCurrent.Icon
                    className={`h-3.5 w-3.5 ${tempCurrent.color}`}
                    strokeWidth={2.25}
                  />
                  <span>{tempCurrent.label}</span>
                  <ChevronDown className="h-3 w-3" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                {tempOptions.map((opt) => (
                  <DropdownMenuItem
                    key={opt.key}
                    onClick={() => {
                      setTemperature(opt.key);
                      toast.success(`Marked ${opt.label}`);
                    }}
                    className="gap-2 text-[12px]"
                  >
                    <opt.Icon className={`h-3.5 w-3.5 ${opt.color}`} strokeWidth={2.25} />
                    <span className="flex-1">{opt.label}</span>
                    {temperature === opt.key && (
                      <Check className="h-3.5 w-3.5 text-muted-foreground" />
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <button
              type="button"
              onClick={openEdit}
              className="inline-flex h-6 w-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Edit lead info"
              title="Edit lead info"
            >
              <Pencil className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className={`inline-flex h-6 w-6 items-center justify-center rounded transition-colors ${
                searchOpen
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
              aria-label="Search in conversation"
              title="Search in conversation (⌘F)"
            >
              <Search className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => setMediaOpen(true)}
              className="relative inline-flex h-6 w-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Shared media"
              title="Shared media"
            >
              <ImageIcon className="h-3 w-3" />
              {sharedMedia.length > 0 && (
                <span className="absolute -right-1 -top-1 min-w-[14px] rounded-full bg-ai px-1 text-[9px] font-semibold leading-[14px] text-ai-foreground">
                  {sharedMedia.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="inline-flex h-6 w-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
              aria-label="Delete lead"
              title="Delete lead"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        </div>

        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          {/* placeholder to anchor patch */}
        </Dialog>
        <Dialog open={mediaOpen} onOpenChange={setMediaOpen}>
          <DialogContent className="sm:max-w-[640px]">
            <DialogHeader>
              <DialogTitle>Shared media</DialogTitle>
            </DialogHeader>
            {sharedMedia.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
                <ImageIcon className="h-8 w-8 text-muted-foreground/60" />
                <p className="text-sm text-muted-foreground">
                  No images or videos have been shared in this conversation yet.
                </p>
              </div>
            ) : (
              <div className="max-h-[60vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {sharedMedia.map(({ media, messageId, author, time, date }) => (
                    <a
                      key={`${messageId}-${media.id}`}
                      href={media.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group relative block overflow-hidden rounded-md border border-border bg-muted"
                      title={`${author}${date ? ` · ${date}` : ""}${time ? ` ${time}` : ""}`}
                    >
                      {media.type === "image" ? (
                        <img
                          src={media.url}
                          alt={media.name ?? "Shared image"}
                          className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
                        />
                      ) : (
                        <div className="relative aspect-square w-full">
                          <video
                            src={media.url}
                            className="h-full w-full object-cover"
                            muted
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                            <FileVideo className="h-6 w-6 text-white" />
                          </div>
                        </div>
                      )}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-1.5 text-[10px] leading-tight text-white opacity-0 transition-opacity group-hover:opacity-100">
                        <div className="truncate font-medium">{author}</div>
                        <div className="truncate text-white/80">
                          {date}
                          {date && time ? " · " : ""}
                          {time}
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="sm:max-w-[440px]">
            <DialogHeader>
              <DialogTitle>Edit lead info</DialogTitle>
            </DialogHeader>
            <div className="grid gap-3 py-1">
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="lead-first">First name</Label>
                  <Input
                    id="lead-first"
                    value={editDraft.firstName}
                    onChange={(e) => setEditDraft({ ...editDraft, firstName: e.target.value })}
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="lead-last">Last name</Label>
                  <Input
                    id="lead-last"
                    value={editDraft.lastName}
                    onChange={(e) => setEditDraft({ ...editDraft, lastName: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="lead-email">Email</Label>
                <Input
                  id="lead-email"
                  type="email"
                  value={editDraft.email}
                  onChange={(e) => setEditDraft({ ...editDraft, email: e.target.value })}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="lead-phone">Phone number</Label>
                <Input
                  id="lead-phone"
                  type="tel"
                  value={editDraft.phone}
                  onChange={(e) => setEditDraft({ ...editDraft, phone: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setEditOpen(false)}>
                Cancel
              </Button>
              <Button onClick={saveEdit}>Save changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this lead?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently remove{" "}
                {`${contact.firstName} ${contact.lastName}`.trim() || "this lead"} and their
                conversation history. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={confirmDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete lead
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <QualifiersDialog
          open={qualifiersOpen}
          onOpenChange={setQualifiersOpen}
          value={q}
          leadName={`${contact.firstName} ${contact.lastName}`.trim() || lead.name}
          onSave={(next) => {
            onQualifiersChange?.(next);
            setQualifiersOpen(false);
          }}
        />

        <LeadSlideover
          lead={leadPanelOpen ? leadForPanel : null}
          onClose={() => setLeadPanelOpen(false)}
        />

        {/* Funnel progress */}
        <div className="mt-4 flex items-center gap-1.5">
          {stageOrder.map((s, i) => {
            const active = i <= stageIdx;
            const isCurrent = i === stageIdx;
            const interactive = !isCurrent && !!onStageChange;
            return (
              <button
                key={s}
                type="button"
                disabled={!interactive}
                aria-current={isCurrent ? "step" : undefined}
                aria-label={isCurrent ? `Current stage: ${s}` : `Set stage to ${s}`}
                onClick={() => interactive && onStageChange?.(s)}
                className={`group flex flex-1 flex-col gap-1 rounded-md p-1 -m-1 text-left transition-all duration-150 ${
                  interactive
                    ? "cursor-pointer hover:bg-ai/5 hover:ring-1 hover:ring-ai/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ai"
                    : "cursor-default"
                }`}
              >
                <div
                  className={`h-1.5 rounded-full transition-colors ${
                    active ? (isCurrent ? "bg-ai" : "bg-ai/50") : "bg-border group-hover:bg-ai/30"
                  }`}
                />
                <span
                  className={`text-[10px] font-medium ${
                    isCurrent ? "text-ai" : "text-muted-foreground/60 group-hover:text-foreground"
                  }`}
                >
                  {s}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* (b) Channel tabs */}
      <div className="grid grid-cols-6 border-b border-border">
        {(
          [
            { id: "Text", label: "Text", Icon: MessageSquare },
            { id: "Call", label: "Call", Icon: Phone },
            { id: "Email", label: "Email", Icon: Mail },
            { id: "Facebook", label: "Facebook", Icon: Facebook },
            { id: "Widget", label: "Chat Widget", Icon: MessagesSquare },
            { id: "Activity", label: "Activity", Icon: Activity },
          ] as const
        ).map((c) => {
          const unread = unreadByChannel[c.id] ?? 0;
          return (
            <button
              key={c.id}
              onClick={() => setChannel(c.id)}
              title={c.label}
              aria-label={c.label}
              className={`relative inline-flex items-center justify-center gap-1.5 border-r border-border py-2.5 text-xs transition-colors last:border-r-0 ${
                channel === c.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <c.Icon className="h-4 w-4" />
              {c.id === "Widget" && (
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    lead.chatWidgetOnline ? "bg-success" : "bg-muted-foreground/50"
                  }`}
                  aria-label={lead.chatWidgetOnline ? "Online" : "Offline"}
                />
              )}
              {unread > 0 && (
                <span
                  className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-ai"
                  aria-label="Unread"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* (d) Message thread */}
      {searchOpen && (
        <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-6 py-2">
          <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setSearchQuery("");
                setSearchOpen(false);
              }
            }}
            placeholder="Search messages in this conversation…"
            className="min-w-0 flex-1 bg-transparent text-[12.5px] text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="text-[11px] text-muted-foreground hover:text-foreground"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSearchOpen(false);
            }}
            className="inline-flex h-5 w-5 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Close search"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}
      <MessageThread
        messages={messages}
        channel={channel}
        searchQuery={searchOpen ? searchQuery : ""}
        onCancelScheduled={onCancelScheduled}
        onEditScheduled={handleEditScheduled}
        onReply={handleReply}
      />

      {activeLeadHandoffs && activeLeadHandoffs.length > 0 && (
        <button
          onClick={onOpenTasks}
          className="flex items-center justify-between border-t border-ai/20 bg-ai-soft/60 px-6 py-2 text-left transition-colors hover:bg-ai-soft/60"
        >
          <div className="flex min-w-0 items-center gap-2 text-[12px]">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-ai" />
            <span className="shrink-0 font-medium text-foreground">
              {activeLeadHandoffs.length === 1
                ? "Sofia handoff open"
                : `${activeLeadHandoffs.length} Sofia handoffs open`}
            </span>
            <span className="truncate text-ai">{activeLeadHandoffs[0].title}</span>
          </div>
          <span className="shrink-0 text-[11px] font-medium text-ai">Sync in Tasks →</span>
        </button>
      )}

      {/* (e) Composer / Call dock / Email dock / Widget offline */}
      {channel === "Call" ? (
        <CallDock />
      ) : channel === "Email" ? (
        <EmailDock
          lead={lead}
          composeOpen={composeEmailOpen}
          setComposeOpen={setComposeEmailOpen}
          replyTo={replyEmail}
          onClearReply={() => setReplyEmail(null)}
        />
      ) : channel === "Widget" && !lead.chatWidgetOnline ? (
        <WidgetOfflinePanel
          lastSeen={lead.chatWidgetLastSeen}
          onSwitchToText={() => setChannel("Text")}
        />
      ) : (
        <Composer
          channel={channel === "Facebook" ? "Facebook" : channel === "Widget" ? "Widget" : "Text"}
          widgetOnline={channel === "Widget" ? lead.chatWidgetOnline : undefined}
          composer={composer}
          setComposer={setComposer}
          ownership={ownership}
          onOwnershipChange={onOwnershipChange}
          onSchedule={onSchedule}
          pendingScheduled={pendingScheduled}
          onCancelScheduled={onCancelScheduled}
          onEditScheduled={handleEditScheduled}
          editPrefill={editPrefill}
          replyingTo={replyingTo}
          onClearReply={() => setReplyingTo(null)}
          onSend={(text, media) => {
            onSend?.(text, replyingTo ?? undefined, media);
            setReplyingTo(null);
          }}
        />
      )}
    </div>
  );
}

function ReplyQuote({ replyTo, tone }: { replyTo: ReplyRef; tone: "customer" | "ai" | "human" }) {
  const styles =
    tone === "customer"
      ? "border-border bg-card/60 text-muted-foreground"
      : tone === "ai"
        ? "border-ai/40 bg-card/60 text-foreground/80"
        : "border-border bg-card/10 text-muted-foreground";
  return (
    <div
      className={`mb-1.5 flex items-start gap-1.5 rounded-md border-l-2 px-2 py-1 text-[11px] ${styles}`}
    >
      <CornerDownRight className="mt-[2px] h-3 w-3 shrink-0 opacity-70" />
      <div className="min-w-0">
        <div className="font-medium opacity-80">{replyTo.author}</div>
        <div className="truncate opacity-80">{replyTo.snippet}</div>
      </div>
    </div>
  );
}

function ReplyAction({ onClick, side }: { onClick: () => void; side: "left" | "right" }) {
  return (
    <button
      onClick={onClick}
      title="Reply"
      className={`mt-0.5 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-foreground group-hover:opacity-100 ${
        side === "right" ? "self-end" : "self-start"
      }`}
    >
      <Reply className="h-3 w-3" /> Reply
    </button>
  );
}

function MediaGrid({ media, dark = false }: { media: MediaItem[]; dark?: boolean }) {
  if (!media.length) return null;
  // Telegram-style album: 1 → big, 2 → 2-col, 3 → 1 big + 2 stacked, 4+ → 2-col grid
  const count = media.length;
  const ring = dark ? "ring-white/10" : "ring-black/5";
  const cellCls = `relative overflow-hidden rounded-md ring-1 ${ring} bg-black/5`;
  const Cell = ({ item, className }: { item: MediaItem; className?: string }) => (
    <div className={`${cellCls} ${className ?? ""}`}>
      {item.type === "image" ? (
        <img
          src={item.url}
          alt={item.name ?? ""}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <>
          <video
            src={item.url}
            className="h-full w-full object-cover"
            muted
            playsInline
            preload="metadata"
          />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="rounded-full bg-black/55 p-2 text-white">
              <Play className="h-4 w-4" />
            </span>
          </div>
        </>
      )}
    </div>
  );

  let layout: ReactNode;
  if (count === 1) {
    layout = <Cell item={media[0]} className="aspect-[4/3] w-full" />;
  } else if (count === 2) {
    layout = (
      <div className="grid grid-cols-2 gap-0.5">
        <Cell item={media[0]} className="aspect-square" />
        <Cell item={media[1]} className="aspect-square" />
      </div>
    );
  } else if (count === 3) {
    layout = (
      <div className="grid grid-cols-3 gap-0.5">
        <Cell item={media[0]} className="col-span-2 row-span-2 aspect-square" />
        <Cell item={media[1]} className="aspect-square" />
        <Cell item={media[2]} className="aspect-square" />
      </div>
    );
  } else {
    layout = (
      <div className="grid grid-cols-2 gap-0.5">
        {media.slice(0, 4).map((m, i) => (
          <div key={m.id} className="relative">
            <Cell item={m} className="aspect-square" />
            {i === 3 && count > 4 && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-md bg-black/55 text-base font-semibold text-white">
                +{count - 4}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }
  return <div className="mb-1.5 w-[260px] max-w-full">{layout}</div>;
}

function fmtDuration(s: number) {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${r.toString().padStart(2, "0")}`;
}

function CallBubble({ m, onReply }: { m: ThreadMessage; onReply?: (m: ThreadMessage) => void }) {
  const isAI = m.callKind === "ai";
  const isInbound = m.callDirection === "inbound";
  const align = isAI ? "items-end" : "items-end";
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const tickRef = useRef<number | null>(null);
  const total = m.callDuration ?? 0;

  // Simulated playback when no real audioUrl
  useEffect(() => {
    if (!playing) {
      if (tickRef.current) window.clearInterval(tickRef.current);
      tickRef.current = null;
      return;
    }
    if (m.audioUrl && audioRef.current) {
      void audioRef.current.play().catch(() => setPlaying(false));
      const a = audioRef.current;
      const onTime = () => setProgress(a.duration ? a.currentTime / a.duration : 0);
      const onEnd = () => {
        setPlaying(false);
        setProgress(1);
      };
      a.addEventListener("timeupdate", onTime);
      a.addEventListener("ended", onEnd);
      return () => {
        a.removeEventListener("timeupdate", onTime);
        a.removeEventListener("ended", onEnd);
      };
    }
    // simulate
    tickRef.current = window.setInterval(() => {
      setProgress((p) => {
        const next = p + 1 / (total || 30) / 4;
        if (next >= 1) {
          setPlaying(false);
          return 1;
        }
        return next;
      });
    }, 250);
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
  }, [playing, m.audioUrl, total]);

  const togglePlay = () => {
    if (m.audioUrl && audioRef.current && playing) {
      audioRef.current.pause();
    }
    setPlaying((p) => !p);
  };

  // Static bar heights so SSR/CSR match
  const bars = useMemo(() => {
    const out: number[] = [];
    for (let i = 0; i < 36; i++) {
      // Deterministic pseudo-noise
      const v = Math.sin(i * 1.7 + (isAI ? 0 : 0.6)) * 0.5 + 0.5;
      out.push(0.25 + v * 0.75);
    }
    return out;
  }, [isAI]);

  const playedCount = Math.round(progress * bars.length);
  const elapsedSec = Math.round(progress * total);

  const Icon = isInbound ? PhoneIncoming : PhoneOutgoing;

  return (
    <div className={`group flex flex-col ${align}`}>
      <div
        className={`relative w-[320px] max-w-[80%] rounded-2xl rounded-br-md px-3.5 py-2.5 text-[13px] ${
          isAI
            ? "border-l-2 border-ai bg-ai-soft text-foreground"
            : "bg-primary text-primary-foreground"
        }`}
      >
        {isAI ? (
          <Sparkles className="absolute -left-2.5 -top-2 h-4 w-4 rounded-full bg-card p-0.5 text-ai shadow-sm" />
        ) : null}

        {/* Header */}
        <div
          className={`mb-1.5 flex items-center justify-between gap-2 text-[11px] ${isAI ? "text-muted-foreground" : "text-primary-foreground/80"}`}
        >
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Icon className="h-3.5 w-3.5" />
            {isAI ? "AI Call" : "Human Call"} · {isInbound ? "Inbound" : "Outbound"}
          </span>
          <span className="tabular-nums">{fmtDuration(total)}</span>
        </div>

        {/* Player */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={togglePlay}
            aria-label={playing ? "Pause call" : "Play call"}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
              isAI
                ? "bg-ai text-ai-foreground hover:bg-ai/90"
                : "bg-primary-foreground text-primary hover:bg-primary-foreground/90"
            }`}
          >
            {playing ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5 translate-x-[1px]" />
            )}
          </button>
          <div className="flex h-7 flex-1 items-center gap-[2px]">
            {bars.map((h, i) => (
              <span
                key={i}
                style={{ height: `${Math.round(h * 100)}%` }}
                className={`w-[3px] shrink-0 rounded-sm transition-colors ${
                  i < playedCount
                    ? isAI
                      ? "bg-ai"
                      : "bg-primary-foreground"
                    : isAI
                      ? "bg-ai/25"
                      : "bg-primary-foreground/30"
                }`}
              />
            ))}
          </div>
          <span
            className={`shrink-0 tabular-nums text-[10.5px] ${isAI ? "text-muted-foreground" : "text-primary-foreground/80"}`}
          >
            {fmtDuration(elapsedSec)}
          </span>
        </div>

        {m.audioUrl && <audio ref={audioRef} src={m.audioUrl} preload="none" />}

        {/* Transcript toggle */}
        {m.transcript && m.transcript.length > 0 && (
          <>
            <button
              onClick={() => setOpen((v) => !v)}
              className={`mt-2 inline-flex items-center gap-1 text-[11px] font-medium ${
                isAI ? "text-ai hover:underline" : "text-primary-foreground/90 hover:underline"
              }`}
            >
              {open ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
              {open ? "Hide transcript" : "Show transcript"} · {m.transcript.length} lines
            </button>
            {open && (
              <div
                className={`mt-2 max-h-56 space-y-1.5 overflow-y-auto rounded-md px-2 py-2 text-[12px] leading-snug ${
                  isAI ? "bg-card/60" : "bg-primary-foreground/10"
                }`}
              >
                {m.transcript.map((l, i) => {
                  const labelCls = isAI
                    ? l.speaker === "AI"
                      ? "text-ai"
                      : l.speaker === "Rep"
                        ? "text-foreground"
                        : "text-muted-foreground"
                    : "text-primary-foreground/80";
                  return (
                    <div key={i} className="flex gap-2">
                      <span
                        className={`shrink-0 text-[10.5px] font-semibold uppercase tracking-wider ${labelCls}`}
                      >
                        {l.speaker}
                      </span>
                      <span className={isAI ? "text-foreground" : "text-primary-foreground"}>
                        {l.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
      <div className="flex w-[320px] max-w-[80%] items-center justify-between gap-2">
        <ReplyAction onClick={() => onReply?.(m)} side="left" />
        <div className="flex items-center gap-2">
          {isAI && <AiFeedback messageId={m.id} />}
          <span className="mt-0.5 px-1 text-[10px] text-muted-foreground">
            {isAI ? "Placed by AI" : `Placed by ${m.author ?? "rep"}`}
            {m.time ? ` · ${m.time}` : ""}
          </span>
        </div>
      </div>
    </div>
  );
}

function AiFeedback({ messageId, className = "" }: { messageId: string; className?: string }) {
  const [v, setV] = useState<"up" | "down" | null>(null);
  const set = (next: "up" | "down") => (e: React.MouseEvent) => {
    e.stopPropagation();
    setV((cur) => (cur === next ? null : next));
  };
  return (
    <div className={`inline-flex items-center gap-0.5 ${className}`} data-message-id={messageId}>
      <button
        type="button"
        onClick={set("up")}
        aria-label="Good AI response"
        aria-pressed={v === "up"}
        className={`flex h-5 w-5 items-center justify-center rounded transition-colors ${
          v === "up"
            ? "bg-ai-soft text-ai"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        <ThumbsUp className="h-3 w-3" />
      </button>
      <button
        type="button"
        onClick={set("down")}
        aria-label="Bad AI response"
        aria-pressed={v === "down"}
        className={`flex h-5 w-5 items-center justify-center rounded transition-colors ${
          v === "down"
            ? "bg-destructive/10 text-destructive"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        <ThumbsDown className="h-3 w-3" />
      </button>
    </div>
  );
}

function MessageBubble({
  m,
  onCancelScheduled,
  onEditScheduled,
  onReply,
}: {
  m: ThreadMessage;
  onCancelScheduled?: (id: string) => void;
  onEditScheduled?: (id: string) => void;
  onReply?: (m: ThreadMessage) => void;
}) {
  if (m.role === "system") {
    return <SystemEvent m={m} />;
  }
  if (m.role === "call") {
    return <CallBubble m={m} onReply={onReply} />;
  }
  if (m.role === "email") {
    return <EmailBubble m={m} onReply={onReply} />;
  }
  if (m.role === "facebook") {
    return <ChannelMessageBubble m={m} channel="facebook" onReply={onReply} />;
  }
  if (m.role === "widget") {
    return <ChannelMessageBubble m={m} channel="widget" onReply={onReply} />;
  }
  if (m.role === "scheduled") {
    return (
      <div className="group flex flex-col items-end">
        <div className="relative max-w-[75%] rounded-2xl rounded-br-md border border-dashed border-warning/40 bg-warning/10 px-3.5 py-2 text-[13px] text-warning">
          <Clock className="absolute -left-2.5 -top-2 h-4 w-4 rounded-full bg-card p-0.5 text-warning shadow-sm" />
          {m.replyTo && <ReplyQuote replyTo={m.replyTo} tone="human" />}
          {m.media && m.media.length > 0 && <MediaGrid media={m.media} />}
          {m.text && <div>{m.text}</div>}
          <div className="mt-1.5 flex items-center justify-between gap-3 border-t border-warning/30 pt-1.5 text-[10.5px]">
            <span className="inline-flex items-center gap-1 font-medium text-warning">
              <Clock className="h-3 w-3" /> Scheduled · {m.scheduledFor}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onEditScheduled?.(m.id)}
                className="font-medium text-warning hover:text-warning hover:underline"
              >
                Edit
              </button>
              <span className="text-warning">·</span>
              <button
                onClick={() => onCancelScheduled?.(m.id)}
                className="font-medium text-warning hover:text-warning hover:underline"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
        <span className="mt-0.5 px-1 text-[10px] text-muted-foreground">
          Will send {m.scheduledFor}
        </span>
      </div>
    );
  }
  // customer / ai / human → SMS
  return <ChannelMessageBubble m={m} channel="sms" onReply={onReply} />;
}

function formatStamp(m: ThreadMessage): string {
  const parts = [m.date, m.time].filter(Boolean) as string[];
  return parts.join(" · ");
}

// ───── Unified channel bubble (SMS / Facebook / Chat widget) ─────
const CHANNEL_META = {
  sms: { Icon: MessageSquare, label: "Text" },
  facebook: { Icon: Facebook, label: "Facebook" },
  widget: { Icon: MessagesSquare, label: "Chat widget" },
} as const;

function ChannelMessageBubble({
  m,
  channel,
  onReply: _onReply,
}: {
  m: ThreadMessage;
  channel: "sms" | "facebook" | "widget";
  onReply?: (m: ThreadMessage) => void;
}) {
  void _onReply;
  const { Icon: ChannelIcon, label: channelLabel } = CHANNEL_META[channel];

  // Direction derivation
  const isOutbound =
    channel === "sms" ? m.role === "ai" || m.role === "human" : m.direction === "outbound";

  // Outbound author derivation
  const isAiSent = channel === "sms" ? m.role === "ai" : isOutbound && m.author === "AI";

  // INBOUND
  if (!isOutbound) {
    return (
      <div className="group flex flex-col items-start">
        <div className="max-w-[75%] rounded-2xl rounded-bl-md bg-muted px-3.5 py-2 text-[13px] text-foreground">
          {m.replyTo && <ReplyQuote replyTo={m.replyTo} tone="customer" />}
          {m.media && m.media.length > 0 && <MediaGrid media={m.media} />}
          {m.text && <span>{m.text}</span>}
        </div>
        <span className="mt-1 px-1 text-[10px] tabular-nums text-muted-foreground">
          {formatStamp(m)}
        </span>
      </div>
    );
  }

  // OUTBOUND — AI
  if (isAiSent) {
    return (
      <div className="group flex flex-col items-end">
        <div className="relative max-w-[75%] rounded-2xl rounded-br-md bg-muted px-3.5 py-2 text-[13px] text-foreground">
          <Sparkles className="absolute -left-2.5 -top-2 h-4 w-4 rounded-full bg-card p-0.5 text-ai shadow-sm" />
          {m.replyTo && <ReplyQuote replyTo={m.replyTo} tone="ai" />}
          {m.media && m.media.length > 0 && <MediaGrid media={m.media} />}
          {m.text && <span>{m.text}</span>}
        </div>
        <div className="mt-1 flex w-full max-w-[75%] items-center justify-end gap-2">
          <AiFeedback messageId={m.id} />
          <span className="px-1 text-[10px] tabular-nums text-muted-foreground">
            {formatStamp(m)}
          </span>
        </div>
      </div>
    );
  }

  // OUTBOUND — Human
  return (
    <div className="group flex flex-col items-end">
      <div className="max-w-[75%] rounded-2xl rounded-br-md bg-foreground px-3.5 py-2 text-[13px] text-background">
        {m.replyTo && <ReplyQuote replyTo={m.replyTo} tone="human" />}
        {m.media && m.media.length > 0 && <MediaGrid media={m.media} dark />}
        {m.text && <span>{m.text}</span>}
      </div>
      <span className="mt-1 px-1 text-[10px] tabular-nums text-muted-foreground">
        {formatStamp(m)}
      </span>
    </div>
  );
}

function WidgetOfflinePanel({
  lastSeen,
  onSwitchToText,
}: {
  lastSeen?: string;
  onSwitchToText: () => void;
}) {
  return (
    <div className="border-t border-border bg-card px-6 py-5 shadow-soft">
      <div className="rounded-lg border border-dashed border-border bg-muted/40 p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <WifiOff className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium text-foreground">
              Visitor is offline
              {lastSeen ? (
                <span className="font-normal text-muted-foreground"> · last seen {lastSeen}</span>
              ) : null}
            </p>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              The chat widget can only deliver messages when the visitor is on the site. You can
              reach them by text instead.
            </p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-[1fr_auto] items-center gap-2">
          <div className="rounded-md border border-border bg-card px-3 py-2 text-[12px] text-muted-foreground">
            Composer disabled — visitor is offline
          </div>
          <Button size="sm" onClick={onSwitchToText} className="gap-1.5">
            <MessageSquare className="h-3.5 w-3.5" />
            Send by text instead
          </Button>
        </div>
      </div>
    </div>
  );
}

function MessageThread({
  messages,
  channel = "Text",
  searchQuery = "",
  onCancelScheduled,
  onEditScheduled,
  onReply,
}: {
  messages: ThreadMessage[];
  channel?: "Text" | "Call" | "Email" | "Facebook" | "Widget" | "Activity";
  searchQuery?: string;
  onCancelScheduled?: (id: string) => void;
  onEditScheduled?: (id: string) => void;
  onReply?: (m: ThreadMessage) => void;
}) {
  const filtered = useMemo(() => {
    let base: ThreadMessage[];
    if (channel === "Activity") return messages;
    if (channel === "Call") {
      base = messages.filter(
        (m) => m.role === "call" || (m.role === "system" && m.eventKind === "handoff"),
      );
    } else if (channel === "Email") {
      base = messages.filter((m) => m.role === "email");
    } else if (channel === "Facebook") {
      base = messages.filter((m) => m.role === "facebook");
    } else if (channel === "Widget") {
      base = messages.filter((m) => m.role === "widget");
    } else {
      // Text: hide call/email/facebook/widget bubbles (keep system events)
      base = messages.filter(
        (m) =>
          m.role !== "call" && m.role !== "email" && m.role !== "facebook" && m.role !== "widget",
      );
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter((m) => {
      const hay = [
        m.text,
        m.eventTitle,
        m.eventDetail,
        m.emailSubject,
        m.author,
        ...(m.transcript?.map((t) => t.text) ?? []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [messages, channel, searchQuery]);

  const query = searchQuery.trim();

  const scrollRef = useRef<HTMLDivElement>(null);
  const prevLenRef = useRef(filtered.length);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (filtered.length > prevLenRef.current) {
      const last = filtered[filtered.length - 1];
      const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
      if (nearBottom && last?.time === "now") {
        el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
      }
    }
    prevLenRef.current = filtered.length;
  }, [filtered.length]);

  return (
    <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto bg-background px-6 py-5">
      {query && (
        <div className="mb-3 text-[11.5px] text-muted-foreground">
          {filtered.length === 0
            ? `No messages match "${query}"`
            : `${filtered.length} match${filtered.length === 1 ? "" : "es"} for "${query}"`}
        </div>
      )}
      {filtered.length === 0 && !query ? (
        <div className="flex h-full items-center justify-center">
          <div className="rounded-xl border border-dashed border-border bg-card/50 px-6 py-8 text-center">
            {channel === "Facebook" ? (
              <Facebook className="mx-auto h-5 w-5 text-muted-foreground" />
            ) : channel === "Widget" ? (
              <MessagesSquare className="mx-auto h-5 w-5 text-muted-foreground" />
            ) : (
              <Phone className="mx-auto h-5 w-5 text-muted-foreground" />
            )}
            <p className="mt-2 text-[13px] font-medium text-foreground">
              {channel === "Widget"
                ? "No chat widget history"
                : `No ${channel.toLowerCase()} history`}
            </p>
            <p className="mt-0.5 text-[11.5px] text-muted-foreground">
              {channel === "Call"
                ? "AI and human calls will appear here."
                : channel === "Facebook"
                  ? "Messages from Facebook will appear here."
                  : channel === "Widget"
                    ? "On-site chat conversations will appear here."
                    : "Nothing yet in this channel."}
            </p>
          </div>
        </div>
      ) : channel === "Activity" ? (
        <ActivityTimeline messages={filtered} />
      ) : (
        <div className="flex w-full flex-col gap-3">
          {filtered.map((m, i) => {
            const showDate = m.date && (i === 0 || filtered[i - 1].date !== m.date);
            return (
              <div key={m.id} className="flex flex-col gap-2">
                {showDate && (
                  <div className="flex items-center gap-3 py-1">
                    <div className="h-px flex-1 bg-border" />
                    <span className="text-[10px] font-medium text-muted-foreground">{m.date}</span>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                )}
                <MessageBubble
                  m={m}
                  onCancelScheduled={onCancelScheduled}
                  onEditScheduled={onEditScheduled}
                  onReply={onReply}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function activityLabel(m: ThreadMessage): { title: string; preview?: string } {
  if (m.role === "call") {
    const dir = m.callDirection === "outbound" ? "Outbound" : "Inbound";
    const who = m.callKind === "ai" ? "AI" : "Human";
    const dur = m.callDuration
      ? ` · ${Math.floor(m.callDuration / 60)}m ${m.callDuration % 60}s`
      : "";
    return { title: `${dir} ${who.toLowerCase()} call${dur}` };
  }
  if (m.role === "email") {
    const dir = m.emailDirection === "outbound" ? "Email sent" : "Email received";
    return { title: dir, preview: m.emailSubject };
  }
  if (m.role === "facebook") {
    const dir = m.direction === "outbound" ? "Facebook sent" : "Facebook received";
    return { title: dir, preview: m.text };
  }
  if (m.role === "widget") {
    const dir = m.direction === "outbound" ? "Widget sent" : "Widget received";
    return { title: dir, preview: m.text };
  }
  if (m.role === "scheduled") {
    return { title: "Scheduled message", preview: m.scheduledFor };
  }
  if (m.role === "system") {
    return { title: m.eventTitle ?? "Update", preview: m.eventDetail };
  }
  if (m.role === "customer") return { title: "Customer replied", preview: m.text };
  if (m.role === "ai") return { title: "AI sent message", preview: m.text };
  if (m.role === "human") return { title: `${m.author ?? "You"} sent message`, preview: m.text };
  return { title: "Activity", preview: m.text };
}

function activityIcon(m: ThreadMessage) {
  if (m.role === "call") {
    if (m.callKind === "ai") return BotMessageSquare;
    return m.callDirection === "outbound" ? PhoneOutgoing : PhoneIncoming;
  }
  if (m.role === "email") {
    return m.emailDirection === "outbound" ? Send : MailOpen;
  }
  if (m.role === "facebook") return Facebook;
  if (m.role === "widget") return MessagesSquare;
  if (m.role === "scheduled") return Clock;
  if (m.role === "system") {
    const k = m.eventKind;
    if (k === "appointment") return Calendar;
    if (k === "score") return Sparkles;
    if (k === "ownership") return UserCheck;
    if (k === "handoff") return AlertCircle;
    return Tag;
  }
  if (m.role === "customer") return Reply;
  if (m.role === "ai") return Sparkles;
  if (m.role === "human") return UserIcon;
  return Tag;
}

function activityTone(m: ThreadMessage): string {
  // Calls — AI/Human outbound = ai; inbound = muted
  if (m.role === "call") {
    if (m.callKind === "ai") return "text-ai bg-ai/15";
    if (m.callDirection === "outbound") return "text-foreground bg-muted";
    return "text-muted-foreground bg-muted/60";
  }
  // Emails — outbound = ai; inbound = muted
  if (m.role === "email") {
    return m.emailDirection === "outbound"
      ? "text-ai bg-ai/15"
      : "text-muted-foreground bg-muted/60";
  }
  // Facebook/Widget — outbound = ai; inbound = muted
  if (m.role === "facebook" || m.role === "widget") {
    return m.direction === "outbound" ? "text-ai bg-ai/15" : "text-muted-foreground bg-muted/60";
  }
  // Scheduled — pending = warning
  if (m.role === "scheduled") return "text-amber-700 dark:text-warning bg-warning/15";
  // AI/Human sends on SMS — outbound = colored
  if (m.role === "ai") return "text-ai bg-ai/15";
  if (m.role === "human") return "text-foreground bg-muted";
  // Customer received — muted
  if (m.role === "customer") return "text-muted-foreground bg-muted/60";
  // System events — semantic by kind
  if (m.role === "system") {
    if (m.eventKind === "appointment") return "text-success bg-success/15";
    if (m.eventKind === "handoff") return "text-destructive bg-destructive/15";
    if (m.eventKind === "score") return "text-ai bg-ai/15";
    if (m.eventKind === "ownership") return "text-foreground bg-muted";
    return "text-muted-foreground bg-muted/60";
  }
  return "text-muted-foreground bg-muted/60";
}

function isReceived(m: ThreadMessage): boolean {
  if (m.role === "customer") return true;
  if (m.role === "email") return m.emailDirection !== "outbound";
  if (m.role === "facebook" || m.role === "widget") return m.direction !== "outbound";
  if (m.role === "call") return m.callKind !== "ai" && m.callDirection !== "outbound";
  return false;
}

function groupByDay(messages: ThreadMessage[]): { label: string; items: ThreadMessage[] }[] {
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const normalize = (raw?: string): string => {
    if (!raw) return "Earlier";
    const parsed = new Date(raw);
    if (!isNaN(parsed.getTime())) {
      if (sameDay(parsed, today)) return "Today";
      if (sameDay(parsed, yesterday)) return "Yesterday";
    }
    return raw;
  };

  const groups: { label: string; items: ThreadMessage[] }[] = [];
  let current: { label: string; items: ThreadMessage[] } | null = null;
  for (const m of messages) {
    const label = normalize(m.date);
    if (!current || current.label !== label) {
      current = { label, items: [] };
      groups.push(current);
    }
    current.items.push(m);
  }
  return groups;
}

function DateDivider({ label }: { label: string }) {
  return (
    <li className="relative flex items-center gap-3 py-3">
      <span className="ml-[6px] inline-flex items-center rounded-full bg-ai-soft px-2 py-0.5 text-[10.5px] font-semibold tracking-wide text-ai">
        {label}
      </span>
      <span className="h-px flex-1 bg-border" />
    </li>
  );
}

function ActivityTimeline({ messages }: { messages: ThreadMessage[] }) {
  const groups = useMemo(() => groupByDay(messages), [messages]);

  return (
    <ol className="relative flex w-full flex-col pl-1">
      {groups.map((group, gIdx) => {
        const isLastGroup = gIdx === groups.length - 1;
        return (
          <div key={`${group.label}-${gIdx}`}>
            <DateDivider label={group.label} />
            {group.items.map((m, idx) => {
              const Icon = activityIcon(m);
              const { title, preview } = activityLabel(m);
              const tone = activityTone(m);
              const received = isReceived(m);
              const isLastItem = idx === group.items.length - 1;
              const isLast = isLastGroup && isLastItem;
              return (
                <li key={m.id} className="relative flex gap-3.5 pb-4 last:pb-0">
                  {!isLast && (
                    <span
                      className="absolute left-[13px] top-7 bottom-0 w-px bg-border"
                      aria-hidden
                    />
                  )}
                  <div
                    className={`relative z-10 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ring-4 ring-background ${tone}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span
                        className={`truncate text-[12.5px] ${
                          received
                            ? "font-medium text-foreground/85"
                            : "font-semibold text-foreground"
                        }`}
                      >
                        {title}
                      </span>
                      {m.time && (
                        <span className="ml-auto shrink-0 text-[11px] tabular-nums text-muted-foreground">
                          {m.time}
                          {m.date ? ` · ${m.date}` : ""}
                        </span>
                      )}
                    </div>
                    {preview && (
                      <div className="mt-1.5 rounded-lg border border-border bg-muted/30 px-3 py-2 text-[12.5px] leading-relaxed text-foreground/85">
                        {preview}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </div>
        );
      })}
    </ol>
  );
}

function SystemEvent({ m }: { m: ThreadMessage }) {
  const kind = m.eventKind ?? "status";
  const Icon =
    kind === "appointment"
      ? Calendar
      : kind === "score"
        ? Sparkles
        : kind === "ownership"
          ? UserCheck
          : kind === "handoff"
            ? AlertCircle
            : kind === "scheduled"
              ? Clock
              : Tag;
  const title = m.eventTitle ?? m.text;
  const detail = m.eventDetail;
  // Animate on insertion: events created via runtime handlers carry time === "now".
  const isNew = m.time === "now";
  return (
    <div
      className={`my-2 flex items-center gap-3 rounded-md ${isNew ? "ccb-event-in ccb-event-highlight" : ""}`}
    >
      <div className="h-px flex-1 bg-border" />
      <div className="flex items-center gap-2 px-1 py-2 text-[12px]">
        <Icon className="h-[14px] w-[14px] text-muted-foreground" />
        <span className="font-medium text-foreground">{title}</span>
        {detail && (
          <>
            <span className="text-muted-foreground">·</span>
            {kind === "score" ? (
              <ScoreDetail detail={detail} />
            ) : (
              <span className="text-muted-foreground">{detail}</span>
            )}
          </>
        )}
        {m.time && (
          <>
            <span className="text-muted-foreground">·</span>
            <span className="text-[11px] tabular-nums text-muted-foreground">{m.time}</span>
          </>
        )}
      </div>
      <div className="h-px flex-1 bg-border" />
    </div>
  );
}

function ScoreDetail({ detail }: { detail: string }) {
  // Tint numbers and arrows green; rest slate.
  const parts = detail.split(/(\d+|↑|↓)/g);
  return (
    <span className="text-muted-foreground">
      {parts.map((p, i) =>
        /^(\d+|↑|↓)$/.test(p) ? (
          <span key={i} className="font-medium text-success">
            {p}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </span>
  );
}

// ============================================================
// Call Dock — replaces composer when channel === "Call"
// ============================================================
type CallDockKind = "ai" | "human";
type CallState = { kind: CallDockKind; phase: "calling" | "in-call"; startedAt: number } | null;

function CallDock() {
  const [call, setCall] = useState<CallState>(null);
  const [, force] = useState(0);

  // Auto-connect after 2.5s of "calling"
  useEffect(() => {
    if (!call || call.phase !== "calling") return;
    const t = setTimeout(() => {
      setCall((c) =>
        c && c.phase === "calling" ? { ...c, phase: "in-call", startedAt: Date.now() } : c,
      );
    }, 2500);
    return () => clearTimeout(t);
  }, [call?.phase, call?.kind]);

  // Ticker for in-call duration + waveform reanimation
  useEffect(() => {
    if (!call || call.phase !== "in-call") return;
    const t = setInterval(() => force((n) => n + 1), 250);
    return () => clearInterval(t);
  }, [call?.phase]);

  if (!call) {
    return (
      <div className="border-t border-border bg-card px-6 py-4 shadow-soft">
        <div className="mb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Start a call
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setCall({ kind: "ai", phase: "calling", startedAt: Date.now() })}
            className="group flex items-center justify-center gap-2 rounded-lg border border-ai/30 bg-ai-soft px-4 py-3 text-[13px] font-medium text-ai transition-all hover:bg-ai/10 hover:shadow-sm"
          >
            <Sparkles className="h-4 w-4" />
            AI Call
          </button>
          <button
            onClick={() => setCall({ kind: "human", phase: "calling", startedAt: Date.now() })}
            className="group flex items-center justify-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-[13px] font-medium text-primary transition-all hover:bg-primary/10 hover:shadow-sm"
          >
            <UserIcon className="h-4 w-4" />
            Human Call
          </button>
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">
          AI Call places an autonomous call with Sofia. Human Call dials from your device.
        </p>
      </div>
    );
  }

  const isAI = call.kind === "ai";
  const accent = isAI ? "ai" : "primary";
  const elapsed = call.phase === "in-call" ? Math.floor((Date.now() - call.startedAt) / 1000) : 0;
  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");

  return (
    <div className={`border-t border-border bg-card px-6 py-4 shadow-soft`}>
      <div
        className={`flex items-center gap-4 rounded-lg border px-4 py-3 ${
          isAI ? "border-ai/30 bg-ai-soft" : "border-primary/30 bg-primary/5"
        }`}
      >
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
            isAI ? "bg-ai text-ai-foreground" : "bg-primary text-primary-foreground"
          } ${call.phase === "calling" ? "animate-pulse" : ""}`}
        >
          {isAI ? <Sparkles className="h-5 w-5" /> : <Phone className="h-5 w-5" />}
        </div>

        <div className="min-w-0 flex-1">
          <div className={`text-[12px] font-semibold text-${accent}`}>
            {isAI ? "Sofia (AI)" : "You"}
          </div>
          {call.phase === "calling" ? (
            <div className="mt-0.5 flex items-center gap-2 text-[12px] text-muted-foreground">
              <span>Calling</span>
              <span className="inline-flex gap-0.5">
                <span className="h-1 w-1 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
                <span className="h-1 w-1 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
                <span className="h-1 w-1 animate-bounce rounded-full bg-muted-foreground" />
              </span>
            </div>
          ) : (
            <div className="mt-1 flex items-center gap-3">
              <LiveWaveform accent={accent} />
              <span className="shrink-0 font-mono text-[12px] tabular-nums text-foreground">
                {mm}:{ss}
              </span>
            </div>
          )}
        </div>

        <Button variant="destructive" size="sm" onClick={() => setCall(null)} className="h-9 px-3">
          <PhoneOff className="h-3.5 w-3.5" />
          {call.phase === "calling" ? "Cancel" : "End"}
        </Button>
      </div>
    </div>
  );
}

function LiveWaveform({ accent }: { accent: string }) {
  const bars = 28;
  return (
    <div className="flex h-6 flex-1 items-center gap-[2px]">
      {Array.from({ length: bars }).map((_, i) => {
        const h = 25 + Math.abs(Math.sin(Date.now() / 180 + i * 0.7)) * 75;
        return (
          <span
            key={i}
            className={`w-[2px] rounded-full bg-${accent}`}
            style={{ height: `${h}%`, opacity: 0.55 + (h / 100) * 0.45 }}
          />
        );
      })}
    </div>
  );
}

function Composer({
  composer,
  setComposer,
  ownership,
  onOwnershipChange,
  onSchedule,
  pendingScheduled,
  onCancelScheduled,
  onEditScheduled,
  editPrefill,
  replyingTo,
  onClearReply,
  onSend,
  channel = "Text",
  widgetOnline,
}: {
  composer: string;
  setComposer: (s: string) => void;
  ownership: OwnershipState;
  onOwnershipChange: (s: OwnershipState) => void;
  onSchedule?: (text: string, whenLabel: string) => void;
  pendingScheduled?: ThreadMessage[];
  onCancelScheduled?: (id: string) => void;
  onEditScheduled?: (id: string) => void;
  editPrefill?: { label: string; nonce: number } | null;
  replyingTo?: ReplyRef | null;
  onClearReply?: () => void;
  onSend?: (text: string, media?: MediaItem[]) => void;
  channel?: "Text" | "Facebook" | "Widget";
  widgetOnline?: boolean;
}) {
  const [pendingMedia, setPendingMedia] = useState<MediaItem[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  useEffect(() => {
    setTemplates(loadTemplates());
  }, []);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editText, setEditText] = useState("");
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveTitle, setSaveTitle] = useState("");
  const [aiSuggestOpen, setAiSuggestOpen] = useState(false);
  const updateTemplates = (next: Template[]) => {
    setTemplates(next);
    persistTemplates(next);
  };
  const handleDeleteTemplate = (id: string) => {
    updateTemplates(templates.filter((t) => t.id !== id));
    if (editingTemplate?.id === id) setEditingTemplate(null);
  };
  const handleOpenEdit = (t: Template) => {
    setEditingTemplate(t);
    setEditTitle(t.title);
    setEditText(t.text);
  };
  const handleSaveEdit = () => {
    if (!editingTemplate) return;
    const title = editTitle.trim();
    const text = editText.trim();
    if (!title || !text) return;
    updateTemplates(
      templates.map((t) => (t.id === editingTemplate.id ? { ...t, title, text } : t)),
    );
    setEditingTemplate(null);
  };
  const handleSaveNewTemplate = () => {
    const title = saveTitle.trim();
    if (!title || !composer.trim()) return;
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `tpl-${Date.now()}`;
    updateTemplates([...templates, { id, title, text: composer }]);
    setSaveTitle("");
    setSaveOpen(false);
    toast.success("Template saved");
  };
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadTimersRef = useRef<Record<string, ReturnType<typeof setInterval>>>({});

  const clearUploadTimer = (id: string) => {
    const t = uploadTimersRef.current[id];
    if (t) {
      clearInterval(t);
      delete uploadTimersRef.current[id];
    }
  };

  // Revoke object URLs + clear timers when component unmounts
  useEffect(() => {
    return () => {
      pendingMedia.forEach((m) => {
        if (m.url.startsWith("blob:")) URL.revokeObjectURL(m.url);
      });
      Object.keys(uploadTimersRef.current).forEach(clearUploadTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startUploadSim = (id: string) => {
    // Simulate progress: ~2.5s total, ticking every 120ms with small jitter
    const timer = setInterval(() => {
      setPendingMedia((cur) =>
        cur.map((m) => {
          if (m.id !== id || !m.uploading) return m;
          const inc = 4 + Math.random() * 9;
          const next = Math.min(100, (m.progress ?? 0) + inc);
          if (next >= 100) {
            clearUploadTimer(id);
            return { ...m, progress: 100, uploading: false };
          }
          return { ...m, progress: next };
        }),
      );
    }, 120);
    uploadTimersRef.current[id] = timer;
  };

  const addFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const next: MediaItem[] = [];
    Array.from(files).forEach((file) => {
      const isImage = file.type.startsWith("image/");
      const isVideo = file.type.startsWith("video/");
      if (!isImage && !isVideo) return;
      next.push({
        id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type: isImage ? "image" : "video",
        url: URL.createObjectURL(file),
        name: file.name,
        progress: 0,
        uploading: true,
      });
    });
    if (next.length === 0) {
      toast.error("Only images and videos are supported");
      return;
    }
    setPendingMedia((cur) => {
      const merged = [...cur, ...next].slice(0, 10);
      // Start sim only for items that survived the slice
      const ids = new Set(merged.map((m) => m.id));
      next.forEach((m) => {
        if (ids.has(m.id)) startUploadSim(m.id);
      });
      return merged;
    });
  };

  const removeMedia = (id: string) => {
    clearUploadTimer(id);
    setPendingMedia((cur) => {
      const target = cur.find((m) => m.id === id);
      if (target && target.url.startsWith("blob:")) URL.revokeObjectURL(target.url);
      return cur.filter((m) => m.id !== id);
    });
  };

  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [prefillLabel, setPrefillLabel] = useState<string>("");

  // When parent signals an "edit scheduled", open popover with prefilled label.
  const lastNonceRef = useRef<number | null>(null);
  useEffect(() => {
    if (!editPrefill) return;
    if (lastNonceRef.current === editPrefill.nonce) return;
    lastNonceRef.current = editPrefill.nonce;
    setPrefillLabel(editPrefill.label);
    setScheduleOpen(true);
  }, [editPrefill]);

  const [isEnhancing, setIsEnhancing] = useState(false);
  // Auto-pause countdown (3 minutes). Active only when AI Owned and user is typing.
  const [secondsLeft, setSecondsLeft] = useState(0);
  const isPaused = ownership === "AI Owned" && secondsLeft > 0;

  // Tick countdown
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [secondsLeft]);

  // Keystroke handler: start countdown only when idle. Never reset a running timer.
  const handleComposerChange = (val: string) => {
    setComposer(val);
    if (ownership === "AI Owned" && secondsLeft === 0) setSecondsLeft(180);
  };

  // Keyboard shortcuts: T = take over, H = hand back/resume
  // Keyboard pulse: which button is the keyboard-feedback flash on?
  const [kbdPulse, setKbdPulse] = useState<"take" | "hand" | null>(null);
  const prefersReduced = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();
      const delay = prefersReduced ? 0 : 180;
      if (key === "t") {
        if (ownership !== "Human Owned") {
          e.preventDefault();
          setKbdPulse("take");
          window.setTimeout(() => setKbdPulse(null), 200);
          window.setTimeout(() => {
            setSecondsLeft(0);
            onOwnershipChange("Human Owned");
          }, delay);
        }
      } else if (key === "h") {
        if (ownership === "Human Owned" || ownership === "Handoff") {
          e.preventDefault();
          setKbdPulse("hand");
          window.setTimeout(() => setKbdPulse(null), 200);
          window.setTimeout(() => onOwnershipChange("AI Owned"), delay);
        }
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [ownership, onOwnershipChange, prefersReduced]);

  const handleSend = () => {
    const text = composer.trim();
    if (!text && pendingMedia.length === 0) {
      toast.error("Composer is empty");
      return;
    }
    if (pendingMedia.some((m) => m.uploading)) {
      toast.error("Wait for uploads to finish");
      return;
    }
    // Strip transient upload fields before handing off
    const cleanMedia = pendingMedia.map(({ progress: _p, uploading: _u, ...rest }) => rest);
    onSend?.(text, cleanMedia.length > 0 ? cleanMedia : undefined);
    toast.success(replyingTo ? "Reply sent" : "Message sent");
    setComposer("");
    setPendingMedia([]);
    setSecondsLeft(0);
  };

  const handleSchedule = (whenLabel: string) => {
    setScheduleOpen(false);
    if (!composer.trim()) {
      toast.error("Composer is empty");
      return;
    }
    onSchedule?.(composer.trim(), whenLabel);
    toast.success(`Scheduled · ${whenLabel}`);
    setComposer("");
    setSecondsLeft(0);
  };

  const handleAiEnhance = () => {
    const text = composer.trim();
    if (!text) {
      toast.error("Type something first to enhance");
      return;
    }
    setIsEnhancing(true);
    // Simulate async AI enhancement
    window.setTimeout(() => {
      const enhanced = text
        .replace(/\bi\b/g, "I")
        .replace(/\bdont\b/gi, "don't")
        .replace(/\bwont\b/gi, "won't")
        .replace(/\bthx\b/gi, "thank you")
        .replace(/\bpls\b/gi, "please")
        .replace(/\bur\b/gi, "your")
        .replace(/\bu\b/gi, "you")
        .replace(/^\w/, (c) => c.toUpperCase())
        .replace(/\.\s+\w/g, (m) => m.toUpperCase())
        .trim();
      setComposer(enhanced);
      setIsEnhancing(false);
      toast.success("Text enhanced");
    }, 800);
  };

  return (
    <div className="border-t border-border bg-card shadow-soft">
      {/* Composer Control Bar — full width of composer area */}
      <ControlBar
        ownership={ownership}
        isPaused={isPaused}
        secondsLeft={secondsLeft}
        onTakeOver={() => {
          setSecondsLeft(0);
          onOwnershipChange("Human Owned");
        }}
        onHandBack={() => onOwnershipChange("AI Owned")}
        kbdPulse={kbdPulse}
      />
      {channel !== "Text" && (
        <div className="flex items-center justify-between border-b border-border bg-muted/30 px-6 py-1.5 text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
            {channel === "Facebook" ? (
              <Facebook className="h-3 w-3 text-primary" />
            ) : (
              <MessagesSquare className="h-3 w-3 text-primary" />
            )}
            Replying via {channel === "Facebook" ? "Facebook" : "Chat Widget"}
          </span>
          {channel === "Widget" && (
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <span
                className={`h-1.5 w-1.5 rounded-full ${widgetOnline ? "bg-success" : "bg-muted-foreground/50"}`}
              />
              {widgetOnline ? "Online now" : "Offline"}
            </span>
          )}
        </div>
      )}
      <div className="px-6 py-3">
        {/* Replying-to preview */}
        {replyingTo && (
          <div className="mb-2 flex items-start gap-2 rounded-md border-l-2 border-ai bg-ai-soft px-2.5 py-1.5 text-[11.5px]">
            <Reply className="mt-[3px] h-3 w-3 shrink-0 text-ai" />
            <div className="min-w-0 flex-1">
              <div className="font-medium text-foreground">Replying to {replyingTo.author}</div>
              <div className="truncate text-ai">{replyingTo.snippet}</div>
            </div>
            <button
              onClick={onClearReply}
              className="shrink-0 rounded p-0.5 text-ai hover:bg-ai-soft hover:text-ai"
              title="Cancel reply"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {pendingScheduled && pendingScheduled.length > 0 && (
          <div className="mb-2 flex flex-col gap-1.5">
            <span className="text-[10px] font-medium uppercase tracking-wider text-warning">
              {pendingScheduled.length === 1
                ? "Scheduled message"
                : `${pendingScheduled.length} scheduled messages`}
            </span>
            {pendingScheduled.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-2 rounded-md border border-dashed border-warning/40 bg-warning/10 px-2.5 py-1.5 text-[11.5px]"
              >
                <Clock className="h-3 w-3 shrink-0 text-warning" />
                <span className="shrink-0 font-medium text-warning">{p.scheduledFor}</span>
                <span className="text-warning">·</span>
                <span className="min-w-0 flex-1 truncate text-warning">{p.text}</span>
                <button
                  onClick={() => onEditScheduled?.(p.id)}
                  className="shrink-0 rounded px-1.5 py-0.5 font-medium text-warning hover:bg-warning/20 hover:text-warning"
                >
                  Edit
                </button>
                <button
                  onClick={() => onCancelScheduled?.(p.id)}
                  className="shrink-0 rounded px-1.5 py-0.5 font-medium text-warning hover:bg-warning/20 hover:text-warning"
                >
                  Cancel
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Templates */}
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Templates
          </span>
          {templates.length === 0 ? (
            <span className="text-[11px] italic text-muted-foreground">
              No templates yet — save one from the composer.
            </span>
          ) : (
            templates.map((t) => (
              <div
                key={t.id}
                className="group/tpl inline-flex items-center rounded-full border border-border bg-muted/40 pl-2.5 pr-1 text-[11px] font-medium text-foreground transition-colors hover:border-foreground/20"
              >
                <button onClick={() => setComposer(t.text)} className="py-1 pr-1.5" title={t.text}>
                  {t.title}
                </button>
                <Popover
                  open={editingTemplate?.id === t.id}
                  onOpenChange={(o) => {
                    if (!o) setEditingTemplate(null);
                    else handleOpenEdit(t);
                  }}
                >
                  <PopoverTrigger asChild>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenEdit(t);
                      }}
                      className="rounded p-0.5 text-muted-foreground opacity-0 transition-opacity group-hover/tpl:opacity-100 hover:bg-background hover:text-foreground"
                      aria-label={`Edit template: ${t.title}`}
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent align="start" className="w-80 p-4">
                    <div className="space-y-3">
                      <div>
                        <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Title
                        </label>
                        <input
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value.slice(0, 40))}
                          className="mt-1 block w-full rounded-md border border-border bg-background px-2 py-1.5 text-[13px] outline-none focus:border-ai/40 focus:ring-2 focus:ring-ai/20"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Message
                        </label>
                        <textarea
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          rows={5}
                          className="mt-1 block w-full resize-none rounded-md border border-border bg-background px-2 py-1.5 text-[12px] outline-none focus:border-ai/40 focus:ring-2 focus:ring-ai/20"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="ghost" onClick={() => setEditingTemplate(null)}>
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          onClick={handleSaveEdit}
                          disabled={!editTitle.trim() || !editText.trim()}
                        >
                          Save
                        </Button>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteTemplate(t.id);
                  }}
                  className="rounded p-0.5 text-muted-foreground opacity-0 transition-opacity group-hover/tpl:opacity-100 hover:bg-background hover:text-destructive"
                  aria-label={`Delete template: ${t.title}`}
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="rounded-xl border border-border bg-card shadow-sm focus-within:border-ai/40 focus-within:ring-2 focus-within:ring-ai/20">
          {pendingMedia.length > 0 && (
            <div className="flex flex-wrap gap-1.5 border-b border-border px-2.5 pt-2.5 pb-1">
              {pendingMedia.map((m) => (
                <div
                  key={m.id}
                  className="group/media relative h-16 w-16 overflow-hidden rounded-md border border-border bg-muted"
                  title={m.name}
                >
                  {m.type === "image" ? (
                    <img src={m.url} alt={m.name ?? ""} className="h-full w-full object-cover" />
                  ) : (
                    <>
                      <video
                        src={m.url}
                        className="h-full w-full object-cover"
                        muted
                        playsInline
                        preload="metadata"
                      />
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <span className="rounded-full bg-black/55 p-1 text-white">
                          <Play className="h-3 w-3" />
                        </span>
                      </div>
                    </>
                  )}
                  {m.uploading && (
                    <>
                      <div className="pointer-events-none absolute inset-0 bg-black/45" />
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <span className="text-[10px] font-semibold tabular-nums text-white">
                          {Math.round(m.progress ?? 0)}%
                        </span>
                      </div>
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-card/20">
                        <div
                          className="h-full bg-ai transition-[width] duration-150 ease-linear"
                          style={{ width: `${Math.round(m.progress ?? 0)}%` }}
                        />
                      </div>
                    </>
                  )}
                  <button
                    onClick={() => removeMedia(m.id)}
                    className="absolute right-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white opacity-90 hover:bg-black/80"
                    title={m.uploading ? "Cancel upload" : "Remove"}
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                  {!m.uploading && (
                    <span className="absolute bottom-0.5 left-0.5 rounded bg-black/55 px-1 py-[1px] text-[8.5px] font-medium uppercase tracking-wider text-white">
                      {m.type === "image" ? "img" : "vid"}
                    </span>
                  )}
                </div>
              ))}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex h-16 w-16 items-center justify-center rounded-md border border-dashed border-border text-muted-foreground hover:border-ai/40 hover:bg-ai-soft hover:text-ai"
                title="Add more"
              >
                <Paperclip className="h-4 w-4" />
              </button>
            </div>
          )}
          <textarea
            value={composer}
            onChange={(e) => handleComposerChange(e.target.value)}
            placeholder="Write a reply, or let AI handle it..."
            rows={2}
            className="block w-full resize-none bg-transparent px-3.5 py-2.5 text-[13px] text-foreground placeholder:text-muted-foreground outline-none"
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                handleSend();
              }
            }}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            multiple
            className="hidden"
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <div className="flex items-center justify-between px-2 pb-1.5">
            <div className="flex items-center gap-0.5 text-muted-foreground">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="rounded p-1.5 hover:bg-muted hover:text-foreground"
                title="Attach images or videos"
              >
                <Paperclip className="h-3.5 w-3.5" />
              </button>
              <Popover
                open={saveOpen}
                onOpenChange={(o) => {
                  setSaveOpen(o);
                  if (!o) setSaveTitle("");
                }}
              >
                <PopoverTrigger asChild>
                  <button
                    disabled={!composer.trim()}
                    className="rounded p-1.5 hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                    title={composer.trim() ? "Save as template" : "Write a message first"}
                  >
                    <Save className="h-3.5 w-3.5" />
                  </button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-80 p-4">
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Template title
                      </label>
                      <input
                        autoFocus
                        value={saveTitle}
                        onChange={(e) => setSaveTitle(e.target.value.slice(0, 40))}
                        placeholder="e.g. OTD pricing"
                        className="mt-1 block w-full rounded-md border border-border bg-background px-2 py-1.5 text-[13px] outline-none focus:border-ai/40 focus:ring-2 focus:ring-ai/20"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSaveNewTemplate();
                        }}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Preview
                      </label>
                      <div className="mt-1 max-h-[72px] overflow-hidden rounded-md bg-muted/50 px-2 py-1.5 text-[12px] leading-snug text-muted-foreground line-clamp-3">
                        {composer || <span className="italic">Empty</span>}
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setSaveOpen(false);
                          setSaveTitle("");
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={handleSaveNewTemplate}
                        disabled={!saveTitle.trim() || !composer.trim()}
                      >
                        Save
                      </Button>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
              <div className="relative">
                <button
                  onClick={() => setScheduleOpen((v) => !v)}
                  className={`rounded p-1.5 hover:bg-muted hover:text-foreground ${scheduleOpen ? "bg-muted text-foreground" : ""}`}
                  title="Schedule send"
                >
                  <Clock className="h-3.5 w-3.5" />
                </button>
                {scheduleOpen && (
                  <SchedulePopover
                    initialLabel={prefillLabel}
                    onClose={() => {
                      setScheduleOpen(false);
                      setPrefillLabel("");
                    }}
                    onPick={(label) => {
                      setPrefillLabel("");
                      handleSchedule(label);
                    }}
                  />
                )}
              </div>
              <Popover open={aiSuggestOpen} onOpenChange={setAiSuggestOpen}>
                <PopoverTrigger asChild>
                  <button
                    className="inline-flex items-center gap-1 rounded p-1.5 text-[11px] font-medium text-ai hover:bg-ai-soft"
                    title="AI suggestion"
                    aria-label="AI suggestion"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    AI suggest
                  </button>
                </PopoverTrigger>
                <PopoverContent side="top" align="end" className="w-60 p-1.5">
                  <div className="px-1.5 pb-1 pt-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Suggest a rewrite
                  </div>
                  {draftChips.map((c) => (
                    <button
                      key={c.tone}
                      onClick={() => {
                        setComposer(c.text);
                        setAiSuggestOpen(false);
                      }}
                      className="block w-full rounded-md px-2 py-1.5 text-left hover:bg-ai-soft"
                    >
                      <div className="flex items-center gap-1.5 text-[12px] font-medium text-foreground">
                        <Sparkles className="h-3 w-3 text-ai" /> {c.tone}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
                        {c.text}
                      </div>
                    </button>
                  ))}
                </PopoverContent>
              </Popover>
              <button
                onClick={handleAiEnhance}
                disabled={isEnhancing || !composer.trim()}
                className="inline-flex items-center gap-1 rounded p-1.5 text-[11px] font-medium text-ai hover:bg-ai-soft disabled:opacity-50 disabled:cursor-not-allowed"
                title="AI Enhance"
              >
                <Sparkles className={`h-3.5 w-3.5 ${isEnhancing ? "animate-pulse" : ""}`} />
                AI Enhance
              </button>
            </div>
            <button
              onClick={handleSend}
              className="rounded-md bg-ai px-4 py-1.5 text-xs font-medium text-white hover:bg-ai/90"
            >
              Send
            </button>
          </div>
        </div>
        <p className="mt-1.5 text-[10px] text-muted-foreground">
          Cmd+Enter to send · T to take over · H to hand back
        </p>
      </div>
    </div>
  );
}

function ControlBar({
  ownership,
  isPaused,
  secondsLeft,
  onTakeOver,
  onHandBack,
  kbdPulse,
}: {
  ownership: OwnershipState;
  isPaused: boolean;
  secondsLeft: number;
  onTakeOver: () => void;
  onHandBack: () => void;
  kbdPulse: "take" | "hand" | null;
}) {
  const StatusDot = ({ state }: { state: "A" | "B" | "C" | "D" }) => {
    const color =
      state === "A" ? "#7C3AED" : state === "B" ? "#D97706" : state === "C" ? "#475569" : "#DC2626";
    return (
      <span
        aria-hidden
        className="inline-block shrink-0 rounded-full"
        style={{
          width: 8,
          height: 8,
          backgroundColor: color,
          transition: "background-color 200ms ease-out",
        }}
      />
    );
  };
  // Determine state
  type BarState = "A" | "B" | "C" | "D";
  const state: BarState =
    ownership === "Human Owned" ? "C" : ownership === "Handoff" ? "D" : isPaused ? "B" : "A";

  // Handback countdown: starts at 15 min when human takes over; "AI temporarily disabled" after expiry.

  const cfg = {
    A: {
      dot: "bg-ai",
      bg: "bg-ai-soft/60",
      text: (
        <>
          <span className="font-medium text-foreground">AI Owned</span>
          <span className="text-muted-foreground"> · sending autonomously</span>
        </>
      ),
    },
    B: { dot: "bg-warning", bg: "bg-warning/10", text: null },
    C: {
      dot: "bg-foreground",
      bg: "bg-muted",
      text: (
        <span className="flex flex-col leading-tight">
          <span>
            <span className="font-medium text-foreground">Human Owned</span>
            <span className="text-muted-foreground"> · You're driving</span>
          </span>
        </span>
      ),
    },
    D: {
      dot: "bg-destructive",
      bg: "bg-destructive/10",
      text: (
        <>
          <span className="font-semibold text-foreground">Handoff</span>
          <span className="text-muted-foreground"> · Customer mentioned competitor pricing</span>
        </>
      ),
    },
  }[state];

  const mm = String(Math.floor(secondsLeft / 60)).padStart(1, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  // Track previous state for the bg-tint sweep overlay + dot pulse.
  const [prevBg, setPrevBg] = useState(cfg.bg);
  const [transitionId, setTransitionId] = useState(0);
  const lastStateRef = useRef(state);
  useEffect(() => {
    if (lastStateRef.current !== state) {
      const prevCfg = {
        A: "bg-ai-soft/60",
        B: "bg-warning/10",
        C: "bg-muted",
        D: "bg-destructive/10",
      }[lastStateRef.current];
      setPrevBg(prevCfg);
      setTransitionId((n) => n + 1);
      lastStateRef.current = state;
      const t = window.setTimeout(() => setPrevBg(cfg.bg), 260);
      return () => window.clearTimeout(t);
    }
  }, [state, cfg.bg]);

  return (
    <div
      className={`relative flex h-14 items-center justify-between overflow-hidden border-b border-border py-[14px] pl-4 pr-4 ${prevBg}`}
    >
      {/* Tint sweep overlay — slides in from the right (where the action buttons live) */}
      <span
        key={transitionId}
        aria-hidden
        className={`pointer-events-none absolute inset-0 ${cfg.bg} ${transitionId > 0 ? "ccb-tint-right" : ""}`}
      />
      <div className="relative z-10 flex w-full items-center justify-between">
        <div className="flex min-w-0 items-center gap-3 text-[13px]">
          <StatusDot state={state} />
          {state === "B" ? (
            <span className="truncate">
              <span className="font-medium text-foreground">You're composing</span>
              <span className="text-muted-foreground">
                {" · "}
                AI resumes in{" "}
                <span
                  className={`tabular-nums ${
                    secondsLeft <= 30 ? "text-warning" : "text-foreground"
                  } ${secondsLeft <= 10 ? "animate-pulse" : ""}`}
                >
                  {mm}:{ss}
                </span>
              </span>
            </span>
          ) : (
            <span className="truncate">{cfg.text}</span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {(state === "A" || state === "B") && (
            <ActionButton
              onClick={onTakeOver}
              kbdActive={kbdPulse === "take"}
              sweepColor="#6D28D9"
              className="ccb-btn ccb-btn-violet"
            >
              <Power className="h-3.5 w-3.5" /> Human Take Over
            </ActionButton>
          )}
          {state === "C" && (
            <ActionButton
              onClick={onHandBack}
              kbdActive={kbdPulse === "hand"}
              sweepColor="#475569"
              className="ccb-btn ccb-btn-slate"
            >
              <Undo2 className="h-3.5 w-3.5" /> Hand Back to AI
            </ActionButton>
          )}
          {state === "D" && (
            <>
              <ActionButton
                onClick={onTakeOver}
                kbdActive={kbdPulse === "take"}
                sweepColor="#6D28D9"
                className="ccb-btn ccb-btn-violet ccb-btn-violet-primary"
              >
                <Power className="h-3.5 w-3.5" /> Human Take Over
              </ActionButton>
              <ActionButton
                onClick={onHandBack}
                kbdActive={kbdPulse === "hand"}
                sweepColor="#475569"
                className="ccb-btn ccb-btn-slate"
              >
                <Undo2 className="h-3.5 w-3.5" /> Hand Back to AI
              </ActionButton>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ActionButton({
  onClick,
  kbdActive,
  sweepColor,
  className,
  children,
}: {
  onClick: () => void;
  kbdActive: boolean;
  sweepColor: string;
  className?: string;
  children: ReactNode;
}) {
  const [pressKey, setPressKey] = useState(0);
  const [sweepKey, setSweepKey] = useState(0);
  const handleClick = () => {
    setPressKey((n) => n + 1);
    setSweepKey((n) => n + 1);
    onClick();
  };
  return (
    <button
      onClick={handleClick}
      key={pressKey}
      className={`relative inline-flex items-center gap-1.5 overflow-hidden rounded-md px-2.5 py-1 text-[12px] font-medium ${className ?? ""} ${pressKey > 0 ? "ccb-press" : ""} ${kbdActive ? "ccb-kbd-pulse" : ""}`}
    >
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
      {sweepKey > 0 && (
        <span
          key={`sweep-${sweepKey}`}
          aria-hidden
          className="ccb-sweep pointer-events-none absolute inset-0"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${sweepColor} 50%, transparent 100%)`,
          }}
        />
      )}
    </button>
  );
}

function SchedulePopover({
  onClose,
  onPick,
  initialLabel,
}: {
  onClose: () => void;
  onPick: (whenLabel: string) => void;
  initialLabel?: string;
}) {
  const presets = [
    { label: "In 1 hour", value: "in 1 hour" },
    { label: "In 3 hours", value: "in 3 hours" },
    { label: "Tomorrow 9:00 AM", value: "tomorrow at 9:00 AM" },
    { label: "Tomorrow 1:00 PM", value: "tomorrow at 1:00 PM" },
    { label: "Monday 9:00 AM", value: "Monday at 9:00 AM" },
  ];
  const [customDate, setCustomDate] = useState("");
  const [customTime, setCustomTime] = useState("09:00");

  const handleCustom = () => {
    if (!customDate) {
      toast.error("Pick a date");
      return;
    }
    const d = new Date(`${customDate}T${customTime}`);
    if (Number.isNaN(d.getTime())) {
      toast.error("Invalid date/time");
      return;
    }
    const label = d.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
    onPick(label);
  };

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="absolute bottom-full left-0 z-50 mb-2 w-[260px] rounded-lg border border-border bg-card p-2.5 shadow-xl">
        <div className="flex items-center justify-between pb-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            {initialLabel ? "Reschedule send" : "Schedule send"}
          </span>
          <button
            onClick={onClose}
            className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
        {initialLabel && (
          <div className="mb-1.5 rounded bg-warning/10 px-2 py-1 text-[10.5px] text-warning">
            Currently: <span className="font-medium">{initialLabel}</span>
          </div>
        )}
        <div className="flex flex-col gap-0.5">
          {presets.map((p) => (
            <button
              key={p.value}
              onClick={() => onPick(p.value)}
              className="flex items-center gap-2 rounded px-2 py-1.5 text-left text-[12px] text-foreground hover:bg-muted"
            >
              <Clock className="h-3 w-3 text-muted-foreground" />
              <span className="flex-1">{p.label}</span>
            </button>
          ))}
        </div>
        <div className="my-2 flex items-center gap-2 text-[10px] text-muted-foreground">
          <div className="h-px flex-1 bg-border" /> custom <div className="h-px flex-1 bg-border" />
        </div>
        <div className="flex items-center gap-1.5">
          <input
            type="date"
            value={customDate}
            onChange={(e) => setCustomDate(e.target.value)}
            className="flex-1 rounded border border-border bg-card px-1.5 py-1 text-[11px] outline-none focus:border-ai"
          />
          <input
            type="time"
            value={customTime}
            onChange={(e) => setCustomTime(e.target.value)}
            className="w-[90px] rounded border border-border bg-card px-1.5 py-1 text-[11px] outline-none focus:border-ai"
          />
        </div>
        <button
          onClick={handleCustom}
          className="mt-2 w-full rounded bg-ai px-2.5 py-1.5 text-[11px] font-medium text-white hover:bg-ai/90"
        >
          Schedule
        </button>
      </div>
    </>
  );
}
// ============================================================
// Email Bubble — collapsible email card with reply/forward
// ============================================================
function EmailBubble({ m, onReply }: { m: ThreadMessage; onReply?: (m: ThreadMessage) => void }) {
  const [open, setOpen] = useState(false);
  const isInbound = m.emailDirection === "inbound";
  const from = m.emailFrom ?? (isInbound ? "Customer" : "You");
  const to = m.emailTo ?? (isInbound ? "You" : "Customer");
  const subject = m.emailSubject ?? "(no subject)";

  // Inbound = received (left / teal). Outbound = sent (right / indigo).
  const alignCls = isInbound ? "items-start" : "items-end";
  const cardCls = isInbound
    ? "max-w-[82%] rounded-2xl rounded-bl-md border border-teal-500/20 bg-teal-50/60 dark:bg-teal-950/20 text-foreground"
    : "max-w-[82%] rounded-2xl rounded-br-md border border-indigo-500/20 bg-indigo-50/60 dark:bg-indigo-950/20 text-foreground";
  const headerAccentCls = isInbound
    ? "text-teal-700 dark:text-teal-300"
    : "text-indigo-700 dark:text-indigo-300";
  const iconBgCls = isInbound
    ? "bg-teal-100 text-teal-600 dark:bg-teal-900/40 dark:text-teal-300"
    : "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300";

  return (
    <div className={`group flex flex-col ${alignCls}`}>
      <div className={`${cardCls} shadow-sm`}>
        {/* Header — always visible, clickable to fold */}
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5"
        >
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${iconBgCls}`}
          >
            {m.sentByAi ? <Sparkles className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground">
              <span className="font-medium text-foreground">{from}</span>
              <span className={headerAccentCls}>→</span>
              <span className="truncate">{to}</span>
              {m.emailCc && <span className="text-muted-foreground">· cc {m.emailCc}</span>}
              {m.sentByAi && (
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-1.5 py-0.5 text-[10px] font-medium text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
                  <Sparkles className="h-2.5 w-2.5" /> AI sent
                </span>
              )}
              {m.isReplyAll && (
                <span className="rounded-full border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-foreground">
                  Reply all
                </span>
              )}
              {m.time && <span className="ml-auto shrink-0">{m.time}</span>}
            </div>
            <div className="mt-0.5 truncate text-[13px] font-semibold text-foreground">
              {subject}
            </div>
            {!open && (
              <div className="mt-0.5 truncate text-[12px] text-muted-foreground">
                {snippetOf(m.text, 120)}
              </div>
            )}
          </div>
          <ChevronDown
            className={`mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        {/* Body */}
        {open && (
          <div className="border-t border-border px-4 py-3">
            <div className="whitespace-pre-wrap text-[13px] leading-relaxed text-foreground">
              {m.text}
            </div>

            {m.emailAttachments && m.emailAttachments.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
                {m.emailAttachments.map((a, i) => (
                  <div
                    key={i}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2 py-1 text-[11px] text-foreground"
                  >
                    <Paperclip className="h-3 w-3 text-muted-foreground" />
                    <span className="font-medium">{a.name}</span>
                    {a.size && <span className="text-muted-foreground">· {a.size}</span>}
                  </div>
                ))}
              </div>
            )}

            <div className="mt-3 flex items-center gap-2 border-t border-border pt-2">
              <button
                onClick={() => onReply?.(m)}
                className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] font-medium text-foreground hover:bg-muted"
              >
                <Reply className="h-3 w-3" /> Reply
              </button>
              {m.sentByAi && (
                <div className="ml-auto inline-flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <span>Rate AI</span>
                  <AiFeedback messageId={m.id} />
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Anchor timestamp under the bubble */}
      <span className="mt-1 px-1 text-[10px] tabular-nums text-muted-foreground">
        {isInbound ? "Received" : m.sentByAi ? "Sent by AI" : "Sent by you"} · {formatStamp(m)}
      </span>
    </div>
  );
}

// ============================================================
// Email Dock — replaces composer when channel === "Email"
// ============================================================
function EmailDock({
  lead,
  composeOpen,
  setComposeOpen,
  replyTo,
  onClearReply,
}: {
  lead: Lead2Conv;
  composeOpen: boolean;
  setComposeOpen: (v: boolean) => void;
  replyTo: ThreadMessage | null;
  onClearReply: () => void;
}) {
  if (composeOpen) {
    return (
      <EmailCompose
        lead={lead}
        replyTo={replyTo}
        onClose={() => {
          setComposeOpen(false);
          onClearReply();
        }}
      />
    );
  }
  return (
    <div className="border-t border-border bg-card px-6 py-4 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Email
          </div>
          <p className="mt-0.5 truncate text-[12px] text-muted-foreground">
            Send a new email to {lead.name} or reply to a thread above.
          </p>
        </div>
        <button
          onClick={() => setComposeOpen(true)}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-[13px] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Mail className="h-4 w-4" />
          New Email
        </button>
      </div>
    </div>
  );
}

function EmailCompose({
  lead,
  replyTo,
  onClose,
}: {
  lead: Lead2Conv;
  replyTo: ThreadMessage | null;
  onClose: () => void;
}) {
  const initialSubject = replyTo
    ? replyTo.emailSubject?.startsWith("Re:")
      ? replyTo.emailSubject
      : `Re: ${replyTo.emailSubject ?? ""}`
    : "";
  const initialBody = replyTo
    ? `\n\n\n———\nOn ${replyTo.time ?? ""}, ${replyTo.emailFrom ?? "Customer"} wrote:\n> ${snippetOf(replyTo.text, 200)}`
    : "";

  const [subject, setSubject] = useState(initialSubject);
  const [body, setBody] = useState(initialBody);
  const [attachments, setAttachments] = useState<{ name: string; size: string }[]>([]);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const next = Array.from(files).map((f) => ({
      name: f.name,
      size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
    }));
    setAttachments((a) => [...a, ...next]);
  };

  const handleSend = () => {
    if (!subject.trim() || !body.trim()) {
      toast.error("Subject and message are required");
      return;
    }
    toast.success(replyTo ? "Reply sent" : "Email sent");
    onClose();
  };

  const handleSchedule = (label: string) => {
    if (!subject.trim() || !body.trim()) {
      toast.error("Subject and message are required");
      return;
    }
    toast.success(`Email scheduled · ${label}`);
    setScheduleOpen(false);
    onClose();
  };

  return (
    <div className="border-t border-border bg-card shadow-soft">
      <div className="flex items-center justify-between border-b border-border px-6 py-2.5">
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-primary" />
          <span className="text-[13px] font-semibold text-foreground">
            {replyTo ? "Reply" : "New Email"}
          </span>
          {replyTo && (
            <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              to {replyTo.emailFrom}
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="px-6 py-3">
        {/* Subject */}
        <div className="flex items-center gap-2 border-b border-border py-1.5 text-[12px]">
          <span className="w-14 shrink-0 text-muted-foreground">Subject</span>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="flex-1 bg-transparent font-medium text-foreground outline-none placeholder:text-muted-foreground"
            placeholder="What's this about?"
          />
        </div>

        {/* Body */}
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={8}
          placeholder="Write your message…"
          className="mt-3 block w-full resize-none bg-transparent text-[13px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground"
        />

        {/* Attachments */}
        {attachments.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {attachments.map((a, i) => (
              <div
                key={i}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2 py-1 text-[11px] text-foreground"
              >
                <Paperclip className="h-3 w-3 text-muted-foreground" />
                <span className="font-medium">{a.name}</span>
                <span className="text-muted-foreground">· {a.size}</span>
                <button
                  onClick={() => setAttachments((arr) => arr.filter((_, idx) => idx !== i))}
                  className="ml-1 rounded p-0.5 text-muted-foreground hover:bg-background hover:text-foreground"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Action bar */}
      <div className="flex items-center justify-between gap-3 border-t border-border px-6 py-2.5">
        <div className="flex items-center gap-1">
          <button
            onClick={() => fileRef.current?.click()}
            title="Attach file"
            className="inline-flex items-center gap-1 rounded p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Paperclip className="h-4 w-4" />
          </button>
          <input
            ref={fileRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              handleFiles(e.target.files);
              if (fileRef.current) fileRef.current.value = "";
            }}
          />
        </div>
        <div className="relative flex items-center gap-2">
          <button
            onClick={() => setScheduleOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Clock className="h-3.5 w-3.5" />
            Schedule
            <ChevronDown className="h-3 w-3" />
          </button>
          {scheduleOpen && (
            <div className="absolute bottom-full right-[88px] mb-2 w-44 overflow-hidden rounded-md border border-border bg-popover shadow-lg">
              {["In 1 hour", "Tomorrow 9 AM", "Monday 8 AM", "Next week"].map((label) => (
                <button
                  key={label}
                  onClick={() => handleSchedule(label)}
                  className="block w-full px-3 py-2 text-left text-[12px] text-foreground transition-colors hover:bg-muted"
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <button
            onClick={handleSend}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[12px] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Mail className="h-3.5 w-3.5" />
            {replyTo ? "Send Reply" : "Send Email"}
          </button>
        </div>
      </div>
    </div>
  );
}
