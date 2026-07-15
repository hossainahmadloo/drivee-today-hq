import { useState, useRef, useEffect, useMemo } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SequenceTrack } from "./SequenceTrack";
import {
  Car,
  Calendar,
  UserCheck,
  Mail,
  Phone,
  Star,
  Check,
  Send,
  Sparkles,
  Clock,
  Plus,
  StickyNote,
  ListTodo,
  MessageSquare,
  Activity,
  CheckCircle2,
  CircleDot,
  Bot,
  Loader2,
  PhoneCall,
  MailIcon,
  Pause,
  Play,
  X,
  Edit3,
  Zap,
  ChevronLeft,
} from "lucide-react";
import type { Customer, CustomerNote, StaffTask, CustomerMessage } from "@/lib/review-max-data";

const statusBadge: Record<string, { label: string; className: string }> = {
  active: { label: "Active", className: "bg-primary/10 text-primary border-primary/20" },
  completed: { label: "Completed", className: "bg-success/10 text-success border-success/20" },
  "at-risk": {
    label: "At Risk",
    className: "bg-destructive/10 text-destructive border-destructive/20",
  },
  resolved: { label: "Resolved", className: "bg-muted text-muted-foreground border-border" },
};

const staffMembers = [
  "Marcus Chen",
  "Sarah Palmer",
  "Dwayne Brooks",
  "Lisa Nguyen",
  "Service Dept",
  "Parts Dept",
  "Finance Dept",
  "GM",
];

const channelIcon: Record<string, typeof Mail> = {
  email: MailIcon,
  sms: MessageSquare,
  phone: PhoneCall,
  system: Bot,
};

interface Props {
  customer: Customer | null;
  open: boolean;
  onClose: () => void;
}

function generateAIResponse(customer: Customer): string {
  const name = customer.name.split(" ")[0];
  const vehicle = customer.vehicle;
  const salesperson = customer.salesperson;

  if (customer.sentimentScore !== null && customer.sentimentScore <= 2) {
    return `Dear ${customer.name},\n\nThank you for taking the time to share your experience with us regarding your ${vehicle} purchase. I want you to know that your feedback is being taken very seriously.\n\nI would love the opportunity to speak with you directly. Would you be available for a brief call this week?\n\nWarm regards,\n${salesperson}`;
  }

  if (customer.sentimentScore !== null && customer.sentimentScore >= 4) {
    return `Dear ${customer.name},\n\nThank you so much for your wonderful review of your ${vehicle} purchase experience!\n\nWe'd love for you to share your experience on Google Reviews — it helps other customers find a dealership they can trust.\n\nBest regards,\n${salesperson}`;
  }

  return `Dear ${customer.name},\n\nI hope you're enjoying your new ${vehicle}! I wanted to personally check in and see how everything is going since your purchase.\n\nBest regards,\n${salesperson}`;
}

// Next AI action data based on sequence
function getNextAIAction(customer: Customer) {
  const waitingStep = customer.sequence.find((s) => s.status === "waiting");
  if (!waitingStep) return null;

  const scheduledDate = waitingStep.scheduledAt
    ? new Date(waitingStep.scheduledAt)
    : new Date(Date.now() + 86400000 * 3);
  const now = new Date();
  const diff = scheduledDate.getTime() - now.getTime();
  const totalWindow = 7 * 24 * 60 * 60 * 1000; // 7 days
  const progress = Math.max(0, Math.min(1, 1 - diff / totalWindow));

  const channelType =
    waitingStep.type === "sms" ? "SMS" : waitingStep.type === "email" ? "Email" : "Review Request";

  let previewMessage = "";
  if (waitingStep.type === "sms") {
    previewMessage = `Hi ${customer.name.split(" ")[0]}, just checking in on your new ${customer.vehicle}! How's everything going? — ${customer.salesperson}`;
  } else if (waitingStep.type === "email") {
    previewMessage = `Follow-up email about ${customer.vehicle} purchase experience and satisfaction check.`;
  } else {
    previewMessage = `Review request with direct link to leave feedback on Google Reviews.`;
  }

  const isSoon = diff < 24 * 60 * 60 * 1000;

  return {
    step: waitingStep,
    channelType,
    scheduledDate,
    progress,
    previewMessage,
    countdown: waitingStep.countdown || "Soon",
    status: isSoon ? "Sending Soon" : "Scheduled",
    isSoon,
  };
}

