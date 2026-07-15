import { createFileRoute } from "@tanstack/react-router";
import { LenderMatch } from "@/components/desk/lender-match";

export const Route = createFileRoute("/desk/lender")({
  component: LenderMatch,
});
