import { AnimatePresence, motion } from "framer-motion";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  X,
  ExternalLink,
  MessageSquare,
  Mail,
  ChevronLeft,
  Sparkles,
  Wand2,
  Send,
  Paperclip,
  Calendar,
  Bot,
  PhoneCall,
  User,
} from "lucide-react";

/* ============================================================
 * Universal Customer Drawer system
 * Used by Leads, Appointments, Conversations, Today, etc.
 * Provides:
 *  - <CustomerDrawerShell>     — slide-in shell, overlay, sizing, comm state
 *  - <CustomerDrawerHeader>    — avatar / name / badge / metadata
 *                                + Text / Email / Call action row + Call menu
 *  - <CommunicationWorkspace>  — full text/email workspace mode
 * Page-specific content goes inside the shell via children.
 * ============================================================ */

export type CommMode = "text" | "email" | null;
export type CallChoice = "human" | "ai";

export type ThreadMsg = {
  id: string;
  from: "customer" | "rep" | "ai";
  text: string;
  rel: string;
  channel: "SMS" | "Email";
  subject?: string;
};

export type CustomerCtx = {
  /** Customer display name (used as fallbacks across the workspace). */
  name: string;
  /** Phone for SMS / call. */
  phone: string;
  /** Email address. */
  email: string;
  /** Initials shown in avatars. */
  initials: string;
  /** Optional rep initials shown in thread bubbles. */
  repInitials?: string;
  /** Optional rep name shown in thread metadata. */
  rep?: string;
};

/* ---------- shell context ---------- */

type ShellContextValue = {
  comm: CommMode;
  setComm: (m: CommMode) => void;
  customer: CustomerCtx;
  onCallChoice?: (c: CallChoice) => void;
};

const ShellContext = createContext<ShellContextValue | null>(null);
function useShell() {
  const v = useContext(ShellContext);
  if (!v) throw new Error("CustomerDrawer subcomponent used outside <CustomerDrawerShell>");
  return v;
}

/** Public hook for page-specific drawer content to open the comm workspace. */
export function useCustomerDrawer() {
  return useShell();
}

/* ---------- shell ---------- */

export function CustomerDrawerShell({
  open,
  onClose,
  customer,
  /** Page-specific main body (e.g. lead summary, appointment details). */
  children,
  /** Optional comm workspace render — provided when in text/email mode. */
  workspace,
  /** Triggered when the user picks Call with human / Call with AI. */
  onCallChoice,
  /** Sticky footer (page-specific, e.g. outcome footer). Hidden in comm mode. */
  footer,
  /** Optional override for narrow width. Default 600px. */
  width = 600,
  /** Optional override for expanded comm width. Default 920px. */
  commWidth = 920,
}: {
  open: boolean;
  onClose: () => void;
  customer: CustomerCtx;
  children: React.ReactNode;
  workspace?: (mode: "text" | "email") => React.ReactNode;
  onCallChoice?: (c: CallChoice) => void;
  footer?: React.ReactNode;
  width?: number;
  commWidth?: number;
}) {
  const [comm, setComm] = useState<CommMode>(null);

  // Reset comm mode whenever the drawer opens with a different customer
  useEffect(() => {
    if (open) setComm(null);
  }, [open, customer.name]);

  // ESC: close comm first, then drawer
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (comm) setComm(null);
      else onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, comm]);

  const inComm = comm === "text" || comm === "email";

  return (
    <AnimatePresence>
      {open && (
        <ShellContext.Provider value={{ comm, setComm, customer, onCallChoice }}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-foreground/25 backdrop-blur-[3px]"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0, maxWidth: inComm ? commWidth : width }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="fixed right-0 top-0 z-50 flex h-dvh w-full flex-col border-l border-border bg-background shadow-elevated"
          >
            {inComm && workspace ? workspace(comm as "text" | "email") : children}
            {!inComm && footer}
          </motion.aside>
        </ShellContext.Provider>
      )}
    </AnimatePresence>
  );
}

/* ---------- universal header ---------- */

