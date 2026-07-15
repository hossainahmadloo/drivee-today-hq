import { useState, useRef } from "react";
import { toast } from "sonner";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { Info, Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Panel, PanelCard } from "@/components/ui/panel";
import { SettingsSaveBar } from "../save-bar";

const PRESETS = [
  { initial: "S", tone: "bg-ai-soft text-ai" },
  { initial: "A", tone: "bg-success/15 text-success" },
  { initial: "M", tone: "bg-warning/15 text-warning" },
  { initial: "J", tone: "bg-destructive/10 text-destructive" },
  { initial: "K", tone: "bg-ai-soft text-ai" },
  { initial: "L", tone: "bg-success/15 text-success" },
  { initial: "N", tone: "bg-warning/15 text-warning" },
  { initial: "R", tone: "bg-destructive/10 text-destructive" },
];

function ReqLabel({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <Label htmlFor={htmlFor} className="flex items-center gap-1">
      {children}
      <span className="text-destructive">*</span>
    </Label>
  );
}

function TimingSlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <SliderPrimitive.Root
      className="relative flex w-full touch-none select-none items-center py-3"
      min={0}
      max={10}
      step={1}
      value={[value]}
      onValueChange={(v) => onChange(v[0])}
    >
      <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-ai/15">
        <SliderPrimitive.Range className="absolute h-full bg-ai" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb className="flex h-7 min-w-7 items-center justify-center rounded-md bg-ai px-1.5 text-[12px] font-semibold text-ai-foreground shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ai/40">
        {value}
      </SliderPrimitive.Thumb>
    </SliderPrimitive.Root>
  );
}

export function AiCustomizationPage() {
  const [aiName, setAiName] = useState("Sofia");
  const [managerName, setManagerName] = useState("Alex");
  const [selectedPreset, setSelectedPreset] = useState<number | null>(0);
  const [customAvatar, setCustomAvatar] = useState<string | null>(null);
  const [opHours, setOpHours] = useState(0);
  const [afterHours, setAfterHours] = useState(0);
  const [dirty, setDirty] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const markDirty = () => setDirty(true);

  const pickPreset = (i: number) => {
    setSelectedPreset(i);
    setCustomAvatar(null);
    markDirty();
  };

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    setCustomAvatar(url);
    setSelectedPreset(null);
    markDirty();
  };

  return (
    <TooltipProvider>
      <div>
        <header className="mb-6">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            AI Customization
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Personalize how Sofia introduces herself and when she replies.
          </p>
        </header>

        <div className="space-y-10">
          {/* Identity */}
          <section className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <ReqLabel htmlFor="ai-name">AI Name</ReqLabel>
                <Input
                  id="ai-name"
                  value={aiName}
                  onChange={(e) => {
                    setAiName(e.target.value);
                    markDirty();
                  }}
                  placeholder="Sofia"
                />
              </div>
              <div className="space-y-2">
                <ReqLabel htmlFor="manager-name">AI Manager Name</ReqLabel>
                <Input
                  id="manager-name"
                  value={managerName}
                  onChange={(e) => {
                    setManagerName(e.target.value);
                    markDirty();
                  }}
                  placeholder="Alex"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label>Avatar</Label>
              <div className="flex flex-col gap-5 md:flex-row md:items-start">
                <div className="flex flex-1 flex-wrap gap-3">
                  {PRESETS.map((p, i) => {
                    const active = selectedPreset === i;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => pickPreset(i)}
                        className={`rounded-full transition-all ${
                          active ? "ring-2 ring-ai ring-offset-2 ring-offset-background" : ""
                        }`}
                      >
                        <Avatar className="h-14 w-14">
                          <AvatarFallback className={`text-[15px] font-semibold ${p.tone}`}>
                            {p.initial}
                          </AvatarFallback>
                        </Avatar>
                      </button>
                    );
                  })}
                </div>

                <div className="flex w-full max-w-[280px] flex-col items-center gap-3 rounded-xl border-2 border-dashed border-border bg-muted/30 p-6">
                  {customAvatar ? (
                    <img
                      src={customAvatar}
                      alt="Custom avatar"
                      className="h-20 w-20 rounded-full border-2 border-ai object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-ai/40 bg-card">
                      <Upload className="h-6 w-6 text-muted-foreground" />
                    </div>
                  )}
                  <div className="text-[12.5px] text-muted-foreground">Upload photo</div>
                  <Button
                    size="sm"
                    className="bg-ai text-ai-foreground hover:bg-ai/90"
                    onClick={() => fileRef.current?.click()}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Upload
                  </Button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={onUpload}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Message Timing */}
          <Panel
            title="Message Timing"
            action={
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="h-3.5 w-3.5 cursor-help text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                  Choose how long Sofia waits before sending the first message to a new lead.
                </TooltipContent>
              </Tooltip>
            }
          >
            <p className="px-1 text-sm text-muted-foreground">
              How much delay would you prefer before the first message is sent by AI?
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <PanelCard>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-ai" />
                  <span className="text-[13px] font-medium text-foreground">
                    During Operational Hours
                  </span>
                </div>
                <div className="mt-2">
                  <TimingSlider
                    value={opHours}
                    onChange={(v) => {
                      setOpHours(v);
                      markDirty();
                    }}
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
                    <span>0</span>
                    <span>10 min</span>
                  </div>
                </div>
              </PanelCard>

              <PanelCard>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-ai" />
                  <span className="text-[13px] font-medium text-foreground">After Hours</span>
                </div>
                <div className="mt-2">
                  <TimingSlider
                    value={afterHours}
                    onChange={(v) => {
                      setAfterHours(v);
                      markDirty();
                    }}
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
                    <span>0</span>
                    <span>10 min</span>
                  </div>
                </div>
              </PanelCard>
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
        {!dirty && <style>{`.settings-save-disabled{opacity:.5;pointer-events:none}`}</style>}
      </div>
    </TooltipProvider>
  );
}
