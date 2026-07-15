import { useEffect, useMemo, useState } from "react";
import {
  Car as CarIcon,
  Check,
  HelpCircle,
  Lock,
  Pencil,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { PanelCard } from "@/components/ui/panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";

// ---------------- Types ----------------

export interface Car {
  id: string;
  year: number;
  make: string;
  model: string;
  mileage: number;
  price: number;
  photoUrl?: string;
}

export interface QuestionPrompt {
  id: string;
  question: string;
  hint?: string;
}

export interface Note {
  id: string;
  text: string;
  createdAt: string;
}

export interface Questionnaire {
  overallCondition?: "new" | "excellent" | "good" | "fair" | "poor" | "refer";
  prevOwners?: "1" | "2" | "3" | "4" | "5+" | "refer";
  titleStatus?: "clean" | "salvage" | "rebuilt" | "refer";
  accident?: "yes" | "no" | "refer";
  tireCondition?: "poor" | "fair" | "good" | "new" | "refer";
  serviceHistory?: "full" | "partial" | "none" | "refer";
  odors?: "none" | "light" | "strong" | "refer";
  openRecalls?: "none" | "1" | "2+" | "unknown" | "refer";
}

export interface PerCarGuidance {
  carNotes: Note[];
  questionnaire: Questionnaire;
}

export interface GuidanceState {
  carAnswers: Record<string, Record<string, string>>;
  generalAnswers: Record<string, string>;
  perCar: Record<string, PerCarGuidance>;
}

export const EMPTY_GUIDANCE: GuidanceState = {
  carAnswers: {},
  generalAnswers: {},
  perCar: {},
};

const EMPTY_PER_CAR: PerCarGuidance = { carNotes: [], questionnaire: {} };

type TabKey = "car-q" | "general-q" | "questionnaire" | "car-notes";

const uid = (p: string) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

const nowLabel = () => {
  const d = new Date();
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const date = d.toLocaleDateString([], { month: "short", day: "numeric" });
  return `${time} · ${date}`;
};

// ---------------- Component ----------------

export function GuideAiSheet({
  open,
  onOpenChange,
  leadId,
  leadName,
  conversationCars,
  guidance,
  onChange,
  questionPrompts,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  leadId: string;
  leadName?: string;
  conversationCars: Car[];
  guidance: GuidanceState;
  onChange: (next: GuidanceState) => void;
  questionPrompts: {
    car: QuestionPrompt[];
    general: QuestionPrompt[];
  };
}) {
  const [draft, setDraft] = useState<GuidanceState>(guidance);
  const [selectedCarId, setSelectedCarId] = useState<string | null>(
    conversationCars[0]?.id ?? null,
  );
  const [tab, setTab] = useState<TabKey>(conversationCars[0]?.id ? "car-q" : "general-q");

  useEffect(() => {
    if (open) {
      setDraft(guidance);
      const first = conversationCars[0]?.id ?? null;
      setSelectedCarId(first);
      setTab(first ? "car-q" : "general-q");
    }
  }, [open, guidance, conversationCars]);

  const selectedCar = useMemo(
    () => conversationCars.find((c) => c.id === selectedCarId) ?? null,
    [conversationCars, selectedCarId],
  );

  const perCar: PerCarGuidance = useMemo(() => {
    if (!selectedCarId) return EMPTY_PER_CAR;
    return draft.perCar[selectedCarId] ?? EMPTY_PER_CAR;
  }, [draft, selectedCarId]);

  const updatePerCar = (patch: Partial<PerCarGuidance>) => {
    if (!selectedCarId) return;
    setDraft((d) => ({
      ...d,
      perCar: {
        ...d.perCar,
        [selectedCarId]: { ...(d.perCar[selectedCarId] ?? EMPTY_PER_CAR), ...patch },
      },
    }));
  };

  const carAnswersForSelected = useMemo(
    () => (selectedCarId ? (draft.carAnswers[selectedCarId] ?? {}) : {}),
    [draft.carAnswers, selectedCarId],
  );

  const setCarAnswer = (questionId: string, value: string) => {
    if (!selectedCarId) return;
    setDraft((d) => ({
      ...d,
      carAnswers: {
        ...d.carAnswers,
        [selectedCarId]: { ...(d.carAnswers[selectedCarId] ?? {}), [questionId]: value },
      },
    }));
  };

  const setGeneralAnswer = (questionId: string, value: string) => {
    setDraft((d) => ({
      ...d,
      generalAnswers: { ...d.generalAnswers, [questionId]: value },
    }));
  };

  const totalHints = useMemo(() => {
    const countAnswers = (rec: Record<string, string>) =>
      Object.values(rec).filter((v) => v.trim().length > 0).length;
    let n = countAnswers(draft.generalAnswers);
    n += countAnswers(carAnswersForSelected);
    if (selectedCarId) {
      const pc = draft.perCar[selectedCarId];
      if (pc) {
        n += pc.carNotes.length;
        n += Object.values(pc.questionnaire).filter(Boolean).length;
      }
    }
    return n;
  }, [draft, carAnswersForSelected, selectedCarId]);

  const carRequired = !selectedCarId;

  const save = () => {
    onChange(draft);
    toast.success("AI guidance updated");
    onOpenChange(false);
  };

  // Per-tab answered/total counts for the tab rail
  const tabCounts = useMemo(() => {
    const carTotal = questionPrompts.car.length;
    const carDone = Object.values(carAnswersForSelected).filter((v) => v.trim().length > 0).length;
    const genTotal = questionPrompts.general.length;
    const genDone = Object.values(draft.generalAnswers).filter((v) => v.trim().length > 0).length;
    const qTotal = 8;
    const qDone = selectedCarId
      ? Object.values(draft.perCar[selectedCarId]?.questionnaire ?? {}).filter(Boolean).length
      : 0;
    const carNotes = selectedCarId ? (draft.perCar[selectedCarId]?.carNotes ?? []).length : 0;
    return {
      "car-q": { done: carDone, total: carTotal },
      "general-q": { done: genDone, total: genTotal },
      questionnaire: { done: qDone, total: qTotal },
      "car-notes": { done: carNotes, total: null as number | null },
    } as Record<TabKey, { done: number; total: number | null }>;
  }, [questionPrompts, carAnswersForSelected, draft.generalAnswers, draft.perCar, selectedCarId]);

  // Overall completion percent for footer meter (answers + questionnaire fields only)
  const completion = useMemo(() => {
    const totalSlots = questionPrompts.car.length + questionPrompts.general.length + 8;
    if (totalSlots === 0) return 0;
    const done =
      tabCounts["car-q"].done + tabCounts["general-q"].done + tabCounts.questionnaire.done;
    return Math.round((done / totalSlots) * 100);
  }, [tabCounts, questionPrompts]);

  const tabDefs: { v: TabKey; label: string; short: string; needsCar: boolean }[] = [
    { v: "car-q", label: "AI Car Questions", short: "Car Q&A", needsCar: true },
    { v: "general-q", label: "AI General Questions", short: "General Q&A", needsCar: false },
    { v: "questionnaire", label: "Car Questionnaire", short: "Questionnaire", needsCar: true },
    { v: "car-notes", label: "Tell More About This Car", short: "About Car", needsCar: true },
  ];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 bg-card p-0 sm:max-w-3xl">
        {/* ───── Header: Guide AI eyebrow + Customer + Car pill ───── */}
        <SheetHeader className="space-y-0 border-b border-border px-6 py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ai/15 ring-1 ring-ai/30">
                <Sparkles className="h-5 w-5 text-ai" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <SheetTitle className="text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    Guide AI
                  </SheetTitle>
                  <StatusBadge tone="neutral">
                    <Lock className="h-2.5 w-2.5" /> Locked
                  </StatusBadge>
                </div>
                <p className="truncate text-sm font-bold text-foreground">
                  {leadName ?? "Current lead"}{" "}
                  <span className="text-muted-foreground">#{leadId}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Compact car selector pill */}
              {conversationCars.length === 0 ? (
                <div className="flex items-center gap-2 rounded-xl border border-dashed border-border bg-card px-3 py-2 text-[11px] text-muted-foreground">
                  <CarIcon className="h-3.5 w-3.5" />
                  No vehicle assigned
                </div>
              ) : (
                <Select
                  value={selectedCarId ?? undefined}
                  onValueChange={(v) => setSelectedCarId(v)}
                >
                  <SelectTrigger className="h-10 max-w-[260px] gap-2 rounded-xl border-border bg-card pl-3 pr-2 text-xs font-semibold text-foreground hover:bg-muted">
                    <CarIcon className="h-3.5 w-3.5 text-muted-foreground" />
                    <SelectValue placeholder="Select a car" />
                  </SelectTrigger>
                  <SelectContent align="end">
                    {conversationCars.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.year} {c.make} {c.model} · ${c.price.toLocaleString()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <TooltipProvider delayDuration={150}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:bg-muted"
                      aria-label="What is Guide AI?"
                    >
                      <HelpCircle className="h-4 w-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="left" className="max-w-xs text-xs">
                    Teach Sofia about specific cars and this conversation. Hints are appended to her
                    next replies for this lead.
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
          <SheetDescription className="sr-only">
            Per-car and conversation-wide hints for Sofia.
          </SheetDescription>
        </SheetHeader>

        {/* ───── Single-row tab rail with answered/total counts ───── */}
        <Tabs
          value={tab}
          onValueChange={(v) => setTab(v as TabKey)}
          className="flex min-h-0 flex-1 flex-col"
        >
          <TabsList className="flex h-12 w-full justify-start gap-6 overflow-x-auto rounded-none border-b border-border bg-transparent px-6 py-0">
            {tabDefs.map((t) => {
              const disabled = t.needsCar && carRequired;
              const c = tabCounts[t.v];
              const isActive = tab === t.v;
              return (
                <TabsTrigger
                  key={t.v}
                  value={t.v}
                  disabled={disabled}
                  className={cn(
                    "group relative h-full shrink-0 gap-2 rounded-none border-0 bg-transparent px-0 text-[12px] font-semibold text-muted-foreground shadow-none transition-colors hover:text-foreground",
                    "data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none",
                    "after:absolute after:bottom-[-1px] after:left-0 after:h-[2px] after:w-full after:scale-x-0 after:bg-ai after:transition-transform data-[state=active]:after:scale-x-100",
                    disabled && "cursor-not-allowed opacity-40",
                  )}
                >
                  <span>{t.label}</span>
                  {c.total !== null && (
                    <StatusBadge
                      tone={isActive ? "ai" : c.done > 0 ? "positive" : "neutral"}
                      className="px-1.5 font-mono tracking-normal tabular-nums"
                    >
                      {c.done}/{c.total}
                    </StatusBadge>
                  )}
                  {c.total === null && c.done > 0 && (
                    <StatusBadge
                      tone="positive"
                      className="px-1.5 font-mono tracking-normal tabular-nums"
                    >
                      {c.done}
                    </StatusBadge>
                  )}
                </TabsTrigger>
              );
            })}
          </TabsList>

          {/* ───── Body ───── */}
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
            {carRequired && tab !== "general-q" ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-border p-10 text-center">
                <div className="max-w-sm">
                  <CarIcon className="mx-auto h-6 w-6 text-muted-foreground" />
                  <p className="mt-3 text-[13px] font-semibold text-foreground">
                    Select a car to continue
                  </p>
                  <p className="mt-1 text-[12px] text-muted-foreground">
                    This section is scoped to a specific vehicle. Switch to{" "}
                    <strong>AI General Questions</strong> to add conversation-wide hints.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <TabsContent value="car-q" className="mt-0 space-y-3">
                  <AnswersSection
                    title="Sofia's answers about this car"
                    description="When a customer asks about THIS vehicle, Sofia uses your answer. Leave blank to fall back to her default."
                    prompts={questionPrompts.car}
                    answers={carAnswersForSelected}
                    onChangeAnswer={setCarAnswer}
                    emptyScope="car"
                  />
                </TabsContent>

                <TabsContent value="general-q" className="mt-0 space-y-3">
                  <AnswersSection
                    title="Conversation-wide answers"
                    description="Used regardless of which vehicle is being discussed."
                    prompts={questionPrompts.general}
                    answers={draft.generalAnswers}
                    onChangeAnswer={setGeneralAnswer}
                    emptyScope="conversation"
                  />
                </TabsContent>

                <TabsContent value="questionnaire" className="mt-0 space-y-3">
                  <QuestionnaireForm
                    value={perCar.questionnaire}
                    onChange={(questionnaire) => updatePerCar({ questionnaire })}
                  />
                </TabsContent>

                <TabsContent value="car-notes" className="mt-0 space-y-3">
                  <NotesSection
                    title="Tell AI more about this car"
                    subtitle="Context about THIS vehicle. AI uses these when this car comes up."
                    placeholder="Tell AI more about this car"
                    items={perCar.carNotes}
                    onChange={(carNotes) => updatePerCar({ carNotes })}
                  />
                </TabsContent>
              </>
            )}
          </div>
        </Tabs>

        {/* ───── Footer: progress + actions ───── */}
        <div className="flex items-center justify-between gap-4 border-t border-border px-6 py-4">
          <div className="flex items-center gap-5">
            <div className="flex w-44 flex-col gap-1.5">
              <div className="flex justify-between text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                <span>Completion</span>
                <span className="text-ai">{completion}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-ai transition-all duration-500"
                  style={{ width: `${completion}%` }}
                />
              </div>
            </div>
            <div className="h-8 w-px bg-border" />
            <span className="text-[11px] font-medium text-muted-foreground">
              <span className="font-bold text-foreground tabular-nums">{totalHints}</span> hint
              {totalHints === 1 ? "" : "s"} for the AI
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button size="sm" variant="ai" onClick={save}>
              Save &amp; apply
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// ---------------- Answers Section ----------------

function AnswersSection({
  title,
  description,
  prompts,
  answers,
  onChangeAnswer,
  emptyScope,
}: {
  title: string;
  description: string;
  prompts: QuestionPrompt[];
  answers: Record<string, string>;
  onChangeAnswer: (questionId: string, value: string) => void;
  emptyScope: "car" | "conversation";
}) {
  if (prompts.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border p-10 text-center">
        <Sparkles className="mx-auto h-5 w-5 text-muted-foreground" />
        <p className="mt-2 text-[13px] font-semibold text-foreground">No questions to answer yet</p>
        <p className="mt-1 text-[12px] text-muted-foreground">
          Sofia hasn't surfaced any questions for this {emptyScope}. Check back later.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            {title}
          </p>
          <p className="mt-0.5 text-[11.5px] text-muted-foreground">{description}</p>
        </div>
        <span className="shrink-0 text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground tabular-nums">
          {prompts.filter((p) => (answers[p.id] ?? "").trim().length > 0).length}/{prompts.length}{" "}
          answered
        </span>
      </div>

      <div className="space-y-2.5">
        {prompts.map((prompt, index) => {
          const value = answers[prompt.id] ?? "";
          const answered = value.trim().length > 0;
          return (
            <PanelCard
              key={prompt.id}
              className="group grid grid-cols-[auto_minmax(0,1fr)_minmax(0,1.6fr)_auto] items-start gap-4 rounded-xl p-3.5 transition-colors hover:border-ai/30"
            >
              {/* Number badge */}
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted font-mono text-[11px] font-bold tabular-nums text-muted-foreground transition-colors group-hover:border-ai/30 group-hover:text-ai">
                {String(index + 1).padStart(2, "0")}
              </div>

              {/* Question + hint */}
              <div className="min-w-0 pt-0.5">
                <p className="text-[13px] font-semibold leading-snug text-foreground">
                  {prompt.question}
                </p>
                {prompt.hint && (
                  <p className="mt-1 text-[11px] italic leading-snug text-muted-foreground">
                    {prompt.hint}
                  </p>
                )}
                {answered && (
                  <button
                    type="button"
                    onClick={() => onChangeAnswer(prompt.id, "")}
                    className="mt-1.5 text-[10.5px] font-medium text-muted-foreground hover:text-destructive"
                  >
                    Clear answer
                  </button>
                )}
              </div>

              {/* Textarea */}
              <Textarea
                value={value}
                onChange={(e) => onChangeAnswer(prompt.id, e.target.value)}
                placeholder="Enter Sofia's answer…"
                rows={2}
                className="min-h-[58px] resize-y bg-background text-[12.5px] leading-relaxed"
              />

              {/* Status pill */}
              <StatusBadge tone={answered ? "positive" : "neutral"} className="shrink-0">
                {answered ? (
                  <>
                    <Check className="h-2.5 w-2.5" />
                    Set
                  </>
                ) : (
                  "Default"
                )}
              </StatusBadge>
            </PanelCard>
          );
        })}
      </div>
    </div>
  );
}

// ---------------- Notes Section ----------------

function NotesSection({
  title,
  subtitle,
  placeholder,
  items,
  onChange,
}: {
  title: string;
  subtitle: string;
  placeholder: string;
  items: Note[];
  onChange: (next: Note[]) => void;
}) {
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  const add = () => {
    if (!draft.trim()) return;
    onChange([{ id: uid("n"), text: draft.trim(), createdAt: nowLabel() }, ...items]);
    setDraft("");
  };

  const remove = (id: string) => onChange(items.filter((n) => n.id !== id));

  const saveEdit = () => {
    if (!editingId || !editText.trim()) return;
    onChange(items.map((n) => (n.id === editingId ? { ...n, text: editText.trim() } : n)));
    setEditingId(null);
  };

  return (
    <>
      <div>
        <p className="text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          {title}
        </p>
        <p className="text-[12px] text-muted-foreground">{subtitle}</p>
      </div>

      <div className="space-y-2">
        {items.map((n) => (
          <PanelCard key={n.id} className="space-y-2 p-3">
            {editingId === n.id ? (
              <>
                <Textarea
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  rows={3}
                  className="text-xs"
                />
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                    Cancel
                  </Button>
                  <Button size="sm" variant="ai" onClick={saveEdit}>
                    Save
                  </Button>
                </div>
              </>
            ) : (
              <>
                <p className="text-[13px] leading-relaxed text-foreground/85">{n.text}</p>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">{n.createdAt}</span>
                  <div className="flex items-center gap-1.5">
                    <DeleteConfirm
                      onConfirm={() => remove(n.id)}
                      trigger={
                        <Button variant="outline" size="sm" className="h-7 gap-1.5">
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </Button>
                      }
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 gap-1.5"
                      onClick={() => {
                        setEditingId(n.id);
                        setEditText(n.text);
                      }}
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </Button>
                  </div>
                </div>
              </>
            )}
          </PanelCard>
        ))}
      </div>

      {items.length === 0 && (
        <p className="py-2 text-center text-[12px] italic text-muted-foreground">No notes yet.</p>
      )}

      <PanelCard className="space-y-2 p-3">
        <Textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={3}
          placeholder={placeholder}
          className="text-xs"
        />
        <div className="flex justify-end">
          <Button
            size="sm"
            className="gap-1.5 bg-ai text-ai-foreground hover:bg-ai/90"
            disabled={!draft.trim()}
            onClick={add}
          >
            <Send className="h-3.5 w-3.5" />
            Submit
          </Button>
        </div>
      </PanelCard>
    </>
  );
}

// ---------------- Questionnaire ----------------

function QField({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <PanelCard className="space-y-2 p-3">
      <p className="text-[13px] font-semibold text-foreground">{title}</p>
      {children}
    </PanelCard>
  );
}

function RadioRow<T extends string>({
  name,
  value,
  options,
  onChange,
}: {
  name: string;
  value: T | undefined;
  options: { v: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <RadioGroup
      value={value ?? ""}
      onValueChange={(v) => onChange(v as T)}
      className="flex flex-wrap gap-4"
    >
      {options.map((o) => {
        const id = `${name}-${o.v}`;
        return (
          <div key={o.v} className="flex items-center gap-2">
            <RadioGroupItem id={id} value={o.v} />
            <Label htmlFor={id} className="text-[12.5px] font-normal text-foreground">
              {o.label}
            </Label>
          </div>
        );
      })}
    </RadioGroup>
  );
}

function QuestionnaireForm({
  value,
  onChange,
}: {
  value: Questionnaire;
  onChange: (next: Questionnaire) => void;
}) {
  const set = <K extends keyof Questionnaire>(k: K, v: Questionnaire[K]) =>
    onChange({ ...value, [k]: v });

  const isNew = value.overallCondition === "new";
  const overallRefer = value.overallCondition === "refer";

  return (
    <div className="space-y-3">
      <QField title="1. Overall Vehicle Condition:">
        <div className="flex flex-wrap items-center gap-3">
          <div className={cn("flex items-center gap-2", overallRefer && "opacity-50")}>
            <Checkbox
              id="cond-new"
              checked={isNew}
              disabled={overallRefer}
              onCheckedChange={(c) => set("overallCondition", c ? "new" : undefined)}
            />
            <Label htmlFor="cond-new" className="text-[12.5px] font-normal">
              New Car
            </Label>
          </div>
          <div className={cn("flex items-center gap-2", (isNew || overallRefer) && "opacity-50")}>
            <Select
              value={
                value.overallCondition && !["new", "refer"].includes(value.overallCondition)
                  ? value.overallCondition
                  : undefined
              }
              onValueChange={(v) => set("overallCondition", v as Questionnaire["overallCondition"])}
              disabled={isNew || overallRefer}
            >
              <SelectTrigger className="h-8 w-32">
                <SelectValue placeholder="—" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="excellent">Excellent</SelectItem>
                <SelectItem value="good">Good</SelectItem>
                <SelectItem value="fair">Fair</SelectItem>
                <SelectItem value="poor">Poor</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-[12px] text-muted-foreground">for used cars</span>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="cond-refer"
              checked={overallRefer}
              onCheckedChange={(c) => set("overallCondition", c ? "refer" : undefined)}
            />
            <Label htmlFor="cond-refer" className="text-[12.5px] font-normal">
              Refer To Dealer
            </Label>
          </div>
        </div>
      </QField>

      <QField title="2. The Number of Previous Owners:">
        <div className="flex flex-wrap items-center gap-3">
          <Select
            value={value.prevOwners && value.prevOwners !== "refer" ? value.prevOwners : undefined}
            onValueChange={(v) => set("prevOwners", v as Questionnaire["prevOwners"])}
            disabled={value.prevOwners === "refer"}
          >
            <SelectTrigger className={cn("h-8 w-32", value.prevOwners === "refer" && "opacity-50")}>
              <SelectValue placeholder="—" />
            </SelectTrigger>
            <SelectContent>
              {["1", "2", "3", "4", "5+"].map((o) => (
                <SelectItem key={o} value={o}>
                  {o}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2">
            <Checkbox
              id="own-refer"
              checked={value.prevOwners === "refer"}
              onCheckedChange={(c) => set("prevOwners", c ? "refer" : undefined)}
            />
            <Label htmlFor="own-refer" className="text-[12.5px] font-normal">
              Refer To Dealer
            </Label>
          </div>
        </div>
      </QField>

      <QField title="3. Title Status:">
        <RadioRow
          name="title"
          value={value.titleStatus}
          onChange={(v) => set("titleStatus", v)}
          options={[
            { v: "clean", label: "Clean" },
            { v: "salvage", label: "Salvage" },
            { v: "rebuilt", label: "Rebuilt" },
            { v: "refer", label: "Refer To Dealer" },
          ]}
        />
      </QField>

      <QField title="4. Any Accident:">
        <RadioRow
          name="accident"
          value={value.accident}
          onChange={(v) => set("accident", v)}
          options={[
            { v: "yes", label: "Yes" },
            { v: "no", label: "No" },
            { v: "refer", label: "Refer To Dealer" },
          ]}
        />
      </QField>

      <QField title="5. Tire Condition:">
        <RadioRow
          name="tires"
          value={value.tireCondition}
          onChange={(v) => set("tireCondition", v)}
          options={[
            { v: "poor", label: "Poor" },
            { v: "fair", label: "Fair" },
            { v: "good", label: "Good" },
            { v: "new", label: "Brand New" },
            { v: "refer", label: "Refer To Dealer" },
          ]}
        />
      </QField>

      <QField title="6. Vehicle Service History:">
        <Select
          value={value.serviceHistory ?? undefined}
          onValueChange={(v) => set("serviceHistory", v as Questionnaire["serviceHistory"])}
        >
          <SelectTrigger className="h-8 w-full max-w-xs">
            <SelectValue placeholder="—" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="full">Full history available</SelectItem>
            <SelectItem value="partial">Partial history</SelectItem>
            <SelectItem value="none">No records</SelectItem>
            <SelectItem value="refer">Refer To Dealer</SelectItem>
          </SelectContent>
        </Select>
      </QField>

      <QField title="7. Smoke / Pet Odors:">
        <RadioRow
          name="odors"
          value={value.odors}
          onChange={(v) => set("odors", v)}
          options={[
            { v: "none", label: "None" },
            { v: "light", label: "Light" },
            { v: "strong", label: "Strong" },
            { v: "refer", label: "Refer To Dealer" },
          ]}
        />
      </QField>

      <QField title="8. Open Recalls:">
        <RadioRow
          name="recalls"
          value={value.openRecalls}
          onChange={(v) => set("openRecalls", v)}
          options={[
            { v: "none", label: "None" },
            { v: "1", label: "1" },
            { v: "2+", label: "2+" },
            { v: "unknown", label: "Unknown" },
            { v: "refer", label: "Refer To Dealer" },
          ]}
        />
      </QField>
    </div>
  );
}

// ---------------- Delete confirm helper ----------------

function DeleteConfirm({
  onConfirm,
  trigger,
}: {
  onConfirm: () => void;
  trigger?: React.ReactNode;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        {trigger ?? (
          <button
            type="button"
            className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            aria-label="Delete"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
          <AlertDialogDescription>
            This will remove the entry from your AI guidance draft. You can still cancel before
            saving.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
