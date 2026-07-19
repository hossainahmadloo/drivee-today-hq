import { useMemo, useRef, useState } from "react";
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
  "[Vehicle]",
  "[Link]",
  "[Dealer Name]",
  "[Sofia]",
];

type Template = { id: string; subject: string; body: string };

const TEMPLATES: Template[] = [
  {
    id: "t1",
    subject: "Inquiry on the [Vehicle] at [Dealer Name]",
    body: "Dear [Customer Name], thank you for your inquiry on the [Vehicle]. If you have any specific questions or would like to arrange a test drive, please don't hesitate to let me know. We're happy to assist you at every step.",
  },
  {
    id: "t2",
    subject: "Let's talk about the [Vehicle] you liked",
    body: "Hey [Customer Name], thanks for checking out the [Vehicle] at [Dealer Name]. We've got it ready for you. [Link] If you want to take it for a spin or ask anything about it, just shoot me a message. Looking forward to hearing from you.",
  },
  {
    id: "t3",
    subject: "Availability and finance options for the [Vehicle]",
    body: "Hello [Customer Name], the [Vehicle] you're interested in is currently available. [Link] You can find more details there. We also offer various finance packages that may suit your needs. Please let me know if you would like more details or to arrange a test drive.",
  },
  {
    id: "t4",
    subject: "[Vehicle] — perfect match for you",
    body: "Hi [Customer Name], I'm excited to let you know about the [Vehicle] you inquired about. [Link] Check it out here. Let me know if you'd like more photos or a video walk-around.",
  },
];

// Render text interpolating bracket tokens as <Token> pills.
function renderTokens(text: string) {
  const parts = text.split(/(\[[^\]]+\])/g);
  return parts.map((p, i) =>
    /^\[[^\]]+\]$/.test(p) ? <Token key={i}>{p}</Token> : <span key={i}>{p}</span>,
  );
}

// Replace tokens with sample data for the live preview.
const SAMPLE: Record<string, string> = {
  "[Customer Name]": "John Smith",
  "[Vehicle]": "2024 Honda Civic Sport",
  "[Car Make & Model]": "2024 Honda Civic",
  "[Car Link]": "drivecommand.com/inv/civic-2024",
  "[Link]": "drivecommand.com/inv/civic-2024",
  "[Your Name]": "Sofia",
  "[Sofia]": "Sofia",
  "[Car Sentence]": "a sporty 2024 Honda Civic in Radiant Red",
  "[Dealership Name]": "Drive Command",
  "[Dealer Name]": "Drive Command",
};
function fillSample(text: string) {
  return text.replace(/\[[^\]]+\]/g, (m) => SAMPLE[m] ?? m);
}

type CustomEmail = { id: string; title: string; body: string };

type Signature = {
  id: string;
  name: string;
  website: string;
  phone: string;
  email: string;
  address: string;
};

const INITIAL_SIGS: Signature[] = [
  {
    id: "s1",
    name: "Drive Command",
    website: "drivecommand.com",
    phone: "+1 (757) 276-9538",
    email: "contact@drivecommand.com",
    address: "3031 Tisch Way #110, San Jose, CA 95128",
  },
  {
    id: "s2",
    name: "Sunset Auto Group",
    website: "sunsetauto.com",
    phone: "+1 (415) 555-0188",
    email: "sales@sunsetauto.com",
    address: "200 Market St, San Francisco, CA 94105",
  },
];

const EMPTY_SIG = { name: "", website: "", phone: "", email: "", address: "" };

