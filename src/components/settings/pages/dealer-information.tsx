import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { PanelCard } from "@/components/ui/panel";
import { SettingsSection } from "../settings-section";
import { SettingsSaveBar } from "../save-bar";
import type { SettingsSectionId } from "../settings-nav";

type Props = { onNavigate: (id: SettingsSectionId) => void };

type FieldProps = {
  label: string;
  required?: boolean;
  children: React.ReactNode;
};

function Field({ label, required, children }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">
        {label}
        {required && <span className="ml-0.5 text-ai">*</span>}
      </Label>
      {children}
    </div>
  );
}

export function DealerInformationFields({ onNavigate }: Props) {
  return (
    <>
      <PanelCard className="p-6">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          <Field label="Dealership Name" required>
            <Input defaultValue="Car Box" />
          </Field>
          <Field label="Phone Number" required>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm">
                🇺🇸
              </span>
              <Input defaultValue="(630) 523-9988" className="pl-9" />
            </div>
          </Field>
          <Field label="Dealership Email">
            <Input type="email" defaultValue="adnan@car-box.com" />
          </Field>
          <Field label="Dealership Address" required>
            <Input defaultValue="17W434 Roosevelt Rd, Oakbrook Terrace, IL, 60181" />
          </Field>
          <Field label="Inventory URL">
            <Input type="url" defaultValue="https://www.car-box.com/inventory/" />
          </Field>
          <Field label="Finance URL">
            <Input type="url" defaultValue="https://www.car-box.com/apply-online/" />
          </Field>
          <Field label="Website" required>
            <Input type="url" defaultValue="https://www.car-box.com/" />
          </Field>
          <Field label="Google Business Profile URL">
            <Input type="url" placeholder="Enter google business profile URL" />
          </Field>
          <Field label="Yelp Profile URL">
            <Input type="url" placeholder="Enter yelp URL" />
          </Field>
        </div>
      </PanelCard>

      <PanelCard className="flex items-center justify-between px-4 py-3">
        <p className="text-sm text-muted-foreground">
          Notifications preferences have been moved to the User Management section.
        </p>
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 text-ai hover:bg-ai-soft hover:text-ai"
          onClick={() => onNavigate("user-management")}
        >
          Go To User Management
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </PanelCard>
    </>
  );
}

export function DealerInformationPage({ onNavigate }: Props) {
  return (
    <SettingsSection
      title="Dealer Information"
      description="Manage your dealership details and team member access."
    >
      <DealerInformationFields onNavigate={onNavigate} />
      <SettingsSaveBar onSave={() => toast.success("Changes saved")} />
    </SettingsSection>
  );
}
