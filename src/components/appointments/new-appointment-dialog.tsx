import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { toast } from "sonner";
import { X } from "lucide-react";

const purposes = ["Test drive", "Trade appraisal", "Delivery", "Finance signing"] as const;

export function NewAppointmentDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [customer, setCustomer] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [purpose, setPurpose] = useState<(typeof purposes)[number]>("Test drive");
  const [slot, setSlot] = useState("Tomorrow 10:00 AM");

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-[3px]"
          />
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="fixed left-1/2 top-1/2 z-50 w-[min(520px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-border bg-card shadow-elevated"
          >
            <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ai">
                  <span className="ai-dot" aria-hidden /> Drivee · new appointment
                </div>
                <h2 className="mt-1 text-[16px] font-semibold text-foreground">Schedule a visit</h2>
              </div>
              <button
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 px-5 py-4">
              <Field label="Customer">
                <input
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                  placeholder="Search leads or type a name"
                  className="h-9 w-full rounded-md border border-border bg-card px-3 text-[12.5px] text-foreground placeholder:text-muted-foreground focus:border-ai/40 focus:outline-none focus:ring-1 focus:ring-ai/30"
                />
              </Field>
              <Field label="Vehicle">
                <input
                  value={vehicle}
                  onChange={(e) => setVehicle(e.target.value)}
                  placeholder="e.g. 2024 RAV4 Hybrid XLE"
                  className="h-9 w-full rounded-md border border-border bg-card px-3 text-[12.5px] text-foreground placeholder:text-muted-foreground focus:border-ai/40 focus:outline-none focus:ring-1 focus:ring-ai/30"
                />
              </Field>
              <Field label="Purpose">
                <div className="flex flex-wrap gap-1.5">
                  {purposes.map((p) => (
                    <button
                      key={p}
                      onClick={() => setPurpose(p)}
                      className={`rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                        purpose === p
                          ? "bg-foreground text-background"
                          : "border border-border bg-card text-foreground/80 hover:bg-muted"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </Field>
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-border bg-card/40 px-5 py-3">
              <button
                onClick={onClose}
                className="rounded-md border border-border bg-card px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-muted"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  toast.success("Appointment booked", {
                    description: `${customer || "New lead"} · ${slot} · ${purpose}`,
                  });
                  onClose();
                }}
                className="rounded-md bg-foreground px-3 py-1.5 text-[12px] font-semibold text-background transition-opacity hover:opacity-90"
              >
                Book appointment
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function Field({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1 text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      {children}
    </div>
  );
}