export function CustomerDetailDrawer({ customer, open, onClose }: Props) {
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<CustomerMessage[]>([]);
  const [emailBody, setEmailBody] = useState("");
  const [smsBody, setSmsBody] = useState("");
  const [isGeneratingEmail, setIsGeneratingEmail] = useState(false);
  const [isGeneratingSms, setIsGeneratingSms] = useState(false);
  const [newNote, setNewNote] = useState("");
  const [notes, setNotes] = useState<CustomerNote[]>([]);
  const [tasks, setTasks] = useState<StaffTask[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskAssignee, setNewTaskAssignee] = useState("");
  const [showAddTask, setShowAddTask] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [commChannel, setCommChannel] = useState<"text" | "email">("text");
  const [commDrawerOpen, setCommDrawerOpen] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<string>("active");
  const [aiPaused, setAiPaused] = useState(false);
  const threadEndRef = useRef<HTMLDivElement>(null);

  const [lastCustomerId, setLastCustomerId] = useState<string | null>(null);
  if (customer && customer.id !== lastCustomerId) {
    setLastCustomerId(customer.id);
    setNotes(customer.notes);
    setTasks(customer.tasks);
    setDraft(customer.aiDraft || "");
    setMessages(customer.messages);
    setActiveTab("overview");
    setShowAddTask(false);
    setNewNote("");
    setNewTaskTitle("");
    setCurrentStatus(customer.status);
    setEmailBody("");
    setSmsBody("");
    setIsGeneratingEmail(false);
    setIsGeneratingSms(false);
    setCommDrawerOpen(false);
    setAiPaused(false);
  }

  // Build activity list — must be before early return
  const activities = useMemo(() => {
    if (!customer) return [];
    const list: {
      date: string;
      icon: typeof Mail;
      iconClass: string;
      title: string;
      detail: string;
      by: string;
    }[] = [];
    messages.forEach((msg) => {
      const ChannelIcon = channelIcon[msg.channel] || MessageSquare;
      const channelLabel =
        msg.channel === "email"
          ? "Email"
          : msg.channel === "sms"
            ? "SMS"
            : msg.channel === "phone"
              ? "Phone call"
              : "System";
      list.push({
        date: msg.timestamp,
        icon: ChannelIcon,
        iconClass:
          msg.channel === "email"
            ? "text-primary"
            : msg.channel === "sms"
              ? "text-success"
              : msg.channel === "phone"
                ? "text-warning"
                : "text-muted-foreground",
        title: `${channelLabel} ${msg.from === "customer" ? "received" : "sent"}`,
        detail: msg.content.length > 80 ? msg.content.slice(0, 80) + "…" : msg.content,
        by: msg.senderName,
      });
    });
    if (customer) {
      customer.actionLog.forEach((log) =>
        list.push({
          date: log.date,
          icon: CircleDot,
          iconClass: "text-primary",
          title: log.action,
          detail: "",
          by: log.by,
        }),
      );
      customer.sequence
        .filter((s) => s.completedAt)
        .forEach((step) =>
          list.push({
            date: step.completedAt!,
            icon: Check,
            iconClass: "text-primary",
            title: `Sequence: ${step.label}`,
            detail: "",
            by: "System",
          }),
        );
    }
    notes.forEach((note) =>
      list.push({
        date: note.createdAt,
        icon: StickyNote,
        iconClass: "text-warning",
        title: "Note added",
        detail: note.text.length > 80 ? note.text.slice(0, 80) + "…" : note.text,
        by: note.author,
      }),
    );
    tasks.forEach((task) =>
      list.push({
        date: task.dueDate,
        icon: task.completed ? CheckCircle2 : ListTodo,
        iconClass: task.completed ? "text-success" : "text-muted-foreground",
        title: task.completed ? `Task completed: ${task.title}` : `Task assigned: ${task.title}`,
        detail: "",
        by: task.assignedTo,
      }),
    );
    list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return list;
  }, [messages, notes, tasks, customer]);

  useEffect(() => {
    if (commDrawerOpen) {
      threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, commDrawerOpen]);

  if (!customer) return null;

  const badge = statusBadge[currentStatus];
  const pendingTasks = tasks.filter((t) => !t.completed).length;
  const nextAI = getNextAIAction(customer);

  const addNote = () => {
    if (!newNote.trim()) return;
    setNotes((prev) => [
      {
        id: `n-${Date.now()}`,
        text: newNote.trim(),
        author: "You",
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    setNewNote("");
  };

  const addTask = () => {
    if (!newTaskTitle.trim() || !newTaskAssignee) return;
    setTasks((prev) => [
      ...prev,
      {
        id: `t-${Date.now()}`,
        title: newTaskTitle.trim(),
        assignedTo: newTaskAssignee,
        dueDate: new Date(Date.now() + 3 * 86400000).toISOString().split("T")[0],
        completed: false,
      },
    ]);
    setNewTaskTitle("");
    setNewTaskAssignee("");
    setShowAddTask(false);
  };

  const toggleTask = (taskId: string) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)));
  };

  const handleSendEmail = () => {
    if (!emailBody.trim()) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        from: "dealer",
        channel: "email",
        content: emailBody.trim(),
        timestamp: new Date().toISOString(),
        senderName: "You",
      },
    ]);
    setEmailBody("");
  };

  const handleSendSms = () => {
    if (!smsBody.trim()) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        from: "dealer",
        channel: "sms",
        content: smsBody.trim(),
        timestamp: new Date().toISOString(),
        senderName: "You",
      },
    ]);
    setSmsBody("");
  };

  const handleLogCall = () => {
    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        from: "dealer",
        channel: "phone",
        content: `Called ${customer.name} at ${customer.phone}`,
        timestamp: new Date().toISOString(),
        senderName: "You",
      },
    ]);
  };

  const handleGenerateEmail = () => {
    setIsGeneratingEmail(true);
    setTimeout(() => {
      setEmailBody(generateAIResponse(customer));
      setIsGeneratingEmail(false);
    }, 1200);
  };

  const handleGenerateSms = () => {
    setIsGeneratingSms(true);
    setTimeout(() => {
      const name = customer.name.split(" ")[0];
      const smsResponse =
        customer.sentimentScore !== null && customer.sentimentScore <= 2
          ? `Hi ${name}, this is ${customer.salesperson} from the dealership. I saw your feedback about your ${customer.vehicle} and I'm truly sorry. Can I give you a call today?`
          : customer.sentimentScore !== null && customer.sentimentScore >= 4
            ? `Hi ${name}! Thanks for the kind words about your ${customer.vehicle}! Would you mind leaving us a quick Google review? [Link]`
            : `Hi ${name}, this is ${customer.salesperson}. Just checking in on your new ${customer.vehicle} — how's everything going?`;
      setSmsBody(smsResponse);
      setIsGeneratingSms(false);
    }, 800);
  };

  const openComm = (channel: "text" | "email") => {
    setCommChannel(channel);
    setCommDrawerOpen(true);
  };

  // ---- Communication Drawer View ----
  if (commDrawerOpen) {
    return (
      <Sheet
        open={open}
        onOpenChange={(v) => {
          if (!v) {
            onClose();
            setCommDrawerOpen(false);
          }
        }}
      >
        <SheetContent
          side="right"
          className="w-full sm:max-w-3xl p-0 flex flex-col bg-background border-l shadow-2xl transition-all duration-500 ease-out data-[state=open]:animate-slide-in-right"
        >
          <SheetDescription className="sr-only">
            Communication with {customer.name}
          </SheetDescription>

          {/* Pinned Customer Header */}
          <div className="shrink-0 bg-card border-b px-5 pt-4 pb-3">
            <div className="flex items-center gap-3 mb-3">
              <Button
                size="sm"
                variant="ghost"
                className="h-7 w-7 p-0 -ml-1"
                onClick={() => setCommDrawerOpen(false)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="flex-1 min-w-0">
                <SheetTitle className="text-sm font-bold leading-tight">{customer.name}</SheetTitle>
                <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                  <span>{customer.phone}</span>
                  <span className="text-border">·</span>
                  <span className="truncate">{customer.email}</span>
                </div>
              </div>
              <Badge
                variant="outline"
                className={`text-sm font-semibold shrink-0 ${badge.className}`}
              >
                {badge.label}
              </Badge>
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Car className="h-3 w-3" />
                {customer.vehicle}
              </span>
              <span className="flex items-center gap-1">
                <UserCheck className="h-3 w-3" />
                {customer.salesperson}
              </span>
            </div>
          </div>

          {/* Next AI Action Module */}
          {nextAI && (
            <div className="shrink-0 mx-4 mt-3 rounded-xl border border-primary/15 bg-gradient-to-br from-primary/[0.04] to-primary/[0.08] p-3.5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <div className="h-5 w-5 rounded-md bg-primary/10 flex items-center justify-center">
                    <Zap className="h-3 w-3 text-primary" />
                  </div>
                  <span className="text-sm font-semibold text-foreground">Next AI Action</span>
                </div>
                <Badge
                  variant="outline"
                  className={`text-sm font-semibold px-2 ${aiPaused ? "bg-warning/10 text-warning border-warning/20" : nextAI.isSoon ? "bg-success/10 text-success border-success/20 animate-pulse" : "bg-primary/10 text-primary border-primary/20"}`}
                >
                  {aiPaused ? "Paused" : nextAI.status}
                </Badge>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                <span className="font-medium text-foreground">{nextAI.channelType}</span>
                <span className="text-border">·</span>
                <Clock className="h-2.5 w-2.5" />
                <span className="tabular-nums">
                  {nextAI.scheduledDate.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}{" "}
                  at{" "}
                  {nextAI.scheduledDate.toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </span>
              </div>

              {/* Countdown Timer Bar */}
              <div className="relative h-1.5 rounded-full bg-muted/60 mb-2 overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-primary/60 to-primary transition-all duration-1000"
                  style={{ width: `${nextAI.progress * 100}%` }}
                />
                {/* Glowing dot */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 h-3 w-3 rounded-full bg-primary shadow-[0_0_8px_2px_var(--primary)] transition-all duration-1000"
                  style={{ left: `calc(${nextAI.progress * 100}% - 6px)` }}
                />
              </div>
              <div className="flex items-center justify-between text-sm text-muted-foreground mb-2.5">
                <span>Now</span>
                <span className="tabular-nums font-medium text-foreground">
                  In {nextAI.countdown}
                </span>
              </div>

              {/* Message Preview */}
              <div className="bg-background/60 rounded-lg border border-border/40 p-2.5 mb-2.5">
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                  {nextAI.previewMessage}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 text-xs flex-1 gap-1"
                  onClick={() => {
                    if (nextAI.channelType === "SMS") {
                      setSmsBody(nextAI.previewMessage);
                      setCommChannel("text");
                    } else {
                      setEmailBody(nextAI.previewMessage);
                      setCommChannel("email");
                    }
                  }}
                >
                  <Edit3 className="h-2.5 w-2.5" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 text-xs flex-1 gap-1"
                  onClick={() => setAiPaused(!aiPaused)}
                >
                  {aiPaused ? (
                    <>
                      <Play className="h-2.5 w-2.5" />
                      Resume
                    </>
                  ) : (
                    <>
                      <Pause className="h-2.5 w-2.5" />
                      Pause
                    </>
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 text-xs gap-1 text-destructive border-destructive/20 hover:bg-destructive/10"
                >
                  <X className="h-2.5 w-2.5" />
                </Button>
                <Button
                  size="sm"
                  className="h-6 text-xs flex-1 gap-1 bg-primary hover:bg-primary/90"
                >
                  <Send className="h-2.5 w-2.5" />
                  Send Now
                </Button>
              </div>
            </div>
          )}

          {/* Conversation Thread */}
          <ScrollArea className="flex-1 min-h-0">
            <div className="p-4 space-y-3">
              {messages.length === 0 ? (
                <div className="text-center py-12">
                  <MessageSquare className="h-8 w-8 text-muted-foreground/20 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">
                    No messages yet. Start the conversation.
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isDealer = msg.from === "dealer";
                  const isSystem = msg.from === "system";
                  const MsgIcon = channelIcon[msg.channel] || MessageSquare;
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isDealer ? "justify-end" : "justify-start"}`}
                    >
                      {isSystem ? (
                        <div className="w-full flex items-center gap-2 py-1">
                          <div className="h-px flex-1 bg-border" />
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Bot className="h-3 w-3" />
                            <span>{msg.content}</span>
                          </div>
                          <div className="h-px flex-1 bg-border" />
                        </div>
                      ) : (
                        <div className={`max-w-[85%] ${isDealer ? "order-last" : ""}`}>
                          <div
                            className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${isDealer ? "bg-primary text-primary-foreground rounded-br-md" : "bg-muted/60 text-foreground rounded-bl-md border border-border/40"}`}
                          >
                            {msg.content}
                          </div>
                          <div
                            className={`flex items-center gap-1.5 mt-1 text-sm text-muted-foreground ${isDealer ? "justify-end" : ""}`}
                          >
                            <MsgIcon className="h-2.5 w-2.5" />
                            <span>{msg.senderName}</span>
                            <span className="text-border">·</span>
                            <span className="tabular-nums">
                              {new Date(msg.timestamp).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                hour: "numeric",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
              <div ref={threadEndRef} />
            </div>
          </ScrollArea>

          {/* Compose Box — pinned at bottom */}
          <div className="shrink-0 border-t bg-card p-3 space-y-2">
            {commChannel === "text" ? (
              <>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <MessageSquare className="h-3 w-3" />
                    To: {customer.phone}
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-5 text-xs text-primary px-1.5"
                    onClick={handleGenerateSms}
                    disabled={isGeneratingSms}
                  >
                    {isGeneratingSms ? (
                      <>
                        <Loader2 className="h-2.5 w-2.5 mr-1 animate-spin" />…
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-2.5 w-2.5 mr-1" />
                        AI
                      </>
                    )}
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Textarea
                    placeholder="Type a message…"
                    value={smsBody}
                    onChange={(e) => setSmsBody(e.target.value)}
                    className="text-xs leading-relaxed min-h-[44px] max-h-[100px] resize-none flex-1 rounded-xl"
                  />
                  <Button
                    size="icon"
                    className="h-[44px] w-[44px] rounded-xl shrink-0"
                    disabled={!smsBody.trim()}
                    onClick={handleSendSms}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
                <span className="text-sm text-muted-foreground tabular-nums">
                  {smsBody.length}/160
                </span>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <MailIcon className="h-3 w-3" />
                    To: {customer.email}
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-5 text-xs text-primary px-1.5"
                    onClick={handleGenerateEmail}
                    disabled={isGeneratingEmail}
                  >
                    {isGeneratingEmail ? (
                      <>
                        <Loader2 className="h-2.5 w-2.5 mr-1 animate-spin" />…
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-2.5 w-2.5 mr-1" />
                        AI
                      </>
                    )}
                  </Button>
                </div>
                <Textarea
                  placeholder="Write an email…"
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  className="text-xs leading-relaxed min-h-[80px] max-h-[180px] resize-none rounded-xl"
                />
                <div className="flex justify-end">
                  <Button
                    size="sm"
                    className="h-7 text-xs rounded-lg"
                    disabled={!emailBody.trim()}
                    onClick={handleSendEmail}
                  >
                    <Send className="h-3 w-3 mr-1" />
                    Send Email
                  </Button>
                </div>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  // ---- Default Customer Summary View ----
  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 flex flex-col">
        {/* Header */}
        <div className="px-5 pt-5 pb-3 border-b bg-card shrink-0">
          <SheetHeader className="mb-3">
            <div className="flex items-center justify-between">
              <SheetTitle className="text-base font-bold">{customer.name}</SheetTitle>
              <Select value={currentStatus} onValueChange={setCurrentStatus}>
                <SelectTrigger
                  className={`h-6 text-xs font-semibold border rounded-full px-2.5 w-auto gap-1 ${badge.className}`}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active" className="text-xs">
                    Active
                  </SelectItem>
                  <SelectItem value="completed" className="text-xs">
                    Completed
                  </SelectItem>
                  <SelectItem value="at-risk" className="text-xs">
                    At Risk
                  </SelectItem>
                  <SelectItem value="resolved" className="text-xs">
                    Resolved
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <SheetDescription className="sr-only">
              Customer details for {customer.name}
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Car className="h-3 w-3" />
              {customer.vehicle}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {new Date(customer.saleDate).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </span>
            <span className="flex items-center gap-1">
              <UserCheck className="h-3 w-3" />
              {customer.salesperson}
            </span>
            {customer.sentimentScore !== null && (
              <span className="flex items-center gap-1">
                <Star
                  className={`h-3 w-3 ${customer.sentimentScore >= 4 ? "text-warning fill-warning" : customer.sentimentScore >= 3 ? "text-warning fill-warning" : "text-destructive fill-destructive"}`}
                />
                {customer.sentimentScore}/5
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 mt-3">
            <Button
              size="sm"
              variant="outline"
              className="h-8 text-sm flex-1 bg-success/10 border-success/30 text-success hover:bg-success/20"
              onClick={() => openComm("text")}
            >
              <MessageSquare className="h-3.5 w-3.5 mr-1.5 text-success" />
              Text
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8 text-sm flex-1 bg-primary/10 border-primary/30 text-primary hover:bg-primary/20"
              onClick={() => openComm("email")}
            >
              <MailIcon className="h-3.5 w-3.5 mr-1.5" />
              Email
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8 text-sm flex-1 bg-warning/10 border-warning/30 text-warning hover:bg-warning/20"
              asChild
            >
              <a href={`tel:${customer.phone.replace(/[^+\d]/g, "")}`} onClick={handleLogCall}>
                <PhoneCall className="h-3.5 w-3.5 mr-1.5 text-warning" />
                Call
              </a>
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="flex flex-col flex-1 min-h-0"
        >
          <TabsList className="w-full justify-start rounded-none border-b bg-transparent h-9 px-5 shrink-0">
            <TabsTrigger
              value="overview"
              className="text-xs data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none pb-2"
            >
              <Activity className="h-3 w-3 mr-1" />
              Overview
            </TabsTrigger>
            <TabsTrigger
              value="notes"
              className="text-xs data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none pb-2"
            >
              <StickyNote className="h-3 w-3 mr-1" />
              Notes
              {notes.length > 0 && (
                <span className="ml-1 text-sm bg-muted px-1 rounded">{notes.length}</span>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="tasks"
              className="text-xs data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none pb-2"
            >
              <ListTodo className="h-3 w-3 mr-1" />
              Tasks
              {pendingTasks > 0 && (
                <span className="ml-1 text-sm bg-primary/10 text-primary px-1 rounded">
                  {pendingTasks}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 flex flex-col min-h-0">
            {/* Overview Tab */}
            <TabsContent value="overview" className="mt-0 flex-1 flex flex-col min-h-0">
              <ScrollArea className="flex-1">
                <div className="p-5 space-y-5">
                  {/* Next AI Action — compact in overview */}
                  {nextAI && (
                    <div className="rounded-xl border border-primary/15 bg-gradient-to-br from-primary/[0.03] to-primary/[0.06] p-3">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          <Zap className="h-3 w-3 text-primary" />
                          <span className="text-xs font-semibold text-foreground">
                            Next AI Action
                          </span>
                        </div>
                        <Badge
                          variant="outline"
                          className={`text-[8px] px-1.5 ${nextAI.isSoon ? "bg-success/10 text-success border-success/20" : "bg-primary/10 text-primary border-primary/20"}`}
                        >
                          {nextAI.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5">
                        <span className="font-medium text-foreground">{nextAI.channelType}</span>
                        <span>·</span>
                        <span className="tabular-nums">In {nextAI.countdown}</span>
                      </div>
                      <div className="relative h-1 rounded-full bg-muted/60 overflow-hidden">
                        <div
                          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-primary/60 to-primary"
                          style={{ width: `${nextAI.progress * 100}%` }}
                        />
                        <div
                          className="absolute top-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-primary shadow-[0_0_6px_1px_var(--primary)]"
                          style={{ left: `calc(${nextAI.progress * 100}% - 5px)` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Sequence */}
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">
                      Sequence Progress
                    </h4>
                    <div className="bg-muted/30 rounded-lg p-4 flex justify-center">
                      <SequenceTrack steps={customer.sequence} />
                    </div>
                  </div>

                  {/* Feedback */}
                  {customer.feedback && (
                    <div>
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">
                        Feedback
                      </h4>
                      <div className="flex items-center gap-1 mb-2">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${s <= (customer.sentimentScore ?? 0) ? "text-warning fill-warning" : "text-border"}`}
                          />
                        ))}
                      </div>
                      <div className="bg-muted/30 rounded-lg p-3.5 border border-border/50">
                        <p className="text-xs text-foreground leading-relaxed">
                          "{customer.feedback}"
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Contact */}
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">
                      Contact
                    </h4>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-xs">
                        <Mail className="h-3 w-3 text-muted-foreground" />
                        <span className="text-foreground">{customer.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <Phone className="h-3 w-3 text-muted-foreground" />
                        <span className="text-foreground">{customer.phone}</span>
                      </div>
                    </div>
                  </div>

                  {/* Activity Timeline */}
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">
                      Activity
                    </h4>
                    {activities.length === 0 ? (
                      <div className="text-center py-6">
                        <Activity className="h-6 w-6 text-muted-foreground/20 mx-auto mb-2" />
                        <p className="text-xs text-muted-foreground">No activity yet.</p>
                      </div>
                    ) : (
                      <div className="relative before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-border">
                        {activities.map((act, i) => {
                          const Icon = act.icon;
                          return (
                            <div key={i} className="flex items-start gap-3 relative py-2">
                              <div
                                className={`shrink-0 mt-0.5 bg-card relative z-10 rounded-full p-0.5 ${act.iconClass}`}
                              >
                                <Icon className="h-3 w-3" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm text-foreground font-medium leading-snug">
                                  {act.title}
                                </p>
                                {act.detail && (
                                  <p className="text-xs text-muted-foreground leading-snug mt-0.5 line-clamp-2">
                                    {act.detail}
                                  </p>
                                )}
                                <p className="text-xs text-muted-foreground/70 mt-0.5 tabular-nums">
                                  {new Date(act.date).toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    hour: "numeric",
                                    minute: "2-digit",
                                  })}{" "}
                                  · {act.by}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>

            {/* Notes Tab */}
            <TabsContent value="notes" className="mt-0 flex-1 overflow-auto">
              <ScrollArea className="h-full">
                <div className="p-5 space-y-4">
                  <div className="space-y-2">
                    <Textarea
                      placeholder="Add a note about this customer…"
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      className="text-xs min-h-[70px] resize-none"
                    />
                    <Button
                      size="sm"
                      className="h-7 text-xs"
                      onClick={addNote}
                      disabled={!newNote.trim()}
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Add Note
                    </Button>
                  </div>
                  {notes.length === 0 ? (
                    <div className="text-center py-8">
                      <StickyNote className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground">No notes yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {notes.map((note) => (
                        <div
                          key={note.id}
                          className="bg-muted/30 rounded-lg p-3 border border-border/50"
                        >
                          <p className="text-xs text-foreground leading-relaxed">{note.text}</p>
                          <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                            <UserCheck className="h-2.5 w-2.5" />
                            {note.author} ·{" "}
                            {new Date(note.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              hour: "numeric",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            {/* Tasks Tab */}
            <TabsContent value="tasks" className="mt-0 flex-1 overflow-auto">
              <ScrollArea className="h-full">
                <div className="p-5 space-y-4">
                  {!showAddTask ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs w-full"
                      onClick={() => setShowAddTask(true)}
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Add Task
                    </Button>
                  ) : (
                    <div className="bg-muted/30 rounded-lg p-3 border border-border/50 space-y-2">
                      <Input
                        placeholder="Task description…"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        className="h-7 text-xs"
                      />
                      <Select value={newTaskAssignee} onValueChange={setNewTaskAssignee}>
                        <SelectTrigger className="h-7 text-xs">
                          <SelectValue placeholder="Assign to…" />
                        </SelectTrigger>
                        <SelectContent>
                          {staffMembers.map((s) => (
                            <SelectItem key={s} value={s} className="text-xs">
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <div className="flex gap-1.5">
                        <Button
                          size="sm"
                          className="h-6 text-xs flex-1"
                          onClick={addTask}
                          disabled={!newTaskTitle.trim() || !newTaskAssignee}
                        >
                          Create
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 text-xs"
                          onClick={() => setShowAddTask(false)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                  {tasks.length === 0 ? (
                    <div className="text-center py-8">
                      <ListTodo className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground">No tasks assigned yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {tasks.map((task) => (
                        <div
                          key={task.id}
                          className={`flex items-start gap-2.5 rounded-lg p-2.5 transition-colors ${task.completed ? "bg-muted/20 opacity-60" : "bg-card border border-border/50"}`}
                        >
                          <Checkbox
                            checked={task.completed}
                            onCheckedChange={() => toggleTask(task.id)}
                            className="mt-0.5"
                          />
                          <div className="flex-1 min-w-0">
                            <p
                              className={`text-xs leading-snug ${task.completed ? "line-through text-muted-foreground" : "text-foreground font-medium"}`}
                            >
                              {task.title}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs text-muted-foreground flex items-center gap-0.5">
                                <UserCheck className="h-2.5 w-2.5" />
                                {task.assignedTo}
                              </span>
                              <span className="text-xs text-muted-foreground flex items-center gap-0.5">
                                <Calendar className="h-2.5 w-2.5" />
                                {new Date(task.dueDate).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                })}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          </div>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}
