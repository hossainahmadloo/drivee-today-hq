import { createFileRoute } from "@tanstack/react-router";
import { PreDeskBrief } from "@/components/desk/pre-desk-brief";

export const Route = createFileRoute("/desk/brief")({
  component: PreDeskBrief,
});
