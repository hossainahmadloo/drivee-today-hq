import type { Lead2Conv } from "../lead-queue";
import { getLeadScore } from "../lead-score";
import { AppointmentsCard } from "./appointments-card";
import { LeadScoreCard } from "./lead-score-card";
import { VehiclesOfInterestCard } from "./vehicles-of-interest-card";

interface ContextRailProps {
  lead: Lead2Conv;
}

export function ContextRail({ lead }: ContextRailProps) {
  const score = getLeadScore(lead.id);
  return (
    <aside className="hidden w-[280px] shrink-0 flex-col gap-3 overflow-y-auto bg-background p-4 md:flex">
      <LeadScoreCard score={score.score} />
      <VehiclesOfInterestCard lead={lead} />
      <AppointmentsCard lead={lead} />
    </aside>
  );
}
