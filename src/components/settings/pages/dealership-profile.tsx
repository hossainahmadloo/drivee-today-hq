import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Panel } from "@/components/ui/panel";
import { DealerInformationFields } from "./dealer-information";
import { BusinessHoursBody } from "./business-hours";
import { AddHolidayBody } from "./add-holiday";
import { SettingsSaveBar } from "../save-bar";
import type { SettingsSectionId } from "../settings-nav";

type Props = { onNavigate: (id: SettingsSectionId) => void };

const ANCHORS = [
  { id: "information", label: "Information" },
  { id: "hours", label: "Hours" },
  { id: "holidays", label: "Holidays" },
] as const;

type AnchorId = (typeof ANCHORS)[number]["id"];

export function DealershipProfilePage({ onNavigate }: Props) {
  const [active, setActive] = useState<AnchorId>("information");
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const els = ANCHORS.map((a) => document.getElementById(a.id)).filter(
      (el): el is HTMLElement => !!el,
    );
    if (els.length === 0) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id as AnchorId);
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    els.forEach((el) => observerRef.current?.observe(el));
    return () => observerRef.current?.disconnect();
  }, []);

  const jump = (id: AnchorId) => {
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div>
      <header className="mb-6">
        <h2 className="text-[22px] font-semibold tracking-tight text-foreground">
          Dealership Profile
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Your dealership details, hours, and holiday closures.
        </p>
      </header>

      <div className="sticky top-0 z-10 -mx-1 mb-8 border-b border-border bg-background/80 px-1 py-2 backdrop-blur">
        <div className="flex items-center gap-1.5">
          {ANCHORS.map((a) => {
            const isActive = active === a.id;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => jump(a.id)}
                className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all ${
                  isActive
                    ? "bg-ai-soft text-ai shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {a.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-6">
        <Panel id="information" title="Information" className="scroll-mt-20">
          <p className="px-1 text-sm text-muted-foreground">
            Manage your dealership details and public profile links.
          </p>
          <DealerInformationFields onNavigate={onNavigate} />
        </Panel>

        <Panel id="hours" title="Hours of Operations" className="scroll-mt-20">
          <p className="px-1 text-sm text-muted-foreground">
            Set when your dealership is open, by appointment, or closed.
          </p>
          <BusinessHoursBody />
        </Panel>

        <Panel id="holidays" title="Holidays" className="scroll-mt-20">
          <p className="px-1 text-sm text-muted-foreground">
            Add dates when your dealership is closed or operating on special hours.
          </p>
          <AddHolidayBody />
        </Panel>
      </div>

      <SettingsSaveBar onSave={() => toast.success("Changes saved")} />
    </div>
  );
}