export type HeaderMeta = {
  /** Short label (e.g. lead id, appointment id). */
  primary?: string;
  /** Additional metadata pills/spans (already formatted). */
  items?: React.ReactNode[];
};

export function CustomerDrawerHeader({
  /** Optional status badge to the right of the name. */
  badge,
  /** Optional custom badge node (overrides `badge` when provided). */
  badgeContent,
  /** Metadata under the name (id, source, created, appointment context, …). */
  meta,
  /** Optional content rendered under the metadata row (e.g. context cards). */
  belowMeta,
  /** Open in new / external link click. */
  onOpenExternal,
  /** Close drawer. */
  onClose,
}: {
  badge?: { label: string; tone?: "neutral" | "success" | "warning" | "destructive" | "ai" };
  badgeContent?: React.ReactNode;
  meta?: HeaderMeta;
  belowMeta?: React.ReactNode;
  onOpenExternal?: () => void;
  onClose: () => void;
}) {
  const { comm, setComm, customer } = useShell();
  const inComm = comm === "text" || comm === "email";

  const toneClasses: Record<string, string> = {
    neutral: "bg-muted text-foreground/80 ring-border",
    success: "bg-success/12 text-success ring-success/25",
    warning: "bg-warning/15 text-warning ring-warning/30",
    destructive: "bg-destructive/12 text-destructive ring-destructive/25",
    ai: "bg-ai-soft text-ai ring-ai/25",
  };

  return (
    <div className="shrink-0 border-b border-border bg-background">
      <div className="flex items-start justify-between gap-3 px-5 pb-2.5 pt-3.5">
        <div className="flex min-w-0 items-center gap-3">
          {inComm ? (
            <button
              onClick={() => setComm(null)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              title="Back"
              aria-label="Back to customer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-muted to-accent text-[13px] font-semibold text-foreground ring-1 ring-inset ring-border shadow-soft">
              {customer.initials || <User className="h-4 w-4" />}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="truncate text-[15px] font-semibold leading-tight tracking-[-0.01em] text-foreground">
                {customer.name}
              </span>
              {badgeContent
                ? badgeContent
                : badge && (
                    <span
                      className={`rounded-full px-1.5 py-px text-[9.5px] font-semibold uppercase tracking-wide ring-1 ring-inset ${toneClasses[badge.tone ?? "neutral"]}`}
                    >
                      {badge.label}
                    </span>
                  )}
            </div>
            {!inComm && (
              <div className="mt-0.5 text-[11.5px] text-muted-foreground">
                <span className="truncate">{customer.phone}</span>
              </div>
            )}
            {inComm && (
              <div className="mt-0.5 text-[11.5px] text-muted-foreground">
                <span className="font-medium text-foreground/80">
                  {comm === "text" ? "Texting workspace" : "Email workspace"}
                </span>
                <span className="mx-1">·</span>
                <span className="truncate">
                  {comm === "text" ? customer.phone : customer.email}
                </span>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1">
          {!inComm && onOpenExternal && (
            <button
              onClick={onOpenExternal}
              title="Open full record"
              aria-label="Open full record"
              className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Optional context cards rendered directly under the phone number. */}
      {belowMeta && <div className="px-5 pb-3">{belowMeta}</div>}

      {/* Metadata row (lead id, source, created, …) rendered under context cards. */}
      {(meta?.primary || meta?.items?.length) && !inComm && (
        <div className="px-5 pb-3 flex flex-wrap items-center gap-x-1 gap-y-0.5 text-[11px] text-muted-foreground">
          {meta.primary && (
            <span className="num font-semibold text-foreground/75">{meta.primary}</span>
          )}
          {meta.items?.map((node, i) => (
            <span key={i} className="flex items-center gap-1">
              <span aria-hidden className="text-foreground/30">
                ·
              </span>
              {node}
            </span>
          ))}
        </div>
      )}

      {/* Communication action row — Text / Email / Call. Hidden inside workspace. */}
      {!inComm && <CommActionRow />}
    </div>
  );
}

/* ---------- communication action row ---------- */

function CommActionRow() {
  const { setComm, onCallChoice, customer } = useShell();
  const [confirm, setConfirm] = useState<CallChoice | null>(null);
  return (
    <div className="relative px-5 pb-3.5">
      <div className="flex flex-wrap items-center gap-1.5">
        {/* Text — primary */}
        <button
          onClick={() => setComm("text")}
          className="group inline-flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1.5 text-[12px] font-semibold text-background shadow-soft transition-all duration-150 hover:bg-foreground/90 active:scale-[0.97]"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          <span className="leading-none">Text</span>
        </button>
        {/* Email — secondary */}
        <button
          onClick={() => setComm("email")}
          className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-[12px] font-semibold text-foreground/85 transition-all duration-150 hover:border-foreground/25 hover:bg-muted/50 hover:text-foreground active:scale-[0.97]"
        >
          <Mail className="h-3.5 w-3.5 opacity-90" />
          <span className="leading-none">Email</span>
        </button>
        {/* Human Call — utility */}
        <button
          onClick={() => setConfirm((c) => (c === "human" ? null : "human"))}
          aria-expanded={confirm === "human"}
          className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-[12px] font-semibold text-foreground/85 transition-all duration-150 hover:border-foreground/25 hover:bg-muted/50 hover:text-foreground active:scale-[0.97]"
        >
          <PhoneCall className="h-3.5 w-3.5 opacity-90" />
          <span className="leading-none">Human Call</span>
        </button>
        {/* AI Call — premium */}
        <button
          onClick={() => setConfirm((c) => (c === "ai" ? null : "ai"))}
          aria-expanded={confirm === "ai"}
          className="group relative inline-flex items-center gap-1.5 overflow-hidden rounded-full px-3 py-1.5 text-[12px] font-semibold text-ai-foreground shadow-[0_4px_14px_-6px_color-mix(in_oklab,var(--ai)_55%,transparent)] ring-1 ring-inset ring-ai/40 transition-all duration-150 hover:shadow-[0_6px_18px_-6px_color-mix(in_oklab,var(--ai)_70%,transparent)] active:scale-[0.97]"
          style={{
            backgroundImage:
              "linear-gradient(135deg, color-mix(in oklab, var(--ai) 92%, white 8%), color-mix(in oklab, var(--ai) 78%, black 6%))",
          }}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                "radial-gradient(120% 80% at 0% 0%, rgba(255,255,255,0.22), transparent 55%)",
            }}
          />
          <Sparkles className="relative h-3.5 w-3.5" />
          <span className="relative leading-none">AI Call</span>
        </button>
      </div>
      <CallConfirmPopover
        choice={confirm}
        customerName={customer.name}
        phone={customer.phone}
        onCancel={() => setConfirm(null)}
        onConfirm={(c) => {
          setConfirm(null);
          onCallChoice?.(c);
          if (c === "human") {
            toast.success("Connecting your team", {
              description: "Drivee is dialing your team and will bridge the customer.",
            });
          } else {
            toast.success("AI is calling the customer", {
              description: "We'll bridge you in once the customer picks up.",
            });
          }
        }}
      />
    </div>
  );
}

function CallConfirmPopover({
  choice,
  customerName,
  phone,
  onCancel,
  onConfirm,
}: {
  choice: CallChoice | null;
  customerName: string;
  phone: string;
  onCancel: () => void;
  onConfirm: (c: CallChoice) => void;
}) {
  const open = choice !== null;
  const isAI = choice === "ai";
  const first = customerName.split(" ")[0] || "the customer";

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
      if (e.key === "Enter") onConfirm(choice!);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, choice, onCancel, onConfirm]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -4, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.98 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          role="dialog"
          aria-modal="false"
          className={`absolute left-5 right-5 top-full z-30 mt-1.5 overflow-hidden rounded-xl border bg-background shadow-elevated ${
            isAI ? "border-ai/30" : "border-border"
          }`}
        >
          <div className="flex items-start gap-3 px-4 pb-3 pt-4">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                isAI
                  ? "text-ai-foreground shadow-[0_6px_16px_-8px_color-mix(in_oklab,var(--ai)_70%,transparent)]"
                  : "bg-muted text-foreground ring-1 ring-inset ring-border"
              }`}
              style={
                isAI
                  ? {
                      backgroundImage:
                        "linear-gradient(135deg, color-mix(in oklab, var(--ai) 92%, white 8%), color-mix(in oklab, var(--ai) 78%, black 6%))",
                    }
                  : undefined
              }
            >
              {isAI ? <Sparkles className="h-4 w-4" /> : <PhoneCall className="h-4 w-4" />}
            </span>
            <div className="min-w-0">
              <div className="text-[13.5px] font-semibold tracking-[-0.01em] text-foreground">
                {isAI ? "Start AI call" : "Start human call"}
              </div>
              <div className="mt-0.5 text-[11.5px] text-muted-foreground">
                <span className="truncate">{customerName}</span>
                {phone && (
                  <>
                    <span className="mx-1">·</span>
                    <span className="num">{phone}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="px-4 pb-3">
            <div
              className={`rounded-lg border p-2.5 text-[12px] leading-relaxed ${
                isAI
                  ? "border-ai/25 bg-ai-soft text-foreground/85"
                  : "border-border bg-muted/40 text-foreground/85"
              }`}
            >
              {isAI ? (
                <>
                  Drivee AI will call <span className="font-semibold text-foreground">{first}</span>{" "}
                  on your behalf. When the customer picks up, the call will be bridged to your
                  dealer team.
                </>
              ) : (
                <>
                  Drivee will call your dealer team first. Once a teammate is on the line, the call
                  will be connected to{" "}
                  <span className="font-semibold text-foreground">{first}</span>.
                </>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-border bg-muted/30 px-4 py-2.5">
            <button
              onClick={onCancel}
              className="rounded-full border border-border bg-background px-3.5 py-1.5 text-[12px] font-semibold text-foreground/85 transition-colors hover:bg-muted hover:text-foreground"
            >
              Cancel
            </button>
            <button
              onClick={() => onConfirm(choice!)}
              className={
                isAI
                  ? "relative inline-flex items-center gap-1.5 overflow-hidden rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-ai-foreground ring-1 ring-inset ring-ai/40 shadow-[0_4px_14px_-6px_color-mix(in_oklab,var(--ai)_60%,transparent)] transition-all hover:shadow-[0_6px_18px_-6px_color-mix(in_oklab,var(--ai)_75%,transparent)] active:scale-[0.97]"
                  : "inline-flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-1.5 text-[12px] font-semibold text-background shadow-soft transition-colors hover:bg-foreground/90 active:scale-[0.97]"
              }
              style={
                isAI
                  ? {
                      backgroundImage:
                        "linear-gradient(135deg, color-mix(in oklab, var(--ai) 92%, white 8%), color-mix(in oklab, var(--ai) 78%, black 6%))",
                    }
                  : undefined
              }
              autoFocus
            >
              {isAI ? <Sparkles className="h-3.5 w-3.5" /> : <PhoneCall className="h-3.5 w-3.5" />}
              <span className="leading-none">{isAI ? "Start AI call" : "Call now"}</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------- communication workspace ---------- */

export function CommunicationWorkspace({
  mode,
  thread,
  aiTextDraft,
  aiEmailSubject,
  aiEmailBody,
  /** Right-rail context (page-specific). */
  contextPanel,
  onSent,
  onClose,
}: {
  mode: "text" | "email";
  thread: ThreadMsg[];
  aiTextDraft?: string;
  aiEmailSubject?: string;
  aiEmailBody?: string;
  contextPanel?: React.ReactNode;
  onSent?: () => void;
  onClose: () => void;
}) {
  const { customer } = useShell();
  const [textBody, setTextBody] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");

  // Reset bodies when switching mode
  useEffect(() => {
    setTextBody("");
    setEmailSubject("");
    setEmailBody("");
  }, [mode]);

  const filtered = useMemo(
    () => thread.filter((m) => (mode === "text" ? m.channel === "SMS" : m.channel === "Email")),
    [thread, mode],
  );
  const first = customer.name.split(" ")[0];

  return (
    <>
      <CustomerDrawerHeader onClose={onClose} />
      <div className="flex min-h-0 flex-1">
        {/* Left — conversation */}
        <div className="flex min-w-0 flex-1 flex-col border-r border-border">
          {/* Channel toolbar */}
          <div className="flex items-center justify-between gap-3 border-b border-border bg-card px-5 py-2.5">
            <div className="flex items-center gap-2 text-[11.5px] text-muted-foreground">
              {mode === "text" ? (
                <>
                  <MessageSquare className="h-3 w-3 text-foreground/70" />
                  <span className="font-medium text-foreground/80">SMS</span>
                  <span>·</span>
                  <span className="num">{customer.phone}</span>
                </>
              ) : (
                <>
                  <Mail className="h-3 w-3 text-foreground/70" />
                  <span className="font-medium text-foreground/80">Email</span>
                  <span>·</span>
                  <span className="truncate">{customer.email}</span>
                </>
              )}
            </div>
            <span className="num text-[10.5px] text-muted-foreground">
              {filtered.length} message{filtered.length === 1 ? "" : "s"}
            </span>
          </div>

          {/* Thread */}
          {mode === "text" ? (
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-background px-5 py-4">
              {filtered.length === 0 && (
                <div className="mt-8 rounded-lg border border-dashed border-border p-6 text-center text-[12px] text-muted-foreground">
                  No previous SMS with {first} yet.
                </div>
              )}
              {filtered.map((msg) => (
                <ThreadBubble key={msg.id} msg={msg} customer={customer} />
              ))}
            </div>
          ) : (
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-background px-5 py-4">
              {filtered.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border p-6 text-center text-[12px] text-muted-foreground">
                  No prior emails with {first}. Your message will start a new thread.
                </div>
              ) : (
                filtered.map((m) => (
                  <div key={m.id} className="rounded-lg border border-border bg-card p-3">
                    {m.subject && (
                      <div className="text-[12px] font-semibold text-foreground">{m.subject}</div>
                    )}
                    <p className="mt-1 whitespace-pre-line text-[12.5px] leading-relaxed text-foreground/90">
                      {m.text}
                    </p>
                    <div className="mt-1 text-[10.5px] text-muted-foreground">
                      {m.from} · {m.rel}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* AI suggestion */}
          {(mode === "text" ? aiTextDraft : aiEmailBody) && (
            <div className="border-t border-border bg-ai-soft/30 px-5 py-2">
              <div className="flex items-start gap-2">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ai text-ai-foreground">
                  <Sparkles className="h-3 w-3" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-ai">
                    Drivee suggests
                  </div>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-foreground/90">
                    {mode === "text" ? aiTextDraft : (aiEmailBody?.split("\n\n")[1] ?? aiEmailBody)}
                  </p>
                </div>
                <button
                  onClick={() => {
                    if (mode === "text") setTextBody(aiTextDraft ?? "");
                    else {
                      setEmailSubject(aiEmailSubject ?? "");
                      setEmailBody(aiEmailBody ?? "");
                    }
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md bg-ai px-2 py-1 text-[10.5px] font-semibold text-ai-foreground transition-opacity hover:opacity-90"
                >
                  <Wand2 className="h-2.5 w-2.5" /> Use draft
                </button>
              </div>
            </div>
          )}

          {/* Compose */}
          <div className="border-t border-border bg-card px-5 py-3">
            {mode === "text" ? (
              <div className="rounded-xl bg-muted px-4 py-3">
                <textarea
                  rows={2}
                  value={textBody}
                  onChange={(e) => setTextBody(e.target.value)}
                  placeholder={`Message ${first}…`}
                  className="w-full resize-none bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground outline-none"
                />
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <button className="p-1 transition-colors hover:text-foreground">
                      <Paperclip className="h-4 w-4" />
                    </button>
                    <button className="p-1 transition-colors hover:text-foreground">
                      <Calendar className="h-4 w-4" />
                    </button>
                    <span className="num text-[10px]">{textBody.length}/320</span>
                  </div>
                  <button
                    disabled={!textBody.trim()}
                    onClick={() => {
                      toast.success(`SMS sent to ${customer.name}`, {
                        description: customer.phone,
                      });
                      setTextBody("");
                      onSent?.();
                    }}
                    className="rounded-full bg-ai p-2 text-ai-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
                    aria-label="Send"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <input
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder="Subject"
                  className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] font-medium text-foreground placeholder:text-muted-foreground focus:border-ai/40 focus:outline-none focus:ring-1 focus:ring-ai/30"
                />
                <textarea
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  placeholder={`Write to ${first}…`}
                  rows={6}
                  className="w-full resize-none rounded-md border border-border bg-background px-3 py-2.5 text-[13px] leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-ai/40 focus:outline-none focus:ring-1 focus:ring-ai/30"
                />
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => {
                      setEmailSubject(aiEmailSubject ?? "");
                      setEmailBody(aiEmailBody ?? "");
                    }}
                    className="inline-flex items-center gap-1 rounded-md bg-ai-soft px-2 py-1 text-[11px] font-semibold text-ai ring-1 ring-inset ring-ai/25 transition-opacity hover:opacity-80"
                  >
                    <Wand2 className="h-3 w-3" /> Use draft
                  </button>
                  <button
                    disabled={!emailSubject.trim() || !emailBody.trim()}
                    onClick={() => {
                      toast.success(`Email sent to ${customer.name}`, {
                        description: emailSubject,
                      });
                      setEmailSubject("");
                      setEmailBody("");
                      onSent?.();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-[12px] font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-40"
                  >
                    <Send className="h-3 w-3" /> Send email
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right rail — page-specific context */}
        {contextPanel && (
          <aside className="hidden w-[260px] shrink-0 flex-col gap-3 overflow-y-auto bg-muted/20 p-4 lg:flex">
            {contextPanel}
          </aside>
        )}
      </div>
    </>
  );
}

function ThreadBubble({ msg, customer }: { msg: ThreadMsg; customer: CustomerCtx }) {
  if (msg.from === "customer") {
    return (
      <div className="flex justify-start">
        <div className="max-w-[78%]">
          <div className="flex items-end gap-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-bold text-foreground">
              {customer.initials}
            </div>
            <div className="rounded-2xl rounded-bl-md bg-muted px-4 py-2.5 text-foreground">
              <p className="text-[13px] leading-snug">{msg.text}</p>
            </div>
          </div>
          <p className="num ml-9 mt-1 text-[10px] text-muted-foreground">{msg.rel}</p>
        </div>
      </div>
    );
  }
  if (msg.from === "ai") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[78%]">
          <div className="flex items-end gap-2">
            <div className="rounded-2xl rounded-br-md bg-ai px-4 py-2.5 text-ai-foreground">
              <p className="text-[13px] leading-snug">{msg.text}</p>
            </div>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ai-soft text-ai">
              <Bot className="h-3.5 w-3.5" />
            </div>
          </div>
          <p className="num mr-9 mt-1 text-right text-[10px] text-muted-foreground">
            {msg.rel} · AI
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className="flex justify-end">
      <div className="max-w-[78%]">
        <div className="flex items-end gap-2">
          <div className="rounded-2xl rounded-br-md bg-foreground px-4 py-2.5 text-background">
            <p className="text-[13px] leading-snug">{msg.text}</p>
          </div>
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-semibold text-foreground">
            {customer.repInitials ?? "R"}
          </div>
        </div>
        <p className="num mr-9 mt-1 text-right text-[10px] text-muted-foreground">
          {msg.rel}
          {customer.rep ? ` · ${customer.rep}` : ""}
        </p>
      </div>
    </div>
  );
}
