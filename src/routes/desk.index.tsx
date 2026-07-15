import { createFileRoute } from "@tanstack/react-router";
import { DealInbox } from "@/components/desk/deal-inbox";

export const Route = createFileRoute("/desk/")({
  component: DealInbox,
});
