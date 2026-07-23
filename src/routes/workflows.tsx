import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import confetti from "canvas-confetti";
import { AnimatePresence, motion } from "framer-motion";
import { Search, Plus, LayoutGrid, List } from "lucide-react";
import { Panel } from "@/components/ui/panel";
import { templates, workflows as initialWorkflows } from "@/lib/workflows-data";
import type { Workflow } from "@/lib/workflows-data";
import { aiPolicies } from "@/lib/workflows-data";
import { WorkflowHeroMetrics } from "@/components/workflows/hero-metrics";
import { TemplateShelf } from "@/components/workflows/template-shelf";
import { ActiveWorkflowsGrid } from "@/components/workflows/active-workflows";
import { CadenceEditor } from "@/components/workflows/cadence-editor";
import { AIPoliciesView } from "@/components/workflows/ai-policies";
import { NewWorkflowDialog } from "@/components/workflows/new-workflow-dialog";

export const Route = createFileRoute("/workflows")({
  head: () => ({
    meta: [
      { title: "Workflows — Drive Command" },
      {
        name: "description",
        content: "Activate proven dealership playbooks, manage AI handoff, and prove time saved.",
      },
    ],
  }),
  component: WorkflowsPage,
});

const tabs = ["Cadences", "Triggers", "AI Policies"] as const;
type Tab = (typeof tabs)[number];

