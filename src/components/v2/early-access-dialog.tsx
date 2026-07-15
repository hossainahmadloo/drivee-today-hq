import { useState } from "react";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { v2LaunchConfig } from "@/lib/v2-launch-config";
import { Sparkles, CheckCircle2 } from "lucide-react";

const schema = z.object({
  name: z.string().trim().min(1, "Required").max(100),
  dealership: z.string().trim().min(1, "Required").max(120),
  email: z.string().trim().email("Invalid email").max(255),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  rooftops: z.string().trim().max(6).optional().or(z.literal("")),
  excited: z.string().trim().max(500).optional().or(z.literal("")),
});

export function EarlyAccessDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const raw = Object.fromEntries(fd.entries());
    const result = schema.safeParse(raw);
    if (!result.success) {
      const errs: Record<string, string> = {};
      result.error.issues.forEach((i) => {
        errs[i.path[0] as string] = i.message;
      });
      setErrors(errs);
      return;
    }
    setErrors({});
    setSubmitted(true);
    toast.success("You're on the V2 early access list");
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) setTimeout(() => setSubmitted(false), 200);
      }}
    >
      <DialogContent className="sm:max-w-[480px]">
        {submitted ? (
          <div className="flex flex-col items-center py-6 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-ai-soft text-ai">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <DialogTitle className="text-lg">You're on the list</DialogTitle>
            <DialogDescription className="mt-1.5">
              We'll reach out personally when your early access seat opens up.
            </DialogDescription>
            <Button className="mt-5" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <div className="mb-1 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-ai" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-ai">
                  Drivee AI V2 — Early Access
                </span>
              </div>
              <DialogTitle>Request early access</DialogTitle>
              <DialogDescription>
                Limited seats. We're rolling V2 out to a small group of dealers first.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="grid gap-3.5">
              {v2LaunchConfig.earlyAccessFormFields.map((f) => (
                <div key={f.name} className="grid gap-1.5">
                  <Label htmlFor={f.name} className="text-[12px]">
                    {f.label}
                    {f.required && <span className="ml-0.5 text-destructive">*</span>}
                  </Label>
                  {f.type === "textarea" ? (
                    <Textarea
                      id={f.name}
                      name={f.name}
                      placeholder={f.placeholder}
                      rows={3}
                      maxLength={500}
                    />
                  ) : (
                    <Input
                      id={f.name}
                      name={f.name}
                      type={f.type}
                      placeholder={f.placeholder}
                      maxLength={f.type === "email" ? 255 : 120}
                    />
                  )}
                  {errors[f.name] && (
                    <p className="text-[11px] text-destructive">{errors[f.name]}</p>
                  )}
                </div>
              ))}
              <Button type="submit" className="mt-1 w-full">
                Request early access
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
