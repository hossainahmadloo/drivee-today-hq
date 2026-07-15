import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, ArrowRight, X } from "lucide-react";
import { v2LaunchConfig } from "@/lib/v2-launch-config";
import { Countdown } from "./countdown";
import { EarlyAccessDialog } from "./early-access-dialog";

export function V2Banner() {
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <>
      <div className="relative mb-4 overflow-hidden rounded-xl border border-border bg-card shadow-soft">
        {/* subtle aurora */}
        <div className="pointer-events-none absolute inset-0 v2-aurora opacity-50" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ai/40 to-transparent" />

        <div className="relative flex items-center gap-3 px-4 py-2.5">
          {/* AI dot */}
          <span className="relative inline-flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ai opacity-50" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-ai" />
          </span>

          <span className="inline-flex items-center gap-1 rounded-full border border-ai/25 bg-background/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ai">
            <Sparkles className="h-3 w-3" />
            V2 Coming Soon
          </span>

          <span className="hidden truncate text-[13px] font-medium text-foreground sm:inline">
            {v2LaunchConfig.bannerHeadline}
          </span>

          <div className="ml-auto flex items-center gap-2">
            <Countdown date={v2LaunchConfig.launchDate} size="sm" />
            <Link
              to="/v2-launch"
              className="group inline-flex items-center gap-1 rounded-md bg-foreground px-2.5 py-1.5 text-[11.5px] font-semibold text-background transition-opacity hover:opacity-90"
            >
              Preview V2
              <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
            </Link>
            <button
              onClick={() => setOpen(true)}
              className="hidden rounded-md border border-border bg-card/80 px-2.5 py-1.5 text-[11.5px] font-semibold text-foreground transition-colors hover:bg-muted md:inline-flex"
            >
              Early Access
            </button>
            <button
              onClick={() => setDismissed(true)}
              className="ml-1 flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground/70 transition hover:bg-muted hover:text-foreground"
              aria-label="Dismiss"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
      <EarlyAccessDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
