import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Search,
  Inbox,
  BookOpen,
  ArrowUpDown,
  Clock,
  MessageSquare,
  MessageSquarePlus,
  ChevronRight,
  Send,
  Paperclip,
  ThumbsUp,
  ThumbsDown,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetClose } from "@/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Support — Drivee AI" },
      { name: "description", content: "Drivee help, tickets, and FAQ." },
    ],
  }),
  component: SupportPage,
});

// ---------- Types ----------
type TicketStatus = "open" | "in-progress" | "waiting-on-us" | "resolved" | "closed";
type TicketPriority = "low" | "normal" | "high" | "urgent";

interface TicketMessage {
  author: string;
  role: "you" | "support";
  body: string;
  sentAt: string;
}

interface Ticket {
  id: string;
  subject: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: string;
  reporter: string;
  assignee: string;
  updatedAt: string;
  openedOn: string;
  messages: TicketMessage[];
}

// ---------- Mock data ----------
const INITIAL_TICKETS: Ticket[] = [
  {
    id: "TCK-1048",
    subject: "Sofia stopped replying to Facebook leads",
    status: "waiting-on-us",
    priority: "high",
    category: "Sofia setup",
    reporter: "You",
    assignee: "Drivee Support",
    updatedAt: "2h ago",
    openedOn: "Today, 9:14 AM",
    messages: [
      {
        author: "You",
        role: "you",
        body: "Sofia stopped replying to Facebook leads. New inquiries from our Facebook page are coming in but no auto-replies have gone out since this morning around 8 AM.",
        sentAt: "Today, 9:14 AM",
      },
      {
        author: "Maya — Drivee Support",
        role: "support",
        body: "Thanks for flagging. I see the Facebook page connection went into a 'review required' state overnight. Can you confirm the page admin email is still active on your end?",
        sentAt: "Today, 10:22 AM",
      },
      {
        author: "You",
        role: "you",
        body: "Yes the admin email is active, I just logged in with it.",
        sentAt: "Today, 11:05 AM",
      },
    ],
  },
  {
    id: "TCK-1047",
    subject: "Wrong vehicle photo on inventory item #4082",
    status: "open",
    priority: "normal",
    category: "Bug report",
    reporter: "You",
    assignee: "Unassigned",
    updatedAt: "5h ago",
    openedOn: "Today, 6:02 AM",
    messages: [
      {
        author: "You",
        role: "you",
        body: "Inventory item #4082 (2022 RAV4) is showing the photo from a different SUV. Probably a feed mapping issue from our DMS.",
        sentAt: "Today, 6:02 AM",
      },
    ],
  },
  {
    id: "TCK-1041",
    subject: "Add a second user to my account",
    status: "in-progress",
    priority: "normal",
    category: "Account",
    reporter: "You",
    assignee: "Drivee Support",
    updatedAt: "Yesterday",
    openedOn: "May 30",
    messages: [
      {
        author: "You",
        role: "you",
        body: "I need to add my sales manager as a second user so she can see the conversations queue.",
        sentAt: "May 30, 2:11 PM",
      },
      {
        author: "Jordan — Drivee Support",
        role: "support",
        body: "Happy to help. You can self-serve this under Settings → User Management. Want me to walk through it on a quick call instead?",
        sentAt: "May 30, 3:40 PM",
      },
    ],
  },
  {
    id: "TCK-1038",
    subject: "Custom follow-up not firing for Day 3",
    status: "in-progress",
    priority: "high",
    category: "Sofia setup",
    reporter: "You",
    assignee: "Drivee Support",
    updatedAt: "2 days ago",
    openedOn: "May 29",
    messages: [
      {
        author: "You",
        role: "you",
        body: "Our Day 3 follow-up text isn't going out under the Moderate strategy. Day 1 and Day 2 are firing correctly.",
        sentAt: "May 29, 8:50 AM",
      },
      {
        author: "Maya — Drivee Support",
        role: "support",
        body: "Looking at your config now. It looks like Day 3 is set to email-only and your leads only have phone numbers. I'll patch the fallback rule.",
        sentAt: "May 29, 11:30 AM",
      },
      {
        author: "You",
        role: "you",
        body: "Perfect, thanks. Let me know once it's live.",
        sentAt: "May 29, 12:01 PM",
      },
    ],
  },
  {
    id: "TCK-1030",
    subject: "Update billing address",
    status: "resolved",
    priority: "low",
    category: "Billing",
    reporter: "You",
    assignee: "Drivee Support",
    updatedAt: "May 24",
    openedOn: "May 23",
    messages: [
      {
        author: "You",
        role: "you",
        body: "We moved the dealership office. Need to update the billing address on file.",
        sentAt: "May 23, 4:12 PM",
      },
      {
        author: "Jordan — Drivee Support",
        role: "support",
        body: "Updated. Your next invoice will reflect the new address.",
        sentAt: "May 24, 9:08 AM",
      },
    ],
  },
  {
    id: "TCK-1022",
    subject: "Connect Instagram DMs",
    status: "open",
    priority: "low",
    category: "Integrations",
    reporter: "You",
    assignee: "Unassigned",
    updatedAt: "May 20",
    openedOn: "May 20",
    messages: [
      {
        author: "You",
        role: "you",
        body: "Would like Sofia to also answer Instagram DMs. Our IG is linked to the same Facebook business account.",
        sentAt: "May 20, 10:00 AM",
      },
    ],
  },
  {
    id: "TCK-1004",
    subject: "Refund for duplicate March charge",
    status: "closed",
    priority: "urgent",
    category: "Billing",
    reporter: "You",
    assignee: "Drivee Support",
    updatedAt: "May 8",
    openedOn: "May 3",
    messages: [
      {
        author: "You",
        role: "you",
        body: "We were charged twice on March 1. Need a refund for the duplicate.",
        sentAt: "May 3, 9:00 AM",
      },
      {
        author: "Jordan — Drivee Support",
        role: "support",
        body: "Confirmed the duplicate. Refund issued, should land in 3-5 business days.",
        sentAt: "May 5, 11:20 AM",
      },
      {
        author: "You",
        role: "you",
        body: "Got it, thanks.",
        sentAt: "May 8, 8:30 AM",
      },
    ],
  },
];

interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

const FAQ_CATEGORIES = [
  "All",
  "Getting started",
  "Sofia (AI)",
  "Integrations",
  "Billing",
  "Account & users",
] as const;

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "f1",
    category: "Getting started",
    question: "How do I add my dealership inventory?",
    answer:
      "Head to Cartelligent in the left nav. You can connect a DMS feed, paste a public inventory URL, or upload a CSV. Once connected, inventory syncs every 15 minutes and Sofia immediately starts referencing live stock in her replies.",
  },
  {
    id: "f2",
    category: "Getting started",
    question: "How long until Sofia is live on my channels?",
    answer:
      "Most dealerships are fully live within 48 hours. Web chat goes live the moment you paste the snippet. Facebook and SMS depend on Meta and carrier approvals, which usually clear within one business day.",
  },
  {
    id: "f3",
    category: "Getting started",
    question: "Can I import leads from a spreadsheet?",
    answer:
      "Yes. On the Leads page, use the three-dot menu in the top right and choose 'Import CSV'. We support the standard ADF/XML fields plus a simple name/phone/email/source layout.",
  },
  {
    id: "f4",
    category: "Sofia (AI)",
    question: "Why is Sofia answering with industry defaults?",
    answer:
      "Sofia falls back to industry defaults when she can't find a dealership-specific answer in your Knowledge Base. Open Knowledge Base and fill in any answers marked 'Using industry default' to lock in your own copy.",
  },
  {
    id: "f5",
    category: "Sofia (AI)",
    question: "How do I make Sofia escalate to a human?",
    answer:
      "Open Settings → Special Rules and add a handoff trigger. You can route on keywords (e.g. 'manager', 'attorney'), on lead score, or after N back-and-forth turns. Handoffs land in the Conversations queue tagged 'Needs human'.",
  },
  {
    id: "f6",
    category: "Sofia (AI)",
    question: "Can I see what Sofia would say before going live?",
    answer:
      "Yes. In Knowledge Base, every question has a 'Preview Sofia's reply' button. It composes the exact response Sofia would send using your current rules and inventory, without sending anything to a real lead.",
  },
  {
    id: "f7",
    category: "Sofia (AI)",
    question: "How are special rules different from technical questions?",
    answer:
      "Technical questions are dealership facts (hours, financing partners, trade-in policy). Special rules are behavioral guardrails (always offer a test drive, never quote a price below MSRP). Sofia consults both on every reply.",
  },
  {
    id: "f8",
    category: "Integrations",
    question: "Which CRMs does Drivee sync with?",
    answer:
      "We sync natively with VinSolutions, DealerSocket, Elead, and Reynolds. For other CRMs we can write to a shared inbox or push events via webhook. Ask Support and we'll map your specific flow.",
  },
  {
    id: "f9",
    category: "Integrations",
    question: "How do I connect my Facebook page?",
    answer:
      "Go to Settings → Channels → Facebook. Click 'Add account', sign in with the Facebook user that has admin rights on the page, and approve the Drivee permissions. The page shows as 'Connected' once Meta finishes its review (usually within an hour).",
  },
  {
    id: "f10",
    category: "Integrations",
    question: "What permissions does Drivee need from Google?",
    answer:
      "For Google Business Profile we read reviews and messages and post replies on your behalf. For Gmail (used by Email Signature sync) we only request read access to your signature, nothing else.",
  },
  {
    id: "f11",
    category: "Integrations",
    question: "Can I use Drivee with a custom website chat?",
    answer:
      "Yes. Drivee ships a lightweight JS snippet you can drop into any site. If you already use a chat widget, we can also receive transcripts via webhook and let Sofia take over once a lead is qualified.",
  },
  {
    id: "f12",
    category: "Billing",
    question: "When am I billed?",
    answer:
      "Subscriptions bill on the 1st of each month. Usage overages (extra SMS or AI minutes beyond your plan) bill on the 1st of the following month so you always see what you used before you pay for it.",
  },
  {
    id: "f13",
    category: "Billing",
    question: "Where do I update my payment method?",
    answer:
      "Settings → Dealership Profile → Billing. You can add a card or ACH account and set one as the default. Changes apply to the next invoice immediately.",
  },
  {
    id: "f14",
    category: "Billing",
    question: "How do I download an invoice?",
    answer:
      "Open Settings → Dealership Profile → Billing and click any invoice in the history list. Each invoice is a PDF with your dealership address, line items, and tax breakdown.",
  },
  {
    id: "f15",
    category: "Account & users",
    question: "How do I add another team member?",
    answer:
      "Settings → User Management → Invite user. Enter their email and pick a role. They get a link to set their password, and they show up in your team within a minute.",
  },
  {
    id: "f16",
    category: "Account & users",
    question: "What's the difference between Manager and Staff roles?",
    answer:
      "Managers can see every conversation, edit Sofia's rules, and change billing. Staff can work the conversations and tasks assigned to them but can't change Sofia's setup or billing.",
  },
  {
    id: "f17",
    category: "Account & users",
    question: "How do I reset my password?",
    answer:
      "On the sign-in screen, click 'Forgot password'. You'll get a reset link by email. If your dealership uses SSO, password reset goes through your SSO provider instead.",
  },
  {
    id: "f18",
    category: "Account & users",
    question: "Can I leave Drivee and export my data?",
    answer:
      "Yes. From Settings → Dealership Profile you can export leads, conversations, and tasks as CSV at any time. If you cancel, we keep your data for 30 days in case you come back, then permanently delete it.",
  },
];

