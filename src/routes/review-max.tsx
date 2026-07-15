import { createFileRoute } from "@tanstack/react-router";
import { ReviewMaxWorkspace } from "@/components/review-max/ReviewMaxWorkspace";

export const Route = createFileRoute("/review-max")({
  head: () => ({
    meta: [
      { title: "Review Max — Drivee AI" },
      {
        name: "description",
        content:
          "Post-sale customer success: pulse stats, at-risk action queue, and review pipeline.",
      },
      { property: "og:title", content: "Review Max — Drivee AI" },
      {
        property: "og:description",
        content:
          "Turn every sold car into a 5-star review with Drivee's post-sale success workspace.",
      },
    ],
  }),
  component: ReviewMaxWorkspace,
});
