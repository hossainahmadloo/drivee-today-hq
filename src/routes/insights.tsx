import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Building2, Calendar, ChevronDown, Share2 } from "lucide-react";
import { briefMeta } from "@/lib/insights-data";
import { BriefBanner } from "@/components/insights/brief-banner";
import { ActionsStrip } from "@/components/insights/actions-strip";
import { WinsRisks } from "@/components/insights/wins-risks";
import { StoreHealthCard } from "@/components/insights/store-health";
import { AnomalyAlerts } from "@/components/insights/anomaly-alerts";
import { TabOverview } from "@/components/insights/tab-overview";
import { TabSourceRoi } from "@/components/insights/tab-source-roi";
import { TabTeam } from "@/components/insights/tab-team";
import { TabFunnel } from "@/components/insights/tab-funnel";
import { TabWorkflows } from "@/components/insights/tab-workflows";
import { TabAiImpact } from "@/components/insights/tab-ai-impact";

export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { title: "Insights · Drivee AI" },
      {
        name: "description",
        content:
          "Executive briefings, source ROI, team performance, and AI impact for your dealership — synthesized weekly.",
      },
    ],
  }),
  component: InsightsPage,
});

const tabs = ["Overview", "Source ROI", "Team", "Funnel", "Workflows", "AI Impact"] as const;
type Tab = (typeof tabs)[number];

function InsightsPage() {
  const [tab, setTab] = useState<Tab>("Overview");
  const [range, setRange] = useState("This week");

  return (
    <main className="mx-auto max-w-[1400px] px-6 py-8">
      {/* Page header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            <Building2 className="h-3 w-3" /> Insights · {briefMeta.storeName}
          </div>
          <h1 className="mt-1 text-[26px] font-semibold tracking-tight text-foreground">
            Insights
            <span className="ml-2 text-[14px] font-medium text-muted-foreground">
              how your store is doing, and why
            </span>
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-muted">
            <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
            All stores (1)
            <ChevronDown className="h-3 w-3 opacity-60" />
          </button>
          <button
            onClick={() => {
              const next = ["This week", "Last week", "Month to date", "Last 30 days", "Quarter"];
              setRange((r) => next[(next.indexOf(r) + 1) % next.length]);
            }}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
            {range}
            <ChevronDown className="h-3 w-3 opacity-60" />
          </button>
          <button className="flex items-center gap-1.5 rounded-lg bg-foreground px-2.5 py-1.5 text-[12px] font-semibold text-background shadow-soft transition-opacity hover:opacity-90">
            <Share2 className="h-3.5 w-3.5" /> Share brief
          </button>
        </div>
      </div>

      <div className="space-y-5">
        <BriefBanner />
        <ActionsStrip />
        <WinsRisks />
        <StoreHealthCard />
        <AnomalyAlerts />
      </div>

      {/* Section tabs */}
      <div className="mt-8 flex items-center gap-0.5 overflow-x-auto rounded-lg border border-border bg-card p-0.5 w-fit">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors ${
              tab === t ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="mt-5"
        >
          {tab === "Overview" && <TabOverview />}
          {tab === "Source ROI" && <TabSourceRoi />}
          {tab === "Team" && <TabTeam />}
          {tab === "Funnel" && <TabFunnel />}
          {tab === "Workflows" && <TabWorkflows />}
          {tab === "AI Impact" && <TabAiImpact />}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
