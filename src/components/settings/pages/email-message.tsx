import { useRef, useState } from "react";
import { toast } from "sonner";
import { Info, Plus, Check, X, Building2, Phone, Mail, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Panel } from "@/components/ui/panel";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { SettingsSaveBar } from "../save-bar";

function Token({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded bg-ai-soft px-1.5 py-0.5 text-[11.5px] font-medium text-ai">
      {children}
    </span>
  );
}

const TOKEN_PILLS = [
  "[Customer Name]",
  "[Car Make & Model]",
  "[Car Link]",
  "[Your Name]",
  "[Car Sentence]",
  "[Dealership Name]",
];

type Template = { id: string; subject: React.ReactNode; body: React.ReactNode };

const TEMPLATES: Template[] = [
  {
    id: "t1",
    subject: (
      <>
        Inquiry on the <Token>[Vehicle]</Token> at <Token>[Dealer Name]</Token>
      </>
    ),
    body: (
      <>
        Dear <Token>[Customer Name]</Token>, thank you for your inquiry on the{" "}
        <Token>[Vehicle]</Token>. If you have any specific questions or would like to arrange a test
        drive, please don't hesitate to let me know. We're happy to assist you at every step.
      </>
    ),
  },
  {
    id: "t2",
    subject: (
      <>
        Let's talk about the <Token>[Vehicle]</Token> you liked
      </>
    ),
    body: (
      <>
        Hey <Token>[Customer Name]</Token>, thanks for checking out the <Token>[Vehicle]</Token> at{" "}
        <Token>[Dealer Name]</Token>. We've got it ready for you. <Token>[Link]</Token> If you want
        to take it for a spin or ask anything about it, just shoot me a message. Looking forward to
        hearing from you.
      </>
    ),
  },
  {
    id: "t3",
    subject: (
      <>
        Availability and finance options for the <Token>[Vehicle]</Token>
      </>
    ),
    body: (
      <>
        Hello <Token>[Customer Name]</Token>, the <Token>[Vehicle]</Token> you're interested in is
        currently available. <Token>[Link]</Token> You can find more details there. We also offer
        various finance packages that may suit your needs. Please let me know if you would like more
        details or to arrange a test drive.
      </>
    ),
  },
  {
    id: "t4",
    subject: (
      <>
        <Token>[Vehicle]</Token> — perfect match for you
      </>
    ),
    body: (
      <>
        Hi <Token>[Customer Name]</Token>, I'm excited to let you know about the{" "}
        <Token>[Vehicle]</Token> you inquired about. <Token>[Link]</Token> Check it out here. Let me
        know if you'd like more photos or a video walk-around.
      </>
    ),
  },
];

// Render plain text body interpolating bracket tokens as <Token> pills.
function renderBody(text: string) {
  const parts = text.split(/(\[[^\]]+\])/g);
  return parts.map((p, i) =>
    /^\[[^\]]+\]$/.test(p) ? <Token key={i}>{p}</Token> : <span key={i}>{p}</span>,
  );
}

type CustomEmail = { id: string; title: string; body: string };

