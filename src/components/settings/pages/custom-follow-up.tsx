import { useMemo, useRef, useState } from "react";
import { Clock, Mail, MessageSquare, Pencil, X } from "lucide-react";
import { toast } from "sonner";

import { SettingsSection } from "@/components/settings/settings-section";
import { SettingsSaveBar } from "@/components/settings/save-bar";
import { Button } from "@/components/ui/button";
import { Panel, PanelCard } from "@/components/ui/panel";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Strategy = "chill" | "moderate" | "aggressive";
type Channel = "text" | "email";
type Variant = "withCarInfo" | "withoutCarInfo";

type TextMsg = { body: string; sendAt: string };
type EmailMsg = { subject: string; body: string; sendAt: string };

type DayMessages = {
  text: { withCarInfo: TextMsg; withoutCarInfo: TextMsg };
  email: { withCarInfo: EmailMsg; withoutCarInfo: EmailMsg };
};

type StrategyConfig = {
  days: number[];
  messages: Record<number, DayMessages>;
};

const DAYS = [0, 1, 2, 3, 5, 7] as const;
const SEND_TIMES = ["8:30 AM", "12:30 PM", "6:00 PM"];

const TOKENS = [
  "{dealerName}",
  "{leadInformationMessage}",
  "{carInformationMessage}",
  "{AIName}",
  "{link}",
];

const SAMPLES: { name: string; description: string; body: string }[] = [
  {
    name: "Patient check-in",
    description: "Relaxed, no urgency",
    body: "Hi {leadInformationMessage}, {AIName} from {dealerName} here. Just a friendly check-in on the {carInformationMessage} — no rush, I'm here whenever you'd like to chat.",
  },
  {
    name: "Warm follow-up",
    description: "Friendly with a soft CTA",
    body: "Hey {leadInformationMessage}! Wanted to circle back on the {carInformationMessage}. If you'd like more details or photos, just say the word: {link}. — {AIName}, {dealerName}",
  },
  {
    name: "Direct nudge",
    description: "Single-sentence, time-sensitive",
    body: "{leadInformationMessage}, the {carInformationMessage} is still available — want me to hold it for you today? — {AIName}",
  },
  {
    name: "Urgent close",
    description: "Short, with explicit next step",
    body: "{leadInformationMessage}, last note from me on the {carInformationMessage}. Reply YES and I'll lock in a time today: {link}. — {AIName}, {dealerName}",
  },
];

// ---------- Seed data ----------

function buildStrategy(strategy: Strategy): StrategyConfig {
  const messages: Record<number, DayMessages> = {} as Record<number, DayMessages>;

  const textVariants = (day: number) => {
    if (strategy === "chill") {
      return {
        withCarInfo: {
          body: `Hey {leadInformationMessage}! {AIName} here from {dealerName} — just wanted to reach out about the {carInformationMessage} you were looking at. Happy to answer any questions when you're ready!`,
          sendAt: "8:30 AM",
        },
        withoutCarInfo: {
          body: `Hey {leadInformationMessage}! {AIName} here from {dealerName} — just wanted to say hi and let you know I'm here whenever you're ready to chat about your next vehicle!`,
          sendAt: "8:30 AM",
        },
      };
    }
    if (strategy === "moderate") {
      return {
        withCarInfo: {
          body: `Hi {leadInformationMessage}, it's {AIName} from {dealerName}. Following up on the {carInformationMessage} — want me to send over a few more photos or set up a quick test drive?`,
          sendAt: "12:30 PM",
        },
        withoutCarInfo: {
          body: `Hi {leadInformationMessage}, it's {AIName} from {dealerName}. Any vehicles caught your eye? Happy to send a few personalized picks your way.`,
          sendAt: "12:30 PM",
        },
      };
    }
    return {
      withCarInfo: {
        body: `{leadInformationMessage}, the {carInformationMessage} is moving fast. Want me to hold it for you today? — {AIName}, {dealerName}`,
        sendAt: "6:00 PM",
      },
      withoutCarInfo: {
        body: `{leadInformationMessage}, ready to lock in a time this week? I can have options pulled for you in minutes. — {AIName}`,
        sendAt: "6:00 PM",
      },
    };
  };

  const emailVariants = (day: number) => {
    if (strategy === "chill") {
      return {
        withCarInfo: {
          subject: "Here Whenever You're Ready",
          body: `Hi {leadInformationMessage},\n\nI wanted to follow up on the {carInformationMessage} you showed interest in. No rush at all — I'm here whenever you're ready. You can view full details here: {link}\n\nBest regards,\n{AIName}\n{dealerName}`,
          sendAt: "12:30 PM",
        },
        withoutCarInfo: {
          subject: "Still here whenever you're ready",
          body: `Hi {leadInformationMessage},\n\nJust checking in from {dealerName}. Whenever you're ready to look at options, I'm here.\n\nBest regards,\n{AIName}`,
          sendAt: "12:30 PM",
        },
      };
    }
    if (strategy === "moderate") {
      return {
        withCarInfo: {
          subject: "A few more details on your vehicle",
          body: `Hi {leadInformationMessage},\n\nFollowing up on the {carInformationMessage}. I put together full specs, photos, and pricing for you here: {link}\n\nLet me know if you'd like to schedule a test drive — I can usually get something set up same-day.\n\nBest,\n{AIName}\n{dealerName}`,
          sendAt: "8:30 AM",
        },
        withoutCarInfo: {
          subject: "Picked a few options for you",
          body: `Hi {leadInformationMessage},\n\nWanted to share a handful of vehicles from {dealerName} that might be a fit. Browse here: {link}\n\nHappy to refine based on what you like.\n\nBest,\n{AIName}`,
          sendAt: "8:30 AM",
        },
      };
    }
    return {
      withCarInfo: {
        subject: "Last note on the vehicle you viewed",
        body: `Hi {leadInformationMessage},\n\nThe {carInformationMessage} is still available but moving fast. Reply YES and I'll lock it in for you today: {link}\n\n{AIName}\n{dealerName}`,
        sendAt: "6:00 PM",
      },
      withoutCarInfo: {
        subject: "Ready to make a move?",
        body: `Hi {leadInformationMessage},\n\nLet's get you behind the wheel this week. Pick a time and I'll have options ready: {link}\n\n{AIName}`,
        sendAt: "6:00 PM",
      },
    };
  };

  for (const d of DAYS) {
    messages[d] = {
      text: textVariants(d),
      email: emailVariants(d),
    };
  }

  return { days: [...DAYS], messages };
}

