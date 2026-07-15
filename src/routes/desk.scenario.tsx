import { createFileRoute } from "@tanstack/react-router";
import { ScenarioBuilder } from "@/components/desk/scenario-builder";

export const Route = createFileRoute("/desk/scenario")({
  component: ScenarioBuilder,
});
