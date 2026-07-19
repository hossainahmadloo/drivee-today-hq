import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, MessageSquare, Archive, ArrowUpRight, X } from "lucide-react";

import { Panel, PanelCard } from "@/components/ui/panel";
import { Sheet, SheetContent } from "@/components/ui/sheet";

export const Route = createFileRoute("/teams")({
  head: () => ({
    meta: [
      { title: "Team Threads · Drivee" },
      { name: "description", content: "Internal team coordination threads for active deals." },
    ],
  }),
  component: TeamsPage,
});

type Thread = {
  id: string;
  leadId: string;
  channel: string;
  customer: string;
  vehicle: string;
  stage: string;
  preview: string;
  previewAuthor: { name: string; initials: string; color: string; isSofia?: boolean };
  members: { initials: string; color: string }[];
  time: string;
  unread: number;
};

const mockThreads: Thread[] = [
  {
    id: "t1",
    leadId: "1",
    channel: "#team · bradford-mack",
    customer: "Bradford Mack",
    vehicle: "2024 Mercedes-Benz Sprinter 2500",
    stage: "Hot",
    preview: "Deal moved to Hot. Customer mentioned competitor pricing 4 minutes ago...",
    previewAuthor: { name: "Sofia", initials: "SF", color: "bg-violet-600", isSofia: true },
    members: [
      { initials: "ML", color: "bg-emerald-500" },
      { initials: "JP", color: "bg-rose-500" },
      { initials: "DO", color: "bg-amber-500" },
    ],
    time: "2m",
    unread: 3,
  },
  {
    id: "t2",
    leadId: "2",
    channel: "#team · lauren-bird",
    customer: "Lauren Bird",
    vehicle: "2024 BMW X5 xDrive40i",
    stage: "Appt",
    preview: "Confirmed Tuesday 2pm test drive. Bringing trade-in appraisal sheet.",
    previewAuthor: { name: "Marcus Lee", initials: "ML", color: "bg-emerald-500" },
    members: [
      { initials: "ML", color: "bg-emerald-500" },
      { initials: "DO", color: "bg-amber-500" },
    ],
    time: "18m",
    unread: 1,
  },
  {
    id: "t3",
    leadId: "3",
    channel: "#team · hendrick-cullari",
    customer: "Hendrick Cullari",
    vehicle: "2025 Honda Accord Sport",
    stage: "Hot",
    preview: "Buying signal detected: asked about financing terms twice. Recommend rate sheet now.",
    previewAuthor: { name: "Sofia", initials: "SF", color: "bg-violet-600", isSofia: true },
    members: [
      { initials: "JP", color: "bg-rose-500" },
      { initials: "DO", color: "bg-amber-500" },
    ],
    time: "34m",
    unread: 2,
  },
  {
    id: "t4",
    leadId: "4",
    channel: "#team · patricio-rodriguez",
    customer: "Patricio Rodriguez",
    vehicle: "2020 Toyota Tacoma 4WD",
    stage: "Engaged",
    preview:
      "Pulled CPO inspection report — minor brake wear noted. Want me to attach to next message?",
    previewAuthor: { name: "Jamie Park", initials: "JP", color: "bg-rose-500" },
    members: [
      { initials: "ML", color: "bg-emerald-500" },
      { initials: "JP", color: "bg-rose-500" },
    ],
    time: "1h",
    unread: 0,
  },
  {
    id: "t5",
    leadId: "6",
    channel: "#team · jerome-perry",
    customer: "Jerome Perry",
    vehicle: "2019 Ford Transit Cargo Van",
    stage: "Engaged",
    preview: "Customer has not replied in 18 hours. Created task: follow-up nudge tomorrow 9 AM.",
    previewAuthor: { name: "Sofia", initials: "SF", color: "bg-violet-600", isSofia: true },
    members: [
      { initials: "ML", color: "bg-emerald-500" },
      { initials: "DO", color: "bg-amber-500" },
    ],
    time: "3h",
    unread: 0,
  },
  {
    id: "t6",
    leadId: "5",
    channel: "#team · schaff-santos",
    customer: "Schaff Santos",
    vehicle: "2020 Honda Accord Sedan",
    stage: "Contacted",
    preview: "Handing off to Diana for trade-in valuation. Customer has 2018 Civic to trade.",
    previewAuthor: { name: "Marcus Lee", initials: "ML", color: "bg-emerald-500" },
    members: [
      { initials: "ML", color: "bg-emerald-500" },
      { initials: "DO", color: "bg-amber-500" },
    ],
    time: "5h",
    unread: 0,
  },
  {
    id: "t7",
    leadId: "8",
    channel: "#team · ana-jimenez",
    customer: "Ana Jimenez",
    vehicle: "2023 Toyota RAV4 Hybrid",
    stage: "Fresh",
    preview:
      "First touch from web form. AI replied within 90 seconds — engagement looks promising.",
    previewAuthor: { name: "Sofia", initials: "SF", color: "bg-violet-600", isSofia: true },
    members: [{ initials: "JP", color: "bg-rose-500" }],
    time: "Yesterday",
    unread: 0,
  },
];

type Filter = "All threads" | "Mentioning me" | "Unread";

