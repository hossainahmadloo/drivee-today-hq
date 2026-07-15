import { motion } from "framer-motion";
import { Sparkles, ArrowUpRight, ArrowDownRight, Share2, FileText, Clock } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { briefMeta, briefSummary } from "@/lib/insights-data";
import { CountUp } from "./count-up";
import { DriveeBot } from "@/components/drivee-bot";
import { OwlieBot } from "@/components/owlie-bot";

/** Parse "124", "71%", "$2,840" into { prefix, value, suffix, decimals }. */
function parseStat(raw: string) {
  const match = raw.match(/^([^\d-]*)([\d,.\-]+)(.*)$/);
  if (!match) return { prefix: "", value: 0, suffix: raw, decimals: 0 };
  const [, prefix, num, suffix] = match;
  const cleaned = num.replace(/,/g, "");
  const value = parseFloat(cleaned) || 0;
  const decimals = cleaned.includes(".") ? (cleaned.split(".")[1]?.length ?? 0) : 0;
  return { prefix, value, suffix, decimals };
}

export function BriefBanner() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="relative rounded-3xl border border-border bg-card shadow-elevated"
    >
      {/* Mascot — graduate Drivee perched on the top edge, leaning into the "educational" tone */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-7 -top-7 z-10 md:left-9 md:-top-8"
      >
        <div className="flex items-end gap-3">
          <DriveeBot
            size={56}
            variant="ai"
            mood="thinking"
            interactive
            graduationCap
            driveIn
            driveInFrom={105}
            className="pointer-events-auto drop-shadow-[0_6px_14px_color-mix(in_oklab,var(--ai)_28%,transparent)]"
            title="Drivee · Weekly tutor"
          />
          <OwlieBot
            size={52}
            variant="ai"
            mood="happy"
            interactive
            graduationCap
            flyIn
            flyInFrom={280}
            className="pointer-events-auto drop-shadow-[0_6px_14px_color-mix(in_oklab,var(--ai)_28%,transparent)]"
            title="Owlie · Wise tutor"
          />
        </div>
      </div>

      {/* Inner clipping wrapper — keeps washes/shimmer contained without clipping the mascot */}
      <div className="relative overflow-hidden rounded-3xl">
        {/* Subtle AI gradient wash */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.55]"
          style={{
            background:
              "radial-gradient(1100px 380px at 0% -10%, color-mix(in oklab, var(--ai) 14%, transparent), transparent 60%), radial-gradient(700px 320px at 100% 0%, color-mix(in oklab, var(--bot) 9%, transparent), transparent 65%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px"
          style={{
            background:
              "linear-gradient(90deg, transparent, color-mix(in oklab, var(--ai) 55%, transparent), transparent)",
          }}
        />
        {/* memo body + footer slot */}
        <BriefBannerContent />
      </div>
    </motion.section>
  );
}

function BriefBannerContent() {
  return (
    <>
      <div className="relative px-7 pt-7 pb-6 md:px-9 md:pt-8">
        {/* Memo header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-ai">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inset-0 animate-ping rounded-full bg-ai opacity-60" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-ai" />
              </span>
              <Sparkles className="h-3 w-3" />
              Drivee Weekly Brief
              <span className="text-muted-foreground/60">·</span>
              <span className="font-medium tracking-[0.14em] text-muted-foreground">
                {briefMeta.weekRange}
              </span>
            </div>

            <h2 className="mt-3 max-w-3xl text-balance text-[26px] font-semibold leading-[1.18] tracking-tight text-foreground md:text-[30px]">
              {briefSummary.headline}
            </h2>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" /> Generated {briefMeta.generatedAt}
              </span>
              <span className="text-muted-foreground/50">·</span>
              <span>
                Synthesized from 1,284 events across leads, conversations, appointments &amp;
                workflows
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Link
              to="/briefing"
              className="flex items-center gap-1.5 rounded-lg border border-border/80 bg-background/70 px-3 py-1.5 text-[12px] font-medium text-foreground backdrop-blur-sm transition-colors hover:bg-muted"
            >
              <FileText className="h-3.5 w-3.5" /> Open full brief
            </Link>
            <button className="flex items-center gap-1.5 rounded-lg border border-border/80 bg-background/70 px-3 py-1.5 text-[12px] font-medium text-foreground backdrop-blur-sm transition-colors hover:bg-muted">
              <Share2 className="h-3.5 w-3.5" /> Share
            </button>
          </div>
        </div>

        {/* Memo body */}
        <div className="mt-6 grid gap-7 md:grid-cols-[1.35fr_1fr] md:gap-9">
          <div className="relative">
            {/* Editorial rule */}
            <div
              aria-hidden
              className="absolute -left-3 top-1 hidden h-full w-px bg-gradient-to-b from-ai/40 via-border to-transparent md:block"
            />
            <div className="space-y-3 text-[13.5px] leading-[1.7] text-foreground/85">
              {briefSummary.paragraphs.map((p, i) => (
                <motion.p
                  key={i}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.1 + i * 0.06 }}
                >
                  {i === 0 ? (
                    <>
                      <span className="font-medium text-foreground">{p.split(" — ")[0]}</span>
                      {p.includes(" — ") ? <> — {p.split(" — ").slice(1).join(" — ")}</> : null}
                    </>
                  ) : (
                    p
                  )}
                </motion.p>
              ))}
            </div>
          </div>

          {/* Highlights — calm 2x2 stat grid, not a dashboard */}
          <div className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-2xl border border-border/70 bg-border/60">
            {briefSummary.highlights.map((h, i) => (
              <motion.div
                key={h.label}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.15 + i * 0.05 }}
                className="bg-card/80 p-4 backdrop-blur-sm"
              >
                <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  {h.label}
                </div>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  {(() => {
                    const p = parseStat(h.value);
                    return (
                      <CountUp
                        value={p.value}
                        decimals={p.decimals}
                        prefix={p.prefix}
                        suffix={p.suffix}
                        className="font-mono text-[24px] font-semibold leading-none tracking-tight text-foreground tabular-nums"
                      />
                    );
                  })()}
                  <span
                    className={`flex items-center gap-0.5 text-[11px] font-semibold ${
                      h.positive ? "text-success" : "text-destructive"
                    }`}
                  >
                    {h.positive ? (
                      <ArrowUpRight className="h-3 w-3" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3" />
                    )}
                    {h.delta}
                  </span>
                </div>
                <div className="mt-1 text-[10.5px] text-muted-foreground/80">vs. last week</div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Memo footer rail */}
      <div className="relative border-t border-border/60 bg-background/40 px-7 py-3 md:px-9">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-5 items-center gap-1 rounded-md border border-ai/20 bg-ai/10 px-1.5 font-medium text-ai">
              <Sparkles className="h-2.5 w-2.5" /> AI-authored
            </span>
            <span>Reviewed by no human · Confidence 94%</span>
          </div>
          <button className="font-medium text-foreground/70 transition-colors hover:text-foreground">
            How was this written? →
          </button>
        </div>
      </div>
    </>
  );
}
