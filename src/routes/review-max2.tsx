import { createFileRoute } from "@tanstack/react-router";
import { ReviewMaxWorkspace } from "@/components/review-max2/ReviewMaxWorkspace";

export const Route = createFileRoute("/review-max2")({
  head: () => ({
    meta: [
      { title: "Review Max 2 — Drivee AI" },
      {
        name: "description",
        content:
          "Post-sale customer success v2: pulse stats, at-risk action queue, and review pipeline.",
      },
    ],
  }),
  component: ReviewMaxWorkspace,
});