const INITIAL_CONFIG = {
  strategy: "moderate" as Strategy,
  cadences: {
    chill: buildStrategy("chill"),
    moderate: buildStrategy("moderate"),
    aggressive: buildStrategy("aggressive"),
  },
};

// ---------- Renderers ----------

function renderTokenizedBody(body: string) {
  const parts = body.split(/(\{[^}]+\})/g).filter(Boolean);
  return parts.map((part, i) => {
    if (/^\{[^}]+\}$/.test(part)) {
      return (
        <span key={i} className="rounded bg-ai-soft px-1.5 py-0.5 text-[12px] font-medium text-ai">
          {part}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

// ---------- Page ----------

export function CustomFollowUpPage() {
  const [config, setConfig] = useState(INITIAL_CONFIG);
  const [activeTab, setActiveTab] = useState<Strategy>("moderate");
  const [activeDay, setActiveDay] = useState<Record<Strategy, number>>({
    chill: 0,
    moderate: 0,
    aggressive: 0,
  });

  const [editor, setEditor] = useState<{
    open: boolean;
    strategy: Strategy;
    day: number;
    channel: Channel;
    variant: Variant;
  } | null>(null);

  const openEditor = (strategy: Strategy, day: number, channel: Channel, variant: Variant) => {
    setEditor({ open: true, strategy, day, channel, variant });
  };

  const setStrategy = (s: Strategy) => {
    setConfig((c) => ({ ...c, strategy: s }));
    setActiveTab(s);
  };

  return (
    <>
      <SettingsSection
        title="AI Follow Up"
        description="Customize automated follow-up messages Sofia sends to leads who haven't engaged."
      >
        <div className="space-y-6">
          {/* SECTION 1 — Default Strategy */}
          <Panel title="Default Strategy">
            <p className="px-1 text-[12.5px] text-muted-foreground">
              Choose your preferred follow-up approach.
            </p>

            <RadioGroup
              value={config.strategy}
              onValueChange={(v) => setStrategy(v as Strategy)}
              className="grid grid-cols-1 gap-3 md:grid-cols-3"
            >
              {(["chill", "moderate", "aggressive"] as Strategy[]).map((key) => {
                const selected = config.strategy === key;
                return (
                  <Label
                    key={key}
                    htmlFor={`strategy-${key}`}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-card px-4 py-3 transition-colors hover:bg-muted/40",
                      selected && "border-ai bg-ai-soft/40 ring-1 ring-ai/20",
                    )}
                  >
                    <RadioGroupItem
                      id={`strategy-${key}`}
                      value={key}
                      className="h-4 w-4 data-[state=checked]:border-ai data-[state=checked]:bg-ai data-[state=checked]:text-ai-foreground"
                    />
                    <span className="text-[14px] font-medium capitalize text-foreground">
                      {key}
                    </span>
                  </Label>
                );
              })}
            </RadioGroup>
          </Panel>

          {/* SECTION 2 — Customize Follow-up Messages */}
          <Panel title="Customize Follow-up Messages">
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as Strategy)}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="chill">Chill</TabsTrigger>
                <TabsTrigger value="moderate">Moderate</TabsTrigger>
                <TabsTrigger value="aggressive">Aggressive</TabsTrigger>
              </TabsList>

              {(["chill", "moderate", "aggressive"] as Strategy[]).map((strategy) => {
                const day = activeDay[strategy];
                const dayMsgs = config.cadences[strategy].messages[day];
                return (
                  <TabsContent key={strategy} value={strategy}>
                    <div className="mt-4 grid grid-cols-[120px_1fr] gap-5">
                      {/* Day selector */}
                      <div className="flex flex-col gap-1">
                        {config.cadences[strategy].days.map((d) => {
                          const active = d === day;
                          return (
                            <button
                              key={d}
                              type="button"
                              onClick={() =>
                                setActiveDay((prev) => ({
                                  ...prev,
                                  [strategy]: d,
                                }))
                              }
                              className={cn(
                                "h-9 w-full rounded-lg px-3 text-left text-[13px] font-medium transition-colors",
                                active
                                  ? "bg-ai text-ai-foreground"
                                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
                              )}
                            >
                              Day {d}
                            </button>
                          );
                        })}
                      </div>

                      {/* Message preview */}
                      <PanelCard className="min-w-0 p-5">
                        {/* Text Messages */}
                        <ChannelBlock
                          channel="text"
                          strategy={strategy}
                          day={day}
                          dayMsgs={dayMsgs}
                          onEdit={openEditor}
                        />

                        <div className="my-5 h-px bg-border" />

                        {/* Email Messages */}
                        <ChannelBlock
                          channel="email"
                          strategy={strategy}
                          day={day}
                          dayMsgs={dayMsgs}
                          onEdit={openEditor}
                        />
                      </PanelCard>
                    </div>
                  </TabsContent>
                );
              })}
            </Tabs>
          </Panel>

          <SettingsSaveBar onSave={() => toast.success("Follow-up settings saved")} />
        </div>
      </SettingsSection>

      {editor && (
        <EditFollowUpDialog
          state={editor}
          config={config}
          onClose={() => setEditor(null)}
          onSubmit={(updates) => {
            setConfig((c) => {
              const next = structuredClone(c);
              const slot =
                next.cadences[editor.strategy].messages[editor.day][editor.channel][editor.variant];
              (slot as TextMsg).body = updates.body;
              (slot as TextMsg).sendAt = updates.sendAt || (slot as TextMsg).sendAt;
              return next;
            });
            setEditor(null);
            toast.success("Follow-up updated");
          }}
        />
      )}
    </>
  );
}