function WorkflowsPage() {
  const [tab, setTab] = useState<Tab>("Cadences");
  const [search, setSearch] = useState("");
  const [list, setList] = useState<Workflow[]>(initialWorkflows);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [category, setCategory] = useState<string>("All");

  const categories = useMemo(() => {
    const kind = tab === "Cadences" ? "cadence" : tab === "Triggers" ? "trigger" : null;
    const set = new Set<string>();
    list.forEach((w) => {
      if (!kind || w.kind === kind) set.add(w.category);
    });
    return ["All", ...Array.from(set)];
  }, [list, tab]);

  const filteredWorkflows = useMemo(() => {
    const kind = tab === "Cadences" ? "cadence" : tab === "Triggers" ? "trigger" : null;
    return list.filter((w) => {
      if (kind && w.kind !== kind) return false;
      if (category !== "All" && w.category !== category) return false;
      if (!search) return true;
      const q = search.toLowerCase();
      return w.name.toLowerCase().includes(q) || w.description.toLowerCase().includes(q);
    });
  }, [list, tab, search, category]);

  const editing = useMemo(() => list.find((w) => w.id === editingId) ?? null, [list, editingId]);

  const onActivateTemplate = (id: string) => {
    const t = templates.find((x) => x.id === id);
    if (!t) return;
    const newWf: Workflow = {
      id: `wf-${Date.now()}`,
      name: t.name,
      description: t.description,
      kind: "cadence",
      status: "active",
      category: t.category,
      enrolled: 0,
      replyLift: t.replyLift,
      apptLift: t.apptLift,
      timeSavedHrs: 0,
      lastRun: "Just activated",
      steps: t.preview,
    };
    setList((s) => [newWf, ...s]);
    toast.success(`${t.name} activated`, {
      description: "Assistant will start enrolling matching leads now.",
    });
    confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 }, scalar: 0.85 });
  };

  const onPreviewTemplate = (id: string) => {
    const t = templates.find((x) => x.id === id);
    if (!t) return;
    const previewWf: Workflow = {
      id: `preview-${t.id}`,
      name: t.name,
      description: t.description,
      kind: "cadence",
      status: "draft",
      category: t.category,
      enrolled: 0,
      replyLift: t.replyLift,
      apptLift: t.apptLift,
      timeSavedHrs: 0,
      lastRun: "Preview",
      steps: t.preview,
    };
    setList((s) => (s.some((w) => w.id === previewWf.id) ? s : [...s, previewWf]));
    setEditingId(previewWf.id);
  };

  const onToggle = (id: string) => {
    setList((s) =>
      s.map((w) =>
        w.id === id ? { ...w, status: w.status === "active" ? "paused" : "active" } : w,
      ),
    );
    const w = list.find((x) => x.id === id);
    toast.success(w?.status === "active" ? "Workflow paused" : "Workflow activated");
  };

  return (
    <main className="mx-auto max-w-[1400px] px-6 py-8">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            <span className="ai-dot" aria-hidden /> Workflows · dealership playbooks & AI control
          </div>
          <h1 className="mt-1 text-[26px] font-semibold tracking-tight text-foreground">
            Workflows
            <span className="ml-2 text-[14px] font-medium text-muted-foreground">
              activate, automate, control
            </span>
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search workflows"
              className="w-64 rounded-lg border border-border bg-card py-1.5 pl-8 pr-3 text-[12.5px] text-foreground placeholder:text-muted-foreground focus:border-ai/40 focus:outline-none focus:ring-1 focus:ring-ai/30"
            />
          </div>
          <button
            onClick={() => setNewOpen(true)}
            className="flex items-center gap-1 rounded-lg bg-foreground px-2.5 py-1.5 text-[12px] font-semibold text-background shadow-soft transition-opacity hover:opacity-90"
          >
            <Plus className="h-3 w-3" /> New workflow
          </button>
        </div>
      </div>

      <WorkflowHeroMetrics />

      {/* Unified tab + filter + view row */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-0.5 rounded-lg border border-border bg-card p-0.5">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors ${
                tab === t
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        {tab !== "AI Policies" && (
          <>
            <span className="h-4 w-px bg-border" aria-hidden />
            <div className="flex flex-wrap items-center gap-1">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                    category === c
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="ml-auto flex items-center gap-0.5 rounded-lg border border-border bg-card p-0.5">
              <button
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                  viewMode === "grid"
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                aria-label="List view"
                className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                  viewMode === "list"
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </>
        )}
      </div>

      <AnimatePresence mode="wait">
        {tab === "Cadences" && (
          <motion.div
            key="cadences"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="mt-5 space-y-6"
          >
            <div>
              <div className="mb-2 flex items-center justify-between px-1">
                <h2 className="text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  Active workflows{" "}
                  <span className="ml-1 rounded-full bg-muted px-1.5 py-px text-2xs font-semibold tabular text-muted-foreground">
                    {filteredWorkflows.length}
                  </span>
                </h2>
                <span className="text-[11px] text-muted-foreground">Live in your dealership</span>
              </div>
              <ActiveWorkflowsGrid
                workflows={filteredWorkflows}
                onSelect={setEditingId}
                onToggle={onToggle}
                horizontal={viewMode === "grid"}
                view={viewMode}
              />
            </div>
            <TemplateShelf
              templates={templates}
              onPreview={onPreviewTemplate}
              onActivate={onActivateTemplate}
            />
          </motion.div>
        )}

        {tab === "Triggers" && (
          <motion.div
            key="triggers"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="mt-5"
          >
            <div>
              <div className="mb-2 flex items-center justify-between px-1">
                <h2 className="text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  Triggers{" "}
                  <span className="ml-1 rounded-full bg-muted px-1.5 py-px text-2xs font-semibold tabular text-muted-foreground">
                    {filteredWorkflows.length}
                  </span>
                </h2>
              </div>
              <ActiveWorkflowsGrid
                workflows={filteredWorkflows}
                onSelect={setEditingId}
                onToggle={onToggle}
                view={viewMode}
              />
            </div>
          </motion.div>
        )}

        {tab === "AI Policies" && (
          <motion.div
            key="policies"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="mt-5"
          >
            <AIPoliciesView policies={aiPolicies} />
          </motion.div>
        )}
      </AnimatePresence>

      <CadenceEditor workflow={editing} onClose={() => setEditingId(null)} />
      <NewWorkflowDialog open={newOpen} onClose={() => setNewOpen(false)} />
    </main>
  );
}
