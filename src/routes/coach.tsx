import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useRole } from "@/components/role-context";
import { RepCoachView } from "@/components/coach/rep-view";
import { ManagerCoachView } from "@/components/coach/manager-view";

export const Route = createFileRoute("/coach")({
  head: () => ({
    meta: [
      { title: "Coach · Drivee" },
      {
        name: "description",
        content:
          "Personal growth for reps and an intelligent coaching console for managers — built from real dealership conversations.",
      },
    ],
  }),
  component: CoachPage,
});

function CoachPage() {
  const { role } = useRole();
  const isManager = role === "manager" || role === "owner";

  return (
    <main className="mx-auto max-w-[1400px] px-6 py-8">
      <div className="mb-7 flex items-end justify-between">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight md:text-[24px]">Coach</h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {isManager
              ? "What to celebrate, what to coach, and how to prep your 1:1s."
              : "Your growth space — built from your real conversations this week."}
          </p>
        </div>
        <span className="hidden items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-muted-foreground md:inline-flex">
          <span className="ai-dot" /> Live coaching from your activity
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={isManager ? "mgr" : "rep"}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        >
          {isManager ? <ManagerCoachView /> : <RepCoachView />}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