// ---------- Channel block ----------

function ChannelBlock({
  channel,
  strategy,
  day,
  dayMsgs,
  onEdit,
}: {
  channel: Channel;
  strategy: Strategy;
  day: number;
  dayMsgs: DayMessages;
  onEdit: (strategy: Strategy, day: number, channel: Channel, variant: Variant) => void;
}) {
  const isText = channel === "text";
  const Icon = isText ? MessageSquare : Mail;
  const iconColor = isText ? "text-success" : "text-ai";
  const label = isText ? "Text Messages" : "Email Messages";
  const pillWord = isText ? "Text" : "Email";

  const variants: { key: Variant; label: string }[] = [
    { key: "withCarInfo", label: "With car info" },
    { key: "withoutCarInfo", label: "Without car info" },
  ];

  return (
    <div>
      <div className="flex items-center gap-2">
        <Icon className={cn("h-4 w-4", iconColor)} />
        <span className="text-[13px] font-semibold text-foreground">{label}</span>
      </div>
      <span className="mt-1.5 inline-flex h-5 items-center gap-1 rounded-md bg-ai-soft px-1.5 text-[11px] font-medium text-ai">
        1 {pillWord}
      </span>

      {variants.map((v) => {
        const msg = dayMsgs[channel][v.key];
        const isEmail = channel === "email";
        return (
          <div key={v.key}>
            <div className="mb-1.5 mt-3 text-[11.5px] font-medium text-foreground/70">
              {v.label}
            </div>
            <div className="relative rounded-xl border border-border bg-muted/30 p-3.5">
              <button
                type="button"
                onClick={() => onEdit(strategy, day, channel, v.key)}
                className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card hover:bg-muted"
                aria-label="Edit message"
              >
                <Pencil className="h-3 w-3 text-muted-foreground" />
              </button>

              {isEmail && (
                <>
                  <div className="pr-9 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    Subject:{" "}
                    <span className="ml-1 normal-case tracking-normal text-foreground/85">
                      {(msg as EmailMsg).subject}
                    </span>
                  </div>
                  <div className="my-2 h-px bg-border" />
                </>
              )}

              <div className="flex flex-wrap items-center gap-x-1 gap-y-1 pr-9 text-[13px] leading-relaxed text-foreground/85">
                {msg.body.split("\n").map((line, i) => (
                  <div key={i} className="w-full">
                    {renderTokenizedBody(line)}
                  </div>
                ))}
              </div>

              <div className="mt-2 flex items-center gap-1">
                <Clock className="h-3 w-3 text-muted-foreground" />
                <span className="text-[11px] text-muted-foreground">{msg.sendAt}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------- Edit Dialog ----------

function EditFollowUpDialog({
  state,
  config,
  onClose,
  onSubmit,
}: {
  state: { strategy: Strategy; day: number; channel: Channel; variant: Variant };
  config: typeof INITIAL_CONFIG;
  onClose: () => void;
  onSubmit: (updates: { body: string; sendAt: string }) => void;
}) {
  const original = useMemo(
    () => config.cadences[state.strategy].messages[state.day][state.channel][state.variant],
    [config, state],
  );

  const [body, setBody] = useState(original.body);
  const [sendAt, setSendAt] = useState(original.sendAt);
  const [sampleOpen, setSampleOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertToken = (token: string) => {
    const el = textareaRef.current;
    if (!el) {
      setBody((b) => b + token);
      return;
    }
    const start = el.selectionStart ?? body.length;
    const end = el.selectionEnd ?? body.length;
    const next = body.slice(0, start) + token + body.slice(end);
    setBody(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + token.length;
      el.setSelectionRange(pos, pos);
    });
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[640px]">
        <DialogTitle className="text-[16px] font-semibold">Edit Follow-Up Text</DialogTitle>
        <Separator />

        <div className="space-y-5">
          {/* Sample picker */}
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 px-3 py-2">
            <span className="text-[12.5px] text-muted-foreground">
              You can choose a sample and customize it
            </span>
            <Popover open={sampleOpen} onOpenChange={setSampleOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm">
                  Choose Sample
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-72 p-1">
                {SAMPLES.map((s) => (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => {
                      setBody(s.body);
                      setSampleOpen(false);
                    }}
                    className="flex w-full flex-col items-start gap-0.5 rounded-md px-2.5 py-2 text-left hover:bg-muted"
                  >
                    <span className="text-[13px] font-medium text-foreground">{s.name}</span>
                    <span className="text-[11.5px] text-muted-foreground">{s.description}</span>
                  </button>
                ))}
              </PopoverContent>
            </Popover>
          </div>

          {/* Edit text */}
          <div>
            <div className="mb-2 text-[13px] font-semibold text-foreground">Edit Text</div>
            <div className="rounded-lg border border-border bg-card p-3 focus-within:border-ai/40 focus-within:ring-1 focus-within:ring-ai/30">
              <Textarea
                ref={textareaRef}
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="resize-none border-0 px-0 shadow-none focus-visible:ring-0"
              />
              <div className="mt-2 flex flex-wrap gap-1.5 border-t border-border pt-2.5">
                {TOKENS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => insertToken(t)}
                    className="rounded-md bg-muted px-2 py-1 text-[12px] font-medium text-foreground/80 transition-colors hover:bg-ai-soft hover:text-ai"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Time to send */}
          <div>
            <div className="mb-2 text-[13px] font-semibold text-foreground">Time to send</div>
            <div className="flex flex-wrap gap-2">
              {SEND_TIMES.map((t) => {
                const active = sendAt === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSendAt(t)}
                    className={cn(
                      "flex h-9 items-center gap-2 rounded-lg border bg-card px-3 text-[12.5px] font-medium transition-colors",
                      active
                        ? "border-ai bg-ai-soft text-ai"
                        : "border-border text-muted-foreground hover:bg-muted",
                    )}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Template */}
          <div className="rounded-xl border border-border bg-muted/30 p-3">
            <div className="mb-1.5 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Template
            </div>
            <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-foreground/80">
              {original.body}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button
            className="bg-ai text-ai-foreground hover:bg-ai/90"
            onClick={() => onSubmit({ body, sendAt })}
          >
            Submit
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