export function EmailMessagePage() {
  const [customEmails, setCustomEmails] = useState<CustomEmail[]>([]);
  const [selected, setSelected] = useState<string>("t1");
  const [dirty, setDirty] = useState(false);

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const pick = (id: string) => {
    setSelected(id);
    setDirty(true);
  };

  const insertToken = (token: string) => {
    const el = textareaRef.current;
    if (!el) {
      setBody((b) => `${b} ${token} `.replace(/^ /, ""));
      return;
    }
    el.focus();
    const start = el.selectionStart ?? body.length;
    const end = el.selectionEnd ?? body.length;
    el.setRangeText(` ${token} `, start, end, "end");
    setBody(el.value);
  };

  const resetDialog = () => {
    setTitle("");
    setBody("");
  };

  const submit = () => {
    const id = `custom_${Date.now()}`;
    setCustomEmails((arr) => [...arr, { id, title: title.trim(), body: body.trim() }]);
    setSelected(id);
    setDirty(true);
    setOpen(false);
    resetDialog();
    toast.success("Custom email added");
  };

  const canSubmit = title.trim().length > 0 && body.trim().length > 0;

  return (
    <TooltipProvider>
      <div>
        <header className="mb-6 flex items-start gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                AI Email Message
              </h2>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="h-3.5 w-3.5 cursor-help text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                  Sofia uses these templates as a starting point for outreach. Tokens in brackets
                  are replaced at send time.
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
        </header>

        <div className="space-y-6">
          {/* Custom Email */}
          <Panel
            title="Custom Email"
            action={
              <Button
                size="sm"
                className="bg-ai text-ai-foreground hover:bg-ai/90"
                onClick={() => setOpen(true)}
              >
                <Plus className="h-4 w-4" />
                Create Custom Email
              </Button>
            }
          >
            <div className="space-y-3">
              {customEmails.length === 0 ? (
                <button
                  type="button"
                  onClick={() => pick("custom-placeholder")}
                  className={`block w-full max-w-[440px] cursor-pointer rounded-lg border bg-card p-4 text-left transition-all ${
                    selected === "custom-placeholder"
                      ? "border-ai bg-ai-soft/40 ring-1 ring-ai/20"
                      : "border-border hover:border-ai/40"
                  }`}
                >
                  <div className="text-[12.5px] font-semibold text-foreground">
                    Subject: welcome to <Token>[Dealer Name]</Token>
                  </div>
                  <div className="mt-1.5 text-[12.5px] text-foreground/85">
                    Hello, this is a custom email message.
                  </div>
                  <div className="mt-3 flex justify-end">
                    {selected === "custom-placeholder" ? (
                      <Button size="sm" className="bg-ai text-ai-foreground hover:bg-ai/90">
                        <Check className="h-3.5 w-3.5" />
                        Selected
                      </Button>
                    ) : (
                      <Button variant="outline" size="sm">
                        Select
                      </Button>
                    )}
                  </div>
                </button>
              ) : (
                customEmails.map((e) => {
                  const active = selected === e.id;
                  return (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => pick(e.id)}
                      className={`block w-full max-w-[440px] cursor-pointer rounded-lg border bg-card p-4 text-left transition-all ${
                        active
                          ? "border-ai bg-ai-soft/40 ring-1 ring-ai/20"
                          : "border-border hover:border-ai/40"
                      }`}
                    >
                      <div className="text-[12.5px] font-semibold text-foreground">
                        Subject: {e.title}
                      </div>
                      <div className="mt-1.5 whitespace-pre-wrap text-[12.5px] text-foreground/85">
                        {renderBody(e.body)}
                      </div>
                      <div className="mt-3 flex justify-end">
                        {active ? (
                          <Button size="sm" className="bg-ai text-ai-foreground hover:bg-ai/90">
                            <Check className="h-3.5 w-3.5" />
                            Selected
                          </Button>
                        ) : (
                          <Button variant="outline" size="sm">
                            Select
                          </Button>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </Panel>

          {/* Templates */}
          <Panel title="Email Templates">
            <p className="px-1 text-sm text-muted-foreground">
              Pick the template Sofia will use as the default.
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {TEMPLATES.map((t) => {
                const active = selected === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => pick(t.id)}
                    className={`flex cursor-pointer flex-col gap-3 rounded-lg border bg-card p-5 text-left transition-colors ${
                      active
                        ? "border-ai bg-ai-soft/40 ring-1 ring-ai/20"
                        : "border-border hover:border-ai/40"
                    }`}
                  >
                    <div className="text-[12.5px] font-semibold text-foreground">
                      Subject: {t.subject}
                    </div>
                    <div className="text-[12.5px] leading-relaxed text-foreground/85">{t.body}</div>
                    <div className="text-[12.5px] leading-relaxed text-foreground/85">
                      Best regards,
                      <br />
                      <Token>[Sofia]</Token>
                      <br />
                      <Token>[Dealer Name]</Token>
                    </div>
                    {active ? (
                      <Button size="sm" className="w-full bg-ai text-ai-foreground hover:bg-ai/90">
                        <Check className="h-3.5 w-3.5" />
                        Selected
                      </Button>
                    ) : (
                      <Button variant="outline" size="sm" className="w-full">
                        <Check className="h-3.5 w-3.5" />
                        Select
                      </Button>
                    )}
                  </button>
                );
              })}
            </div>
          </Panel>
        </div>

        <SettingsSaveBar
          onCancel={() => setDirty(false)}
          onSave={() => {
            toast.success("Changes saved");
            setDirty(false);
          }}
        />
        {!dirty && null}

        {/* Add Custom Email dialog */}
        <Dialog
          open={open}
          onOpenChange={(o) => {
            setOpen(o);
            if (!o) resetDialog();
          }}
        >
          <DialogContent className="sm:max-w-[520px]">
            <DialogHeader className="flex flex-row items-center justify-between space-y-0">
              <DialogTitle>Add Custom Email</DialogTitle>
              <DialogClose className="flex size-8 items-center justify-center rounded-md hover:bg-muted">
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </DialogClose>
            </DialogHeader>
            <Separator />
            <div className="space-y-4">
              <div>
                <Label htmlFor="custom-email-title" className="sr-only">
                  Email title
                </Label>
                <Input
                  id="custom-email-title"
                  placeholder="Enter email title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="rounded-lg border border-border bg-card focus-within:border-ai/40 focus-within:ring-1 focus-within:ring-ai/30">
                <Textarea
                  ref={textareaRef}
                  rows={5}
                  placeholder="Write a message …"
                  className="resize-none border-0 shadow-none focus-visible:ring-0"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                />
                <div className="h-px bg-border" />
                <div className="flex flex-wrap gap-1.5 p-2">
                  {TOKEN_PILLS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => insertToken(p)}
                      className="rounded-md bg-muted px-2 py-1 text-[11.5px] font-medium text-foreground/80 transition-colors hover:bg-ai-soft hover:text-ai"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter className="gap-2 sm:justify-end">
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                className="bg-ai text-ai-foreground hover:bg-ai/90"
                disabled={!canSubmit}
                onClick={submit}
              >
                Submit
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}
