import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, ChevronUp, Star } from "lucide-react";
import type { Customer } from "@/lib/review-max-data";
import { SequenceTrack } from "../SequenceTrack";

const sentimentMeta = (score: number | null) => {
  if (score === null) return { label: "Awaiting feedback", tone: "text-muted-foreground" };
  if (score >= 4) return { label: "Promoter", tone: "text-success" };
  if (score >= 3) return { label: "Passive", tone: "text-warning" };
  return { label: "Detractor", tone: "text-destructive" };
};

export function SentimentSequenceCard({ customer }: { customer: Customer }) {
  const [open, setOpen] = useState(false);
  const meta = sentimentMeta(customer.sentimentScore);
  const completed = customer.sequence.filter((s) => s.status === "completed").length;
  const total = customer.sequence.length;
  const pct = (completed / total) * 100;

  return (
    <section className="mt-4 rounded-xl border border-border bg-card p-3 shadow-soft">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 text-left"
        aria-expanded={open}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-foreground ring-1 ring-inset ring-border">
            <Star className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <div className="text-[12px] font-semibold text-foreground">
              {customer.sentimentScore !== null ? (
                <>
                  <span className={meta.tone}>{meta.label}</span> ·{" "}
                  <span className="num">{customer.sentimentScore}/5</span>
                </>
              ) : (
                <span className={meta.tone}>{meta.label}</span>
              )}
            </div>
            <div className="text-[10.5px] text-muted-foreground">
              Sequence {completed}/{total} steps complete
            </div>
          </div>
        </div>
        {open ? (
          <ChevronUp className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        )}
      </button>

      {/* Compact sequence bar — always visible */}
      <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-muted">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="h-full rounded-full bg-ai"
        />
      </div>

      {open && (
        <div className="mt-3 space-y-3 border-t border-border pt-3 animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="overflow-x-auto pb-1">
            <SequenceTrack steps={customer.sequence} />
          </div>
          {customer.feedback && (
            <div className="rounded-lg border border-border bg-background/60 p-2.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Customer feedback
              </div>
              <p className="mt-1 text-[12px] leading-relaxed text-foreground/85">
                "{customer.feedback}"
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
