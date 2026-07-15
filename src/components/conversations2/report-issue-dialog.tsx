import { useEffect, useState } from "react";
import { AlertTriangle, Bug, Camera, X } from "lucide-react";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Category = "bug" | "ai-reply" | "data" | "ui" | "other";
type Severity = "low" | "medium" | "high";

const CATEGORIES: { value: Category; label: string }[] = [
  { value: "bug", label: "Bug" },
  { value: "ai-reply", label: "Wrong AI reply" },
  { value: "data", label: "Data looks off" },
  { value: "ui", label: "UI glitch" },
  { value: "other", label: "Other" },
];

const SEVERITIES: { value: Severity; label: string; tone: string }[] = [
  { value: "low", label: "Low", tone: "text-muted-foreground" },
  { value: "medium", label: "Medium", tone: "text-warning" },
  { value: "high", label: "High", tone: "text-destructive" },
];

export interface ReportContext {
  leadId: string;
  leadName?: string;
  reporter: { name: string; email: string; role: string };
}

export function ReportIssueDialog({
  open,
  onOpenChange,
  context,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  context: ReportContext;
}) {
  const [category, setCategory] = useState<Category>("bug");
  const [severity, setSeverity] = useState<Severity>("medium");
  const [description, setDescription] = useState("");
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [route, setRoute] = useState("");
  const [ua, setUa] = useState("");
  const [viewport, setViewport] = useState("");

  useEffect(() => {
    if (!open) return;
    if (typeof window !== "undefined") {
      setRoute(window.location.pathname);
      setUa(window.navigator.userAgent);
      setViewport(`${window.innerWidth}×${window.innerHeight}`);
    }
  }, [open]);

  const reset = () => {
    setCategory("bug");
    setSeverity("medium");
    setDescription("");
    setScreenshot(null);
  };

  const onFile = (file: File | null) => {
    if (!file) return setScreenshot(null);
    const reader = new FileReader();
    reader.onload = () => setScreenshot(typeof reader.result === "string" ? reader.result : null);
    reader.readAsDataURL(file);
  };

  const canSubmit = description.trim().length >= 10;

  const submit = () => {
    if (!canSubmit) {
      toast.error("Please add at least 10 characters describing the issue.");
      return;
    }
    const payload = {
      category,
      severity,
      description: description.trim(),
      reporter: context.reporter,
      lead: { id: context.leadId, name: context.leadName },
      route,
      viewport,
      userAgent: ua,
      timestamp: new Date().toISOString(),
      screenshotAttached: Boolean(screenshot),
    };
    // eslint-disable-next-line no-console
    console.log("[Report Issue]", payload, { screenshot });
    toast.success("Report sent to the dev team");
    reset();
    onOpenChange(false);
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(v: boolean) => {
        if (!v) reset();
        onOpenChange(v);
      }}
    >
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b border-border px-5 py-4">
          <SheetTitle className="flex items-center gap-2 text-base">
            <Bug className="h-4 w-4 text-destructive" /> Report an issue
          </SheetTitle>
          <SheetDescription className="text-xs">
            Send this screen's context to the dev team. We auto-attach the info below.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {/* Context block */}
          <div className="rounded-lg border border-border bg-muted/40 p-3 text-[11px]">
            <p className="mb-1.5 flex items-center gap-1 font-semibold uppercase tracking-wider text-muted-foreground">
              <AlertTriangle className="h-3 w-3" /> Auto-attached context
            </p>
            <dl className="grid grid-cols-[88px_1fr] gap-x-2 gap-y-1 text-muted-foreground">
              <dt>Reporter</dt>
              <dd className="text-foreground">
                {context.reporter.name} · {context.reporter.role} · {context.reporter.email}
              </dd>
              <dt>Lead</dt>
              <dd className="text-foreground">
                {context.leadName ?? "—"}{" "}
                <span className="text-muted-foreground">#{context.leadId}</span>
              </dd>
              <dt>Route</dt>
              <dd className="truncate text-foreground">{route || "—"}</dd>
              <dt>Viewport</dt>
              <dd className="text-foreground">{viewport || "—"}</dd>
              <dt>User agent</dt>
              <dd className="line-clamp-2 break-all text-foreground">{ua || "—"}</dd>
            </dl>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Category</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c.value} value={c.value} className="text-xs">
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Severity</Label>
              <Select value={severity} onValueChange={(v) => setSeverity(v as Severity)}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEVERITIES.map((s) => (
                    <SelectItem key={s.value} value={s.value} className="text-xs">
                      <span className={s.tone}>{s.label}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">
              What happened? <span className="text-muted-foreground">(min 10 chars)</span>
            </Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue, what you expected, and steps to reproduce."
              rows={5}
              className="resize-none text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">
              Screenshot <span className="text-muted-foreground">(optional)</span>
            </Label>
            {screenshot ? (
              <div className="relative w-fit">
                <img
                  src={screenshot}
                  alt="Attached"
                  className="max-h-28 rounded-md border border-border"
                />
                <button
                  type="button"
                  onClick={() => setScreenshot(null)}
                  className="absolute -right-2 -top-2 rounded-full bg-card p-0.5 text-muted-foreground shadow ring-1 ring-border hover:text-destructive"
                  aria-label="Remove screenshot"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <label className="flex w-fit cursor-pointer items-center gap-1.5 rounded-md border border-dashed border-border px-2.5 py-1.5 text-[11px] text-muted-foreground hover:bg-muted">
                <Camera className="h-3.5 w-3.5" /> Attach screenshot
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => onFile(e.target.files?.[0] ?? null)}
                />
              </label>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border bg-card px-5 py-3">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="sm" onClick={submit} disabled={!canSubmit}>
            Send report
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
