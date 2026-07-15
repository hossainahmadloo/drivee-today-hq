import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/coming-soon";

export const Route = createFileRoute("/admin")({
  component: () => (
    <ComingSoon title="Admin" description="Team, integrations, and dealership settings." />
  ),
});
