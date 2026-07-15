import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  ExtensionPanel,
  type PanelMode,
  type PreviewState,
} from "@/components/extension/extension-panel";
import { MockCRM } from "@/components/extension/mock-crm";

export const Route = createFileRoute("/extension")({
  component: ExtensionPreviewPage,
  head: () => ({
    meta: [
      { title: "Drivee Extension Preview" },
      {
        name: "description",
        content: "Preview of the Drivee Chrome-extension panel docked inside a dealer CRM.",
      },
    ],
  }),
});

const OPTIONS: { id: PreviewState; label: string }[] = [
  { id: "default", label: "Default" },
  { id: "sync-open", label: "Sync open" },
  { id: "no-match", label: "No match" },
  { id: "multi-match", label: "Multi-match" },
];

function ExtensionPreviewPage() {
  const [state, setState] = useState<PreviewState>("default");
  const [mode, setMode] = useState<PanelMode>("glance");

  const width = mode === "workspace" ? "100vw" : "400px";
  const canExpand = state !== "no-match" && state !== "multi-match";
  // Pending indicator on the left-edge tab: sync-open seeds a Sofia question.
  const hasPending = state === "sync-open";

  return (
    <div className="relative flex h-dvh overflow-hidden bg-background">
      <div className="relative min-w-0 flex-1 overflow-hidden">
        <MockCRM />
        <div className="absolute left-4 top-3 z-10">
          <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
            Preview state
          </div>
          <div className="inline-flex items-center rounded-lg border border-border bg-card/95 p-0.5 shadow-sm backdrop-blur">
            {OPTIONS.map((o) => (
              <button
                key={o.id}
                onClick={() => {
                  setState(o.id);
                  if (o.id === "no-match" || o.id === "multi-match") setMode("glance");
                }}
                className={`rounded-md px-2.5 py-1 text-2xs font-medium transition-colors ${
                  state === o.id
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        className="relative h-dvh shrink-0 border-l border-border bg-background"
        style={{
          width,
          transition: "width 250ms cubic-bezier(0.16, 1, 0.3, 1)",
          boxShadow: "var(--shadow-elevated)",
        }}
      >
        {/* Left-edge Drivee launcher tab — protrudes into the CRM area */}
        <button
          onClick={() => {
            if (!canExpand && mode === "glance") return;
            setMode((m) => (m === "glance" ? "workspace" : "glance"));
          }}
          title={mode === "glance" ? "Expand Drivee" : "Collapse Drivee"}
          className="group absolute top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-1 rounded-l-lg bg-ai py-3 text-ai-foreground shadow-md transition-colors hover:bg-ai/90"
          style={{ left: "-26px", width: "26px" }}
        >
          <span className="text-xs font-black leading-none">D</span>
          <span
            className="text-[9px] font-semibold uppercase tracking-widest opacity-90"
            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
          >
            Drivee
          </span>
          {/* Chevron cue — signals this tab opens/toggles the drawer */}
          <svg
            viewBox="0 0 24 24"
            className="h-3 w-3 opacity-80 transition-transform group-hover:-translate-x-0.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {mode === "glance" ? (
              <polyline points="15 6 9 12 15 18" />
            ) : (
              <polyline points="9 6 15 12 9 18" />
            )}
          </svg>
          {hasPending && (
            <span className="ai-dot absolute right-1 top-1 h-2 w-2 rounded-full bg-ai-foreground ring-2 ring-ai" />
          )}
        </button>
        <ExtensionPanel
          key={state}
          state={state}
          mode={mode}
          onToggleMode={() => {
            if (!canExpand && mode === "glance") return;
            setMode((m) => (m === "glance" ? "workspace" : "glance"));
          }}
        />
      </div>
    </div>
  );
}
