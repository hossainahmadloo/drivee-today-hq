import { useState } from "react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { PanelCard } from "@/components/ui/panel";
import { SettingsSection } from "../settings-section";
import { SettingsSaveBar } from "../save-bar";

const LANGUAGES = [
  "English",
  "Spanish",
  "French",
  "Arabic",
  "Mandarin",
  "Vietnamese",
  "Portuguese",
];

export function TranslateBody() {
  const [lang, setLang] = useState("English");
  return (
    <PanelCard className="p-6">
      <div className="max-w-sm space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground">Language</Label>
        <Select value={lang} onValueChange={setLang}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LANGUAGES.map((l) => (
              <SelectItem key={l} value={l}>
                {l}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </PanelCard>
  );
}

export function TranslatePage() {
  return (
    <SettingsSection
      title="Translate"
      description="Configure automatic translation for customer messages and responses."
    >
      <TranslateBody />
      <SettingsSaveBar onSave={() => toast.success("Changes saved")} />
    </SettingsSection>
  );
}
