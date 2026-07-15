import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { X, Search, Car, Check, UserPlus } from "lucide-react";
import { z } from "zod";
import { vehicles, type Vehicle } from "@/lib/cartelligent-data";
import type { Lead } from "@/lib/leads-data";

const leadSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, "First name is required")
    .max(50, "First name must be under 50 characters"),
  lastName: z
    .string()
    .trim()
    .min(1, "Last name is required")
    .max(50, "Last name must be under 50 characters"),
  email: z
    .string()
    .trim()
    .max(255, "Email must be under 255 characters")
    .email("Enter a valid email")
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .trim()
    .max(32, "Phone must be under 32 characters")
    .regex(/^[+()\-\s\d]*$/, "Phone can only contain digits and + ( ) -")
    .optional()
    .or(z.literal("")),
});

function initialsOf(first: string, last: string) {
  return ((first[0] ?? "") + (last[0] ?? "")).toUpperCase() || "??";
}

export function NewLeadDialog({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (lead: Lead) => void;
}) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [vehicleQuery, setVehicleQuery] = useState("");
  const [picked, setPicked] = useState<Vehicle | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setFirstName("");
      setLastName("");
      setEmail("");
      setPhone("");
      setVehicleQuery("");
      setPicked(null);
      setErrors({});
      setTimeout(() => nameRef.current?.focus(), 60);
    }
  }, [open]);

  // Esc to close
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const matches = useMemo(() => {
    const q = vehicleQuery.trim().toLowerCase();
    const list = vehicles.filter((v) => v.status === "available");
    if (!q) return list.slice(0, 6);
    return list
      .filter((v) => {
        const hay = `${v.year} ${v.make} ${v.model} ${v.trim ?? ""} ${v.stock}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 8);
  }, [vehicleQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = leadSchema.safeParse({ firstName, lastName, email, phone });
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        const k = String(i.path[0] ?? "form");
        if (!fieldErrors[k]) fieldErrors[k] = i.message;
      });
      setErrors(fieldErrors);
      return;
    }
    const data = parsed.data;
    const id = `L-N${Math.floor(1000 + Math.random() * 9000)}`;
    const fullName = `${data.firstName} ${data.lastName}`;
    const vehicleLabel = picked ? `${picked.year} ${picked.make} ${picked.model}` : "Vehicle TBD";
    const lead: Lead = {
      id,
      customer: fullName,
      initials: initialsOf(data.firstName, data.lastName),
      email: data.email || undefined,
      phone: data.phone || undefined,
      vehicle: vehicleLabel,
      trim: picked?.trim,
      budget: picked?.price ?? 0,
      status: "New",
      source: "Walk-in",
      rep: "Unassigned",
      lastActivity: "Lead created",
      lastActivityRel: "just now",
      channel: "Phone",
      score: 50,
      scoreReasons: ["Newly created lead"],
      scoreBreakdown: [{ label: "Manual entry", weight: 50 }],
      nextAction: picked ? "Confirm interest" : "Identify vehicle",
      segments: ["warming"],
      createdAt: new Date().toISOString(),
    };
    onCreate(lead);
    toast.success(`${fullName} added to leads`, {
      description: picked ? `Interested in ${vehicleLabel}` : "No vehicle attached yet",
    });
    onClose();
  };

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
            className="fixed inset-0 z-50 bg-foreground/55"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="fixed right-0 top-0 z-50 h-full w-[min(560px,100vw)]"
          >
            <form
              onSubmit={handleSubmit}
              className="flex h-full flex-col overflow-hidden border-l border-border bg-card shadow-elevated"
            >
              <div className="flex items-start justify-between gap-3 border-b border-border px-5 pt-5 pb-4">
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    <UserPlus className="h-3 w-3" /> New lead
                  </div>
                  <h2 className="mt-1 text-[18px] font-semibold tracking-tight text-foreground">
                    Add a customer
                  </h2>
                  <p className="mt-0.5 text-[12px] text-muted-foreground">
                    Capture contact info and attach a vehicle from inventory.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
                <div className="grid grid-cols-2 gap-3">
                  <Field label="First name" error={errors.firstName} required>
                    <input
                      ref={nameRef}
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      maxLength={50}
                      placeholder="Jamie"
                      className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[13px] text-foreground placeholder:text-muted-foreground focus:border-ai/40 focus:outline-none focus:ring-1 focus:ring-ai/30"
                    />
                  </Field>
                  <Field label="Last name" error={errors.lastName} required>
                    <input
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      maxLength={50}
                      placeholder="Rivera"
                      className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[13px] text-foreground placeholder:text-muted-foreground focus:border-ai/40 focus:outline-none focus:ring-1 focus:ring-ai/30"
                    />
                  </Field>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Email" error={errors.email}>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      maxLength={255}
                      placeholder="jamie@example.com"
                      className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[13px] text-foreground placeholder:text-muted-foreground focus:border-ai/40 focus:outline-none focus:ring-1 focus:ring-ai/30"
                    />
                  </Field>
                  <Field label="Phone" error={errors.phone}>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      maxLength={32}
                      placeholder="(555) 123-4567"
                      className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[13px] text-foreground placeholder:text-muted-foreground focus:border-ai/40 focus:outline-none focus:ring-1 focus:ring-ai/30"
                    />
                  </Field>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Vehicle of interest
                    </label>
                    {picked && (
                      <button
                        type="button"
                        onClick={() => setPicked(null)}
                        className="text-[11px] font-medium text-muted-foreground hover:text-foreground"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {picked ? (
                    <div className="flex items-center gap-3 rounded-lg border border-ai/40 bg-ai-soft/60 p-2.5">
                      <img
                        src={picked.thumbnail}
                        alt={`${picked.year} ${picked.make} ${picked.model}`}
                        className="h-10 w-14 rounded-md object-cover"
                        loading="lazy"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-semibold text-foreground">
                          {picked.year} {picked.make} {picked.model}
                          {picked.trim ? ` · ${picked.trim}` : ""}
                        </div>
                        <div className="num text-[11px] text-muted-foreground">
                          Stock {picked.stock} · ${picked.price.toLocaleString()}
                        </div>
                      </div>
                      <Check className="h-4 w-4 text-ai" />
                    </div>
                  ) : (
                    <>
                      <div className="relative">
                        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                        <input
                          value={vehicleQuery}
                          onChange={(e) => setVehicleQuery(e.target.value)}
                          maxLength={80}
                          placeholder="Search inventory by year, make, model, or stock #"
                          className="w-full rounded-md border border-border bg-background py-1.5 pl-8 pr-3 text-[12.5px] text-foreground placeholder:text-muted-foreground focus:border-ai/40 focus:outline-none focus:ring-1 focus:ring-ai/30"
                        />
                      </div>
                      <div className="mt-2 max-h-56 overflow-y-auto rounded-lg border border-border bg-background">
                        {matches.length === 0 ? (
                          <div className="flex items-center gap-2 px-3 py-3 text-[12px] text-muted-foreground">
                            <Car className="h-3.5 w-3.5" /> No matches in inventory
                          </div>
                        ) : (
                          matches.map((v) => (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => setPicked(v)}
                              className="flex w-full items-center gap-3 border-b border-border/60 px-2.5 py-1.5 text-left transition-colors last:border-b-0 hover:bg-muted"
                            >
                              <img
                                src={v.thumbnail}
                                alt={`${v.year} ${v.make} ${v.model}`}
                                className="h-9 w-12 rounded object-cover"
                                loading="lazy"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-[12.5px] font-medium text-foreground">
                                  {v.year} {v.make} {v.model}
                                  {v.trim ? ` · ${v.trim}` : ""}
                                </div>
                                <div className="num text-[10.5px] text-muted-foreground">
                                  Stock {v.stock} · ${v.price.toLocaleString()}
                                </div>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-border bg-background/40 px-5 py-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-md border border-border bg-card px-3 py-1.5 text-[12px] font-medium text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-foreground px-3 py-1.5 text-[12px] font-semibold text-background shadow-soft hover:opacity-90"
                >
                  Create lead
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
        {required && <span className="ml-0.5 text-warning">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-[11px] font-medium text-warning">{error}</p>}
    </div>
  );
}
