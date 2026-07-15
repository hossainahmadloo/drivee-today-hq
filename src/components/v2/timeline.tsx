import { useEffect, useRef, useState } from "react";
import { v2LaunchConfig } from "@/lib/v2-launch-config";
import { Moon, Sun, Sparkles, CheckCircle2, Loader2 } from "lucide-react";

export function HappenedLastNight() {
  const conv = v2LaunchConfig.conversation;
  const statuses = v2LaunchConfig.aiStatuses;
  const items = v2LaunchConfig.timelineItems;
  const totalSteps = Math.max(conv.length, statuses.length, items.length);

  const [step, setStep] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            for (let i = 0; i <= totalSteps; i++) {
              setTimeout(() => setStep((s) => Math.max(s, i)), i * 700);
            }
            io.disconnect();
          }
        });
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [totalSteps]);

  // progress 0..1 — drives the moon→sun crossfade
  const progress = Math.min(1, step / totalSteps);

  const visibleConv = conv.slice(0, Math.min(conv.length, step));
  const showTyping = step > 0 && step < conv.length && conv[step]?.from === "ai";

  return (
    <div
      ref={ref}
      className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-card"
    >
      {/* Evening → morning gradient backdrop */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-1000"
        style={{
          background:
            "linear-gradient(180deg, color-mix(in oklab, var(--ai) 10%, transparent), transparent 60%)",
          opacity: 1 - progress * 0.7,
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-1000"
        style={{
          background:
            "linear-gradient(180deg, color-mix(in oklab, var(--warning) 10%, transparent), transparent 60%)",
          opacity: progress * 0.6,
        }}
      />

      <div className="relative p-6 md:p-10">
        {/* Header with moon→sun */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-ai" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-ai">
              While your team was offline
            </span>
          </div>
          <div className="relative h-7 w-14 overflow-hidden rounded-full border border-border bg-background/60 backdrop-blur">
            <Moon
              className="absolute left-1.5 top-1.5 h-4 w-4 text-foreground transition-all duration-700"
              style={{ opacity: 1 - progress, transform: `translateX(${progress * -8}px)` }}
            />
            <Sun
              className="absolute right-1.5 top-1.5 h-4 w-4 text-warning transition-all duration-700"
              style={{ opacity: progress, transform: `translateX(${(1 - progress) * 8}px)` }}
            />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          {/* Left: chat bubbles */}
          <div className="rounded-2xl border border-border bg-background/50 p-4 backdrop-blur md:p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-[11px] font-semibold text-foreground">
                  M
                </div>
                <div>
                  <div className="text-[12.5px] font-semibold text-foreground">Marcus T.</div>
                  <div className="text-[10.5px] text-muted-foreground">SMS · website lead</div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-ai">
                <span className="ai-dot" />
                Live
              </span>
            </div>

            <div className="flex max-h-[360px] flex-col gap-2.5 overflow-hidden">
              {visibleConv.map((b, i) => (
                <div
                  key={i}
                  className={`v2-bubble-in flex ${b.from === "ai" ? "justify-start" : "justify-end"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-3 py-2 text-[12.5px] leading-relaxed shadow-soft ${
                      b.from === "ai"
                        ? "rounded-bl-sm border border-ai/20 bg-ai-soft text-foreground"
                        : "rounded-br-sm bg-foreground text-background"
                    }`}
                  >
                    {b.text}
                    <div
                      className={`mt-0.5 text-[10px] tabular-nums ${
                        b.from === "ai" ? "text-muted-foreground" : "text-background/60"
                      }`}
                    >
                      {b.at}
                    </div>
                  </div>
                </div>
              ))}
              {showTyping && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-bl-sm border border-ai/20 bg-ai-soft px-3 py-2.5">
                    <div className="v2-typing">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: AI status engine + timeline */}
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-ai/20 bg-background/60 p-4 backdrop-blur">
              <div className="mb-3 flex items-center gap-2">
                <span className="ai-dot" />
                <span className="text-[10.5px] font-semibold uppercase tracking-wider text-ai">
                  AI status
                </span>
              </div>
              <div className="space-y-1.5">
                {statuses.map((s, i) => {
                  const done = i < step;
                  const active = i === step && step < statuses.length;
                  return (
                    <div
                      key={s.label}
                      className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 transition-all ${
                        active
                          ? "bg-ai-soft text-foreground"
                          : done
                            ? "text-foreground"
                            : "text-muted-foreground/60"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {done ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-ai" />
                        ) : active ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-ai" />
                        ) : (
                          <span className="h-3.5 w-3.5 rounded-full border border-border" />
                        )}
                        <span className="text-[12.5px] font-medium">{s.label}</span>
                      </div>
                      <span className="font-mono text-[10.5px] tabular-nums opacity-70">
                        {s.at}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Compact timeline */}
            <div className="rounded-2xl border border-border bg-background/50 p-4 backdrop-blur">
              <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
                Timeline
              </div>
              <div className="space-y-1.5">
                {items.map((it, i) => {
                  const shown = i < step;
                  return (
                    <div
                      key={i}
                      className={`flex items-center gap-3 text-[12px] transition-all duration-500 ${
                        shown ? "opacity-100" : "opacity-30"
                      }`}
                    >
                      <span className="w-16 font-mono tabular-nums text-muted-foreground">
                        {it.time}
                      </span>
                      <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-ai" />
                      <span className="font-medium text-foreground">{it.title}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div
          className={`mx-auto mt-8 max-w-xl rounded-xl border border-ai/20 bg-ai-soft/60 p-4 text-center backdrop-blur transition-all duration-700 ${
            step >= totalSteps ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
          }`}
        >
          <div className="flex items-center justify-center gap-2 text-[13px] font-semibold text-foreground">
            <Sparkles className="h-3.5 w-3.5 text-ai" />
            While your team was offline, Drivee AI kept working.
          </div>
        </div>
      </div>
    </div>
  );
}
