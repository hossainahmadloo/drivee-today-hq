import { Button } from "@/components/ui/button";

type Props = {
  onCancel?: () => void;
  onSave?: () => void;
  className?: string;
};

export function SettingsSaveBar({ onCancel, onSave, className = "" }: Props) {
  return (
    <div
      className={`sticky bottom-0 z-20 -mx-6 mt-6 flex items-center justify-end gap-2 border-t border-border bg-background/90 px-6 py-3 backdrop-blur ${className}`}
    >
      <Button variant="ghost" onClick={onCancel}>
        Cancel
      </Button>
      <Button onClick={onSave}>Save Changes</Button>
    </div>
  );
}