// ---------- Style helpers ----------
const STATUS_LABEL: Record<TicketStatus, string> = {
  open: "Open",
  "in-progress": "In progress",
  "waiting-on-us": "Waiting on us",
  resolved: "Resolved",
  closed: "Closed",
};

const STATUS_TONE: Record<TicketStatus, StatusTone> = {
  open: "ai",
  "in-progress": "warning",
  "waiting-on-us": "critical",
  resolved: "positive",
  closed: "neutral",
};

const PRIORITY_TONE: Record<TicketPriority, StatusTone> = {
  low: "neutral",
  normal: "ai",
  high: "warning",
  urgent: "critical",
};

function initialsOf(name: string) {
  const parts = name.replace(/—.*$/, "").trim().split(/\s+/);
  return (parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "");
}

// ---------- Status dot ----------
const STATUS_DOT: Record<TicketStatus, string> = {
  open: "bg-ai",
  "in-progress": "bg-warning",
  "waiting-on-us": "bg-destructive",
  resolved: "bg-success",
  closed: "bg-muted-foreground/60",
};

// ---------- Page ----------
function SupportPage() {
  const [tickets, setTickets] = useState<Ticket[]>(INITIAL_TICKETS);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [sortDesc, setSortDesc] = useState(true);
  const [rightPaneMode, setRightPaneMode] = useState<"preview" | "expanded">("preview");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [newSubject, setNewSubject] = useState("");

  const openCount = tickets.filter((t) => t.status !== "resolved" && t.status !== "closed").length;

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQ_ITEMS.filter((i) => {
      if (categoryFilter !== "All" && i.category !== categoryFilter) return false;
      if (q && !i.question.toLowerCase().includes(q) && !i.answer.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [query, categoryFilter]);

  const filteredTickets = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = tickets.filter((t) => {
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
      if (q && !t.subject.toLowerCase().includes(q) && !t.id.toLowerCase().includes(q))
        return false;
      return true;
    });
    return list.sort((a, b) => {
      const an = parseInt(a.id.replace(/\D/g, ""), 10);
      const bn = parseInt(b.id.replace(/\D/g, ""), 10);
      return sortDesc ? bn - an : an - bn;
    });
  }, [tickets, query, statusFilter, priorityFilter, sortDesc]);

  const ticketPreview = filteredTickets.slice(0, 5);
  const selected = tickets.find((t) => t.id === selectedId) ?? null;

  function handleCreateTicket(data: {
    subject: string;
    description: string;
    category: string;
    priority: TicketPriority;
  }) {
    const nextNum = Math.max(...tickets.map((t) => parseInt(t.id.replace(/\D/g, ""), 10))) + 1;
    const id = `TCK-${nextNum}`;
    const newTicket: Ticket = {
      id,
      subject: data.subject,
      status: "open",
      priority: data.priority,
      category: data.category,
      reporter: "You",
      assignee: "Drivee Support",
      updatedAt: "just now",
      openedOn: "Just now",
      messages: [{ author: "You", role: "you", body: data.description, sentAt: "Just now" }],
    };
    setTickets((prev) => [newTicket, ...prev]);
    setNewOpen(false);
    setNewSubject("");
    toast.success(`Ticket ${id} created`);
  }

  function handleReply(ticketId: string, body: string, status: TicketStatus) {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status,
              updatedAt: "just now",
              messages: [...t.messages, { author: "You", role: "you", body, sentAt: "Just now" }],
            }
          : t,
      ),
    );
    toast.success("Reply sent");
  }

  function openNewFromFaq(question: string) {
    setNewSubject(question);
    setNewOpen(true);
  }

  function clearTicketFilters() {
    setStatusFilter("all");
    setPriorityFilter("all");
  }

  return (
    <main className="mx-auto max-w-[1400px] px-6 py-8">
      {/* Header */}
      <div className="mb-6 space-y-5">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            <span className="ai-dot" aria-hidden />
            Support
          </div>
          <h1 className="mt-1 text-[26px] font-semibold tracking-tight text-foreground">
            How can we help?
          </h1>
          <p className="mt-1 text-[14px] text-muted-foreground">Find an answer, or get a human.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative max-w-[640px] flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search help articles and your tickets"
              className="pl-9 h-11 text-[14px]"
            />
          </div>
          <Button
            className="bg-ai text-ai-foreground hover:bg-ai/90 h-11"
            onClick={() => setNewOpen(true)}
          >
            <MessageSquarePlus className="h-4 w-4 mr-1.5" />
            Contact support
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT — Help Center */}
        <section className="lg:col-span-2 min-w-0">
          <Panel title="Help center">
            <div className="flex flex-wrap gap-1.5 px-1">
              {FAQ_CATEGORIES.map((c) => {
                const active = categoryFilter === c;
                return (
                  <button
                    key={c}
                    onClick={() => setCategoryFilter(c)}
                    className={cn(
                      "rounded-full px-3 h-7 text-[12px] font-medium border transition-colors",
                      active
                        ? "border-ai bg-ai-soft text-ai"
                        : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-foreground/20",
                    )}
                  >
                    {c}
                  </button>
                );
              })}
            </div>

            {query.trim() && (
              <div className="px-1 text-[11.5px] text-muted-foreground">
                Articles ({filteredArticles.length})
              </div>
            )}

            {filteredArticles.length === 0 ? (
              <PanelCard className="p-10 text-center">
                <BookOpen className="mx-auto h-6 w-6 text-muted-foreground" />
                <div className="mt-3 text-[14px] font-semibold text-foreground">
                  No articles match your search
                </div>
                <p className="mt-1 text-[12.5px] text-muted-foreground">
                  Try a different keyword or browse another category.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => {
                    setQuery("");
                    setCategoryFilter("All");
                  }}
                >
                  Clear
                </Button>
              </PanelCard>
            ) : (
              <Accordion type="multiple" className="w-full">
                {filteredArticles.map((item) => (
                  <AccordionItem
                    key={item.id}
                    value={item.id}
                    className="rounded-lg border border-border bg-card mb-2 px-4 data-[state=open]:border-ai/30"
                  >
                    <AccordionTrigger className="py-4 text-left text-[14px] font-medium text-foreground hover:no-underline">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 text-[13px] text-foreground/85 leading-relaxed">
                      <p>{item.answer}</p>
                      <div className="mt-3 flex items-center gap-3 text-[11.5px] text-muted-foreground">
                        <span>Was this helpful?</span>
                        <button
                          onClick={() => toast.success("Thanks for the feedback")}
                          className="h-7 w-7 rounded-md hover:bg-muted inline-flex items-center justify-center"
                          aria-label="Helpful"
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => toast.success("Thanks for the feedback")}
                          className="h-7 w-7 rounded-md hover:bg-muted inline-flex items-center justify-center"
                          aria-label="Not helpful"
                        >
                          <ThumbsDown className="h-3.5 w-3.5" />
                        </button>
                        <span className="text-muted-foreground/50">·</span>
                        <button
                          onClick={() => openNewFromFaq(item.question)}
                          className="text-ai hover:underline font-medium"
                        >
                          Still stuck? Contact support
                        </button>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </Panel>
        </section>

        {/* RIGHT — Tickets rail */}
        <aside className="lg:col-span-1 min-w-0">
          <div className="lg:sticky lg:top-4">
            <Panel
              title="Your tickets"
              action={
                <>
                  <span className="text-[11px] text-muted-foreground/70">{openCount} open</span>
                  {rightPaneMode === "expanded" && (
                    <button
                      onClick={() => setRightPaneMode("preview")}
                      className="h-6 w-6 rounded-md hover:bg-muted inline-flex items-center justify-center text-muted-foreground hover:text-foreground"
                      aria-label="Collapse ticket list"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </>
              }
            >
              {rightPaneMode === "expanded" && (
                <div className="flex flex-wrap items-center gap-2">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="h-8 flex-1 min-w-[120px] text-[12px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All statuses</SelectItem>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="in-progress">In progress</SelectItem>
                      <SelectItem value="waiting-on-us">Waiting on us</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger className="h-8 flex-1 min-w-[120px] text-[12px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All priorities</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-2"
                    onClick={() => setSortDesc((s) => !s)}
                    title={sortDesc ? "Newest first" : "Oldest first"}
                  >
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}

              {filteredTickets.length === 0 ? (
                <PanelCard className="p-6 text-center">
                  <Inbox className="mx-auto h-5 w-5 text-muted-foreground" />
                  <div className="mt-2 text-[13px] font-semibold text-foreground">
                    {tickets.length === 0 ? "No tickets yet" : "No tickets match"}
                  </div>
                  <p className="mt-1 text-[11.5px] text-muted-foreground">
                    {tickets.length === 0
                      ? "When you contact support, your conversations show up here."
                      : "Try clearing filters or your search."}
                  </p>
                  {rightPaneMode === "expanded" && tickets.length > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-3"
                      onClick={clearTicketFilters}
                    >
                      Clear filters
                    </Button>
                  )}
                </PanelCard>
              ) : (
                <PanelCard className="overflow-hidden p-0 divide-y divide-border/60">
                  {(rightPaneMode === "expanded" ? filteredTickets : ticketPreview).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setSelectedId(t.id)}
                      className="w-full px-3.5 py-3 text-left transition-colors hover:bg-muted/40 flex items-start gap-2.5"
                    >
                      <span
                        className={cn("mt-1.5 h-2 w-2 rounded-full shrink-0", STATUS_DOT[t.status])}
                        aria-hidden
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10.5px] text-muted-foreground">
                            {t.id}
                          </span>
                          {t.priority === "urgent" || t.priority === "high" ? (
                            <StatusBadge
                              tone={PRIORITY_TONE[t.priority]}
                              className="px-1.5 py-px text-[9.5px]"
                            >
                              {t.priority}
                            </StatusBadge>
                          ) : null}
                        </div>
                        <div className="mt-0.5 text-[13px] font-medium text-foreground line-clamp-2">
                          {t.subject}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
                          <span>{STATUS_LABEL[t.status]}</span>
                          <span className="text-muted-foreground/50">·</span>
                          <Clock className="h-2.5 w-2.5" />
                          <span>{t.updatedAt}</span>
                          {t.messages.length > 1 && (
                            <>
                              <span className="text-muted-foreground/50">·</span>
                              <MessageSquare className="h-2.5 w-2.5" />
                              <span>{t.messages.length}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60 mt-1 shrink-0" />
                    </button>
                  ))}
                </PanelCard>
              )}

              {rightPaneMode === "preview" && filteredTickets.length > ticketPreview.length && (
                <button
                  onClick={() => setRightPaneMode("expanded")}
                  className="mt-2 w-full text-center text-[12px] text-ai hover:underline font-medium py-1.5"
                >
                  View all {filteredTickets.length} tickets
                </button>
              )}
              {rightPaneMode === "preview" &&
                filteredTickets.length > 0 &&
                filteredTickets.length <= ticketPreview.length &&
                tickets.length > ticketPreview.length && (
                  <button
                    onClick={() => setRightPaneMode("expanded")}
                    className="mt-2 w-full text-center text-[12px] text-ai hover:underline font-medium py-1.5"
                  >
                    View all tickets
                  </button>
                )}
            </Panel>
          </div>
        </aside>
      </div>

      {/* Ticket detail sheet */}
      <TicketDetailSheet
        ticket={selected}
        onClose={() => setSelectedId(null)}
        onReply={handleReply}
      />

      {/* New ticket sheet */}
      <NewTicketSheet
        open={newOpen}
        onOpenChange={(o) => {
          setNewOpen(o);
          if (!o) setNewSubject("");
        }}
        initialSubject={newSubject}
        onSubmit={handleCreateTicket}
      />
    </main>
  );
}

// ---------- Ticket detail sheet ----------
function TicketDetailSheet({
  ticket,
  onClose,
  onReply,
}: {
  ticket: Ticket | null;
  onClose: () => void;
  onReply: (id: string, body: string, status: TicketStatus) => void;
}) {
  const [reply, setReply] = useState("");
  const [status, setStatus] = useState<TicketStatus>("open");

  // Sync status when ticket changes
  const lastId = useRef<string | null>(null);
  if (ticket && lastId.current !== ticket.id) {
    lastId.current = ticket.id;
    setStatus(ticket.status);
    setReply("");
  }

  return (
    <Sheet open={!!ticket} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="sm:max-w-[640px] flex flex-col p-0 gap-0">
        {ticket && (
          <>
            <div className="px-6 py-4 border-b border-border">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-[11.5px] text-muted-foreground">{ticket.id}</span>
                  <StatusBadge tone={STATUS_TONE[ticket.status]}>
                    {STATUS_LABEL[ticket.status]}
                  </StatusBadge>
                  <StatusBadge tone={PRIORITY_TONE[ticket.priority]}>{ticket.priority}</StatusBadge>
                </div>
                <SheetClose asChild>
                  <Button variant="ghost" size="icon-sm">
                    <X className="h-4 w-4" />
                  </Button>
                </SheetClose>
              </div>
              <h2 className="mt-2 text-[17px] font-semibold tracking-tight text-foreground">
                {ticket.subject}
              </h2>
              <div className="mt-1.5 text-[12px] text-muted-foreground">
                Opened {ticket.openedOn} by {ticket.reporter} · Assigned to {ticket.assignee}
              </div>
            </div>

            <div className="flex-1 overflow-hidden flex flex-col">
              <ScrollArea className="flex-1 min-h-0">
                <div className="px-6 py-5 space-y-4">
                  {ticket.messages.map((m, idx) => (
                    <div key={idx} className="flex gap-3">
                      <Avatar className="h-8 w-8 shrink-0">
                        <AvatarFallback
                          className={cn(
                            "text-[11px]",
                            m.role === "support"
                              ? "bg-ai-soft text-ai"
                              : "bg-muted text-muted-foreground",
                          )}
                        >
                          {m.role === "support" ? "DS" : initialsOf(m.author)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2">
                          <span className="text-[13px] font-semibold text-foreground">
                            {m.author}
                          </span>
                          <span className="text-[10.5px] uppercase tracking-[0.1em] text-muted-foreground">
                            {m.role === "support" ? "support" : "you"}
                          </span>
                          <span className="text-[11px] text-muted-foreground ml-auto">
                            {m.sentAt}
                          </span>
                        </div>
                        <div
                          className={cn(
                            "mt-1.5 rounded-xl border px-3.5 py-2.5 text-[13px] leading-relaxed text-foreground/85 max-w-[90%]",
                            m.role === "support"
                              ? "bg-ai-soft/30 border-ai/15"
                              : "bg-card border-border",
                          )}
                        >
                          {m.body}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              <div className="px-6 py-4 border-t border-border bg-muted/30 shrink-0">
                <Textarea
                  rows={3}
                  placeholder="Write a reply…"
                  className="resize-none"
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                />
                <div className="flex justify-between items-center mt-2 gap-2">
                  <span className="text-[11px] text-muted-foreground">
                    Replies are sent to your support inbox.
                  </span>
                  <div className="flex items-center gap-2">
                    <Select value={status} onValueChange={(v) => setStatus(v as TicketStatus)}>
                      <SelectTrigger className="h-8 w-[140px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="in-progress">In progress</SelectItem>
                        <SelectItem value="waiting-on-us">Waiting on us</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      size="sm"
                      className="bg-ai text-ai-foreground hover:bg-ai/90"
                      disabled={!reply.trim()}
                      onClick={() => {
                        onReply(ticket.id, reply.trim(), status);
                        setReply("");
                      }}
                    >
                      <Send className="h-3.5 w-3.5 mr-1.5" />
                      Send reply
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

// ---------- New ticket sheet ----------
function NewTicketSheet({
  open,
  onOpenChange,
  initialSubject,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  initialSubject: string;
  onSubmit: (data: {
    subject: string;
    description: string;
    category: string;
    priority: TicketPriority;
  }) => void;
}) {
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Account");
  const [priority, setPriority] = useState<TicketPriority>("normal");
  const [files, setFiles] = useState<string[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);

  // Reset when opened
  const lastOpen = useRef(false);
  if (open && !lastOpen.current) {
    lastOpen.current = true;
    setSubject(initialSubject);
    setDescription("");
    setCategory("Account");
    setPriority("normal");
    setFiles([]);
  }
  if (!open && lastOpen.current) lastOpen.current = false;

  const canSubmit = subject.trim().length > 0 && description.trim().length > 0;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="sm:max-w-[520px] flex flex-col p-0 gap-0">
        <div className="px-6 py-4 border-b border-border flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-semibold text-foreground">Create a new ticket</h2>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              We typically reply within one business day.
            </p>
          </div>
          <SheetClose asChild>
            <Button variant="ghost" size="icon-sm">
              <X className="h-4 w-4" />
            </Button>
          </SheetClose>
        </div>

        <ScrollArea className="flex-1 min-h-0">
          <div className="px-6 py-5 space-y-5">
            <div className="space-y-1.5">
              <Label>Subject</Label>
              <Input
                placeholder="What's going on?"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Account">Account</SelectItem>
                    <SelectItem value="Billing">Billing</SelectItem>
                    <SelectItem value="Sofia setup">Sofia setup</SelectItem>
                    <SelectItem value="Integrations">Integrations</SelectItem>
                    <SelectItem value="Bug report">Bug report</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Priority</Label>
                <Select value={priority} onValueChange={(v) => setPriority(v as TicketPriority)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea
                rows={6}
                placeholder="Describe the issue with as much detail as you can."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Attachments (optional)</Label>
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="w-full rounded-lg border-2 border-dashed border-border bg-muted/30 p-5 text-center hover:bg-muted/50 transition-colors"
              >
                <Paperclip className="mx-auto h-5 w-5 text-muted-foreground" />
                <div className="text-[12.5px] text-muted-foreground mt-1">
                  Drop files or click to attach
                </div>
                <div className="text-[11px] text-muted-foreground/70 mt-0.5">Up to 10MB each</div>
              </button>
              <input
                ref={fileInput}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => {
                  const names = Array.from(e.target.files ?? []).map((f) => f.name);
                  if (names.length) setFiles((prev) => [...prev, ...names]);
                  e.target.value = "";
                }}
              />
              {files.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {files.map((name, i) => (
                    <span
                      key={`${name}-${i}`}
                      className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-0.5 text-[11.5px] text-foreground/80"
                    >
                      {name}
                      <button
                        onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
                        className="text-muted-foreground hover:text-foreground"
                        aria-label={`Remove ${name}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </ScrollArea>

        <div className="px-6 py-4 border-t border-border flex justify-end gap-2 shrink-0">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            className="bg-ai text-ai-foreground hover:bg-ai/90"
            disabled={!canSubmit}
            onClick={() =>
              onSubmit({
                subject: subject.trim(),
                description: description.trim(),
                category,
                priority,
              })
            }
          >
            Submit ticket
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
