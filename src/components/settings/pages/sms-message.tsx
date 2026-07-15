import { useRef, useState } from "react";
import { toast } from "sonner";
import { Info, Plus, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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

function renderBody(text: string) {
  const parts = text.split(/(\[[^\]]+\])/g);
  return parts.map((p, i) =>
    /^\[[^\]]+\]$/.test(p) ? <Token key={i}>{p}</Token> : <span key={i}>{p}</span>,
  );
}

const TEMPLATES: { id: string; body: React.ReactNode }[] = [
  {
    id: "t1",
    body: (
      <>
        Hello <Token>[Customer Name]</Token>, this is <Token>[Sofia]</Token> from{" "}
        <Token>[Dealer Name]</Token>. The <Token>[Vehicle]</Token> <Token>[Sentence]</Token> you
        inquired about is available and ready for you to check out. <Token>[Link]</Token> You can
        view full details and photos here. Let me know if you'd like to arrange a visit or test
        drive. Reply STOP to opt out.
      </>
    ),
  },
  {
    id: "t2",
    body: (
      <>
        Hi <Token>[Customer Name]</Token>, it's <Token>[Sofia]</Token> at{" "}
        <Token>[Dealer Name]</Token>. The <Token>[Vehicle]</Token> you asked about is ready and
        waiting for you. <Token>[Link]</Token> Here's the link to check it out. Got time for a chat
        or a test drive today? Reply STOP to opt out.
      </>
    ),
  },
  {
    id: "t3",
    body: (
      <>
        Dear <Token>[Customer Name]</Token>, thank you for your interest in the{" "}
        <Token>[Vehicle]</Token> at <Token>[Dealer Name]</Token>. I'd be happy to answer any
        questions or schedule a viewing at your convenience. <Token>[Link]</Token> You can see more
        details here. Feel free to reply with your availability. Regards, <Token>[Sofia]</Token>{" "}
        <Token>[Dealer Name]</Token>. Reply STOP to opt out.
      </>
    ),
  },
  {
    id: "t4",
    body: (
      <>
        Hey <Token>[Customer Name]</Token>, the <Token>[Vehicle]</Token> <Token>[Sentence]</Token>{" "}
        is still available and waiting for you. <Token>[Link]</Token> You can see more details here.
        I'd love to help you set up a test drive or answer any questions you have. Reply STOP to opt
        out.
      </>
    ),
  },
  {
    id: "t5",
    body: (
      <>
        Hi <Token>[Customer Name]</Token>, it's <Token>[Sofia]</Token> from{" "}
        <Token>[Dealer Name]</Token>. Your inquiry on the <Token>[Vehicle]</Token> is noted.{" "}
        <Token>[Link]</Token> You can find more information here. I can schedule an appointment at a
        time that suits you — let me know what works best. Reply STOP to opt out.
      </>
    ),
  },
  {
    id: "t6",
    body: (
      <>
        Hi <Token>[Customer Name]</Token>, thanks for reaching out to <Token>[Dealer Name]</Token>{" "}
        about the <Token>[Vehicle]</Token>. <Token>[Link]</Token> We've prepared more photos and a
        short walk-around. Reply 1 to book a test drive, 2 to ask a question, or STOP to opt out.
      </>
    ),
  },
];

type CustomSms = { id: string; body: string };