export function EmailMessagePage() {
  // Templates + custom emails
  const [customEmails, setCustomEmails] = useState<CustomEmail[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>("t1");
  const [dirty, setDirty] = useState(false);

  // Custom email dialog
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Signatures
  const [signatures, setSignatures] = useState<Signature[]>(INITIAL_SIGS);
  const [selectedSig, setSelectedSig] = useState<string>("s1");
  const [adding, setAdding] = useState(false);
  const [sigForm, setSigForm] = useState(EMPTY_SIG);

  const pickTemplate = (id: string) => {
    setSelectedTemplate(id);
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

  const submitCustom = () => {
    const id = `custom_${Date.now()}`;
    setCustomEmails((arr) => [...arr, { id, title: title.trim(), body: body.trim() }]);
    setSelectedTemplate(id);
    setDirty(true);
    setOpen(false);
    resetDialog();
    toast.success("Custom email added");
  };

  const canSubmit = title.trim().length > 0 && body.trim().length > 0;

  const saveSignature = () => {
    if (!sigForm.name) return;
    const id = `s${Date.now()}`;
    setSignatures((s) => [...s, { id, ...sigForm }]);
    setSigForm(EMPTY_SIG);
    setAdding(false);
    setDirty(true);
    toast.success("Signature added");
  };

  // Resolve currently selected message (template or custom) for the preview.
  const currentMessage = useMemo(() => {
    const t = TEMPLATES.find((x) => x.id === selectedTemplate);
    if (t) return { subject: t.subject, body: t.body };
    const c = customEmails.find((x) => x.id === selectedTemplate);
    if (c) return { subject: c.title, body: c.body };
    return { subject: "welcome to [Dealer Name]", body: "Hello, this is a custom email message." };
  }, [selectedTemplate, customEmails]);

  const currentSig = signatures.find((s) => s.id === selectedSig) ?? signatures[0];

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
                  Configure templates, custom messages, and signatures. The preview updates live.
                </TooltipContent>
              </Tooltip>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Tokens in brackets are replaced with real values at send time.
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_400px]">
          {/* Settings column */}
          <div className="min-w-0">
            <Tabs defaultValue="templates" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="templates">Templates</TabsTrigger>
                <TabsTrigger value="custom">Custom</TabsTrigger>
                <TabsTrigger value="signature">Signature</TabsTrigger>
              </TabsList>

              {/* Templates */}
              <TabsContent value="templates" className="mt-4">
                <Panel title="Email Templates">
                  <p className="px-1 text-sm text-muted-foreground">
                    Pick the template Sofia will use as the default.
                  </p>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {TEMPLATES.map((t) => {
                      const active = selectedTemplate === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => pickTemplate(t.id)}
                          className={`flex cursor-pointer flex-col gap-3 rounded-lg border bg-card p-5 text-left transition-colors ${
                            active
                              ? "border-ai bg-ai-soft/40 ring-1 ring-ai/20"
                              : "border-border hover:border-ai/40"
                          }`}
                        >
                          <div className="text-[12.5px] font-semibold text-foreground">
                            Subject: {renderTokens(t.subject)}
                          </div>
                          <div className="text-[12.5px] leading-relaxed text-foreground/85">
                            {renderTokens(t.body)}
                          </div>
                          {active ? (
                            <Button
                              size="sm"
                              className="w-full bg-ai text-ai-foreground hover:bg-ai/90"
                            >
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
              </TabsContent>

              {/* Custom */}
              <TabsContent value="custom" className="mt-4">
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
                      <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                        No custom emails yet. Create one to write your own message.
                      </div>
                    ) : (
                      customEmails.map((e) => {
                        const active = selectedTemplate === e.id;
                        return (
                          <button
                            key={e.id}
                            type="button"
                            onClick={() => pickTemplate(e.id)}
                            className={`block w-full cursor-pointer rounded-lg border bg-card p-4 text-left transition-all ${
                              active
                                ? "border-ai bg-ai-soft/40 ring-1 ring-ai/20"
                                : "border-border hover:border-ai/40"
                            }`}
                          >
                            <div className="text-[12.5px] font-semibold text-foreground">
                              Subject: {renderTokens(e.title)}
                            </div>
                            <div className="mt-1.5 whitespace-pre-wrap text-[12.5px] text-foreground/85">
                              {renderTokens(e.body)}
                            </div>
                            <div className="mt-3 flex justify-end">
                              {active ? (
                                <Button
                                  size="sm"
                                  className="bg-ai text-ai-foreground hover:bg-ai/90"
                                >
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
              </TabsContent>

              {/* Signature */}
              <TabsContent value="signature" className="mt-4">
                <Panel
                  title="Email Signature"
                  action={
                    <Button variant="outline" size="sm" onClick={() => setAdding((v) => !v)}>
                      <Plus className="h-4 w-4" />
                      Add Signature
                    </Button>
                  }
                >
                  <p className="px-1 text-sm text-muted-foreground">
                    Choose which signature Sofia appends to outbound emails.
                  </p>
                  <div className="space-y-3">
                    {adding && (
                      <div className="rounded-lg border border-border bg-card p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <h3 className="text-[14px] font-semibold text-foreground">
                            New signature
                          </h3>
                          <Button variant="ghost" size="icon-sm" onClick={() => setAdding(false)}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          <div className="space-y-1.5">
                            <Label>Business Name</Label>
                            <Input
                              value={sigForm.name}
                              onChange={(e) => setSigForm({ ...sigForm, name: e.target.value })}
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label>Website</Label>
                            <Input
                              value={sigForm.website}
                              onChange={(e) => setSigForm({ ...sigForm, website: e.target.value })}
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label>Phone</Label>
                            <Input
                              value={sigForm.phone}
                              onChange={(e) => setSigForm({ ...sigForm, phone: e.target.value })}
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label>Email</Label>
                            <Input
                              type="email"
                              value={sigForm.email}
                              onChange={(e) => setSigForm({ ...sigForm, email: e.target.value })}
                            />
                          </div>
                          <div className="space-y-1.5 md:col-span-2">
                            <Label>Address</Label>
                            <Input
                              value={sigForm.address}
                              onChange={(e) => setSigForm({ ...sigForm, address: e.target.value })}
                            />
                          </div>
                        </div>
                        <div className="mt-3 flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            onClick={() => {
                              setSigForm(EMPTY_SIG);
                              setAdding(false);
                            }}
                          >
                            Cancel
                          </Button>
                          <Button
                            className="bg-ai text-ai-foreground hover:bg-ai/90"
                            onClick={saveSignature}
                            disabled={!sigForm.name}
                          >
                            Save
                          </Button>
                        </div>
                      </div>
                    )}

                    {signatures.map((s) => {
                      const active = selectedSig === s.id;
                      return (
                        <div
                          key={s.id}
                          className={`flex items-start gap-4 rounded-lg border bg-card p-4 ${
                            active ? "border-ai ring-1 ring-ai/20" : "border-border"
                          }`}
                        >
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border border-border bg-muted">
                            <Building2 className="h-6 w-6 text-muted-foreground" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[14px] font-semibold text-foreground">
                              {s.name}
                            </div>
                            <a
                              className="text-[12.5px] text-ai underline-offset-2 hover:underline"
                              href={`https://${s.website}`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {s.website}
                            </a>
                            <div className="my-2 h-px bg-border" />
                            <div className="space-y-1 text-[12.5px] text-foreground/85">
                              <div className="flex items-center gap-2">
                                <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                                {s.phone}
                              </div>
                              <div className="flex items-center gap-2">
                                <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                                {s.email}
                              </div>
                              <div className="flex items-center gap-2">
                                <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                                {s.address}
                              </div>
                            </div>
                          </div>
                          <div className="self-end">
                            {active ? (
                              <Badge className="bg-ai text-ai-foreground hover:bg-ai">
                                Selected
                              </Badge>
                            ) : (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedSig(s.id);
                                  setDirty(true);
                                }}
                              >
                                Select
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Panel>
              </TabsContent>
            </Tabs>
          </div>

          {/* Live Preview column */}
          <aside className="xl:sticky xl:top-[4.5rem] xl:self-start">
            <Panel title="Live Preview">
              <div className="overflow-hidden rounded-lg border border-border bg-card">
                {/* Mock email client header */}
                <div className="border-b border-border bg-muted/40 px-4 py-2.5 text-[11px] uppercase tracking-wider text-muted-foreground">
                  Preview
                </div>
                <div className="space-y-3 border-b border-border px-4 py-3 text-[12.5px]">
                  <div className="flex gap-2">
                    <span className="w-14 shrink-0 text-muted-foreground">From</span>
                    <span className="text-foreground">
                      {currentSig?.name ?? "Drive Command"} &lt;{currentSig?.email ?? ""}&gt;
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <span className="w-14 shrink-0 text-muted-foreground">To</span>
                    <span className="text-foreground">John Smith &lt;john@example.com&gt;</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="w-14 shrink-0 text-muted-foreground">Subject</span>
                    <span className="font-medium text-foreground">
                      {fillSample(currentMessage.subject)}
                    </span>
                  </div>
                </div>
                <div className="space-y-4 px-4 py-4 text-[13px] leading-relaxed text-foreground/90">
                  <p className="whitespace-pre-wrap">{fillSample(currentMessage.body)}</p>
                  <div>
                    <p>Best regards,</p>
                    <p>Sofia</p>
                  </div>
                  {currentSig && (
                    <div className="mt-4 flex items-start gap-3 border-t border-border pt-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border bg-muted">
                        <Building2 className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="min-w-0 text-[12px] leading-relaxed">
                        <div className="text-[13px] font-semibold text-foreground">
                          {currentSig.name}
                        </div>
                        <div className="text-ai">{currentSig.website}</div>
                        <div className="mt-1 space-y-0.5 text-foreground/80">
                          <div className="flex items-center gap-1.5">
                            <Phone className="h-3 w-3 text-muted-foreground" />
                            {currentSig.phone}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Mail className="h-3 w-3 text-muted-foreground" />
                            {currentSig.email}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <MapPin className="h-3 w-3 text-muted-foreground" />
                            {currentSig.address}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Panel>
          </aside>
        </div>

        <SettingsSaveBar
          onCancel={() => setDirty(false)}
          onSave={() => {
            toast.success("Changes saved");
            setDirty(false);
          }}
        />
        {!dirty && null}
        <Separator className="hidden" />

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
                onClick={submitCustom}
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