function TeamsPage() {
  const [filter, setFilter] = useState<Filter>("All threads");
  const [activeThread, setActiveThread] = useState<Thread | null>(null);
  const [archivedOpen, setArchivedOpen] = useState(false);

  const threads = mockThreads.filter((t) => {
    if (filter === "Unread") return t.unread > 0;
    if (filter === "Mentioning me") return t.unread > 0; // mock heuristic
    return true;
  });

  return (
    <div className="min-h-[calc(100dvh-3.5rem)] w-full bg-background">
      <div className="mx-auto max-w-[1100px] px-6 py-8">
        {/* Top bar */}
        <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Team Threads</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Internal coordination for your active deals
            </p>
          </div>
        </div>

        {/* Thread list — rows with dividers inside a single card */}
        <Panel
          title="Threads"
          count={threads.length}
          action={
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-md border border-border bg-muted p-0.5">
                {(["All threads", "Mentioning me", "Unread"] as Filter[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`rounded px-3 py-1 text-[12px] font-medium transition-colors ${
                      filter === f
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setArchivedOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <Archive className="h-3.5 w-3.5" />
                Archived
              </button>
            </div>
          }
        >
          <PanelCard className="flex flex-col divide-y divide-border/60 overflow-hidden p-0">
            {threads.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveThread(t)}
                className="group flex items-center gap-4 px-3.5 py-2.5 text-left transition-colors hover:bg-muted/40"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="truncate text-[14px] font-bold text-foreground">
                      {t.channel}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                    {t.customer} · {t.vehicle} ·{" "}
                    <span className="font-medium text-foreground">{t.stage}</span>
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold text-white ${t.previewAuthor.color}`}
                    >
                      {t.previewAuthor.isSofia ? (
                        <Sparkles className="h-2.5 w-2.5" />
                      ) : (
                        t.previewAuthor.initials
                      )}
                    </div>
                    <span className="inline-flex min-w-0 items-center gap-1 text-[12px] leading-[1.45]">
                      <span className="font-bold text-foreground">{t.previewAuthor.name}:</span>
                      <span className="truncate text-muted-foreground">{t.preview}</span>
                    </span>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-1">
                      {t.members.map((m, i) => (
                        <div
                          key={i}
                          className={`flex h-5 w-5 items-center justify-center rounded-full ring-2 ring-card text-[9px] font-semibold text-white ${m.color}`}
                        >
                          {m.initials}
                        </div>
                      ))}
                    </div>
                    <span className="text-[11px] text-muted-foreground">{t.time}</span>
                  </div>
                  {t.unread > 0 && (
                    <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-ai px-1 text-[10px] font-semibold text-ai-foreground">
                      {t.unread}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </PanelCard>
        </Panel>

        <div className="mt-8 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-[11px] text-muted-foreground">
            Threads archive when deals are marked Sold or Lost.
          </span>
          <div className="h-px flex-1 bg-border" />
        </div>
      </div>

      <ThreadDetailSheet
        thread={activeThread}
        onClose={() => setActiveThread(null)}
      />

      <Sheet open={archivedOpen} onOpenChange={setArchivedOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md">
          <div className="flex h-full flex-col">
            <div className="flex items-center gap-2 border-b border-border px-5 py-4">
              <Archive className="h-4 w-4 text-muted-foreground" />
              <h3 className="text-sm font-semibold text-foreground">Archived threads</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-5 text-sm text-muted-foreground">
              No archived threads yet. Threads move here automatically when deals are marked Sold or Lost.
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function ThreadDetailSheet({
  thread,
  onClose,
}: {
  thread: Thread | null;
  onClose: () => void;
}) {
  return (
    <Sheet open={!!thread} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0">
        {thread && (
          <div className="flex h-full flex-col">
            <div className="border-b border-border px-5 py-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="truncate text-[14px] font-bold text-foreground">
                      {thread.channel}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] text-muted-foreground">
                    {thread.customer} · {thread.vehicle} ·{" "}
                    <span className="font-medium text-foreground">{thread.stage}</span>
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-muted-foreground">Members</span>
                  <div className="flex -space-x-1">
                    {thread.members.map((m, i) => (
                      <div
                        key={i}
                        className={`flex h-5 w-5 items-center justify-center rounded-full ring-2 ring-card text-[9px] font-semibold text-white ${m.color}`}
                      >
                        {m.initials}
                      </div>
                    ))}
                  </div>
                </div>
                <a
                  href={`/conversations2?lead=${thread.leadId}#team`}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-[12px] font-medium text-foreground transition-colors hover:bg-muted"
                >
                  Open conversation
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              <div className="flex items-start gap-2">
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white ${thread.previewAuthor.color}`}
                >
                  {thread.previewAuthor.isSofia ? (
                    <Sparkles className="h-3 w-3" />
                  ) : (
                    thread.previewAuthor.initials
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-semibold text-foreground">
                      {thread.previewAuthor.name}
                    </span>
                    <span className="text-[11px] text-muted-foreground">{thread.time}</span>
                  </div>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-foreground">
                    {thread.preview}
                  </p>
                </div>
              </div>
            </div>
            <div className="border-t border-border p-4">
              <textarea
                placeholder="Reply to the team…"
                className="w-full resize-none rounded-md border border-border bg-card px-3 py-2 text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                rows={3}
              />
              <div className="mt-2 flex justify-end">
                <button className="rounded-md bg-primary px-3 py-1.5 text-[12px] font-medium text-primary-foreground hover:bg-primary/90">
                  Send
                </button>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
