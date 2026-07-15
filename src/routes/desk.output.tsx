import { createFileRoute } from "@tanstack/react-router";
import { DealOutput } from "@/components/desk/deal-output";

export const Route = createFileRoute("/desk/output")({
  component: DealOutput,
});