export function SmsMessagePage() {
  const [customSms, setCustomSms] = useState<CustomSms[]>([]);
  const [selected, setSelected] = useState<string>("t2");
  const [secondLang, setSecondLang] = useState(false);
  const [langText, setLangText] = useState("");
  const [dirty, setDirty] = useState(false);

  const [open, setOpen] = useState(false);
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

  const submit = () => {
    const id = `custom_${Date.now()}`;
    setCustomSms((arr) => [...arr, { id, body: body.trim() }]);
    setSelected(id);
    setDirty(true);
    setOpen(false);
    setBody("");
    toast.success("Custom SMS added");
  };

  const canSubmit = body.trim().length > 0;

  return (
    <TooltipProvider>
      <div>
        <header className="mb-6">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              AI SMS Message
            </h2>
            <Tooltip>
              <TooltipTrigger asChild>
                <Info className="h-3.5 w-3.5 cursor-help text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent>Templates Sofia uses for outbound text messages.</TooltipContent>
            </Tooltip>
          </div>
        </header>

        <div className="space-y-6">
          {/* Custom SMS */}
          <Panel
            title="Custom SMS"
            action={
              <Button
                size="sm"
                className="bg-ai text-ai-foreground hover:bg-ai/90"
                onClick={() => setOpen(true)}
              >
                <Plus className="h-4 w-4" />
                Create Custom SMS
              </Button>
            }
          >
            <div className="space-y-3">
              {customSms.length === 0 ? (
                <button
                  type="button"
                  onClick={() => pick("custom-placeholder")}
                  className={`block w-full max-w-[420px] cursor-pointer rounded-lg border bg-card p-4 text-left transition-all ${
                    selected === "custom-placeholder"
                      ? "border-ai bg-ai-soft/40 ring-1 ring-ai/20"
                      : "border-border hover:border-ai/40"
                  }`}
                >
                  <div className="text-[12.5px] leading-relaxed text-foreground/85">
                    Hi <Token>[Customer Name]</Token>, custom SMS for the <Token>[Vehicle]</Token>.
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
                customSms.map((s) => {
                  const active = selected === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => pick(s.id)}
                      className={`block w-full max-w-[420px] cursor-pointer rounded-lg border bg-card p-4 text-left transition-all ${
                        active
                          ? "border-ai bg-ai-soft/40 ring-1 ring-ai/20"
                          : "border-border hover:border-ai/40"
                      }`}
                    >
                      <div className="whitespace-pre-wrap text-[12.5px] leading-relaxed text-foreground/85">
                        {renderBody(s.body)}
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
          <Panel title="SMS Templates">
            <p className="px-1 text-sm text-muted-foreground">
              Pick the template Sofia will use as the default text.
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {TEMPLATES.map((t) => {
                const active = selected === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => pick(t.id)}
                    className={`flex cursor-pointer flex-col gap-3 rounded-lg border bg-card p-4 text-left transition-colors ${
                      active
                        ? "border-ai bg-ai-soft/40 ring-1 ring-ai/20"
                        : "border-border hover:border-ai/40"
                    }`}
                  >
                    <div className="text-[12.5px] leading-relaxed text-foreground/85">{t.body}</div>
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

          {/* Second language */}
          <section>
            <div className="rounded-xl border border-border bg-card p-4 shadow-soft">
              <div className="flex items-start gap-2.5">
                <Checkbox
                  id="second-lang"
                  checked={secondLang}
                  onCheckedChange={(v) => {
                    setSecondLang(!!v);
                    setDirty(true);
                  }}
                />
                <div className="flex-1">
                  <label htmlFor="second-lang" className="text-[13px] font-medium text-foreground">
                    Would you like to send your first message in another language as well as
                    English?
                  </label>
                  <p className="mt-1 text-[12px] text-muted-foreground">
                    You can write a version of your first message in another language. It will be
                    sent below your English message.
                  </p>
                </div>
              </div>
              <Textarea
                className={`mt-3 ${secondLang ? "" : "pointer-events-none opacity-50"}`}
                placeholder="Write your custom non-English message…"
                rows={4}
                value={langText}
                onChange={(e) => {
                  setLangText(e.target.value);
                  setDirty(true);
                }}
                disabled={!secondLang}
              />
            </div>
          </section>
        </div>

        <SettingsSaveBar
          onCancel={() => setDirty(false)}
          onSave={() => {
            toast.success("Changes saved");
            setDirty(false);
          }}
        />
        {!dirty && null}

        <Dialog
          open={open}
          onOpenChange={(o) => {
            setOpen(o);
            if (!o) setBody("");
          }}
        >
          <DialogContent className="sm:max-w-[480px]">
            <DialogHeader className="flex flex-row items-center justify-between space-y-0">
              <DialogTitle>Add Custom SMS</DialogTitle>
              <DialogClose className="flex size-8 items-center justify-center rounded-md hover:bg-muted">
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </DialogClose>
            </DialogHeader>
            <Separator />
            <div className="space-y-4">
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
