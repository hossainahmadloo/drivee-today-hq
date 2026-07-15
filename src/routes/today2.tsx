import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ChatSurface, type ChatCommand } from "@/components/today2/ChatSurface";
import { PriorityQueue2, type QueueFilter } from "@/components/today2/PriorityQueue2";
import { UpNext } from "@/components/today2/UpNext";

export const Route = createFileRoute("/today2")({
  head: () => ({
    meta: [
      { title: "Today — Drivee AI" },
      {
        name: "description",
        content: "AI briefing, ranked priority queue, and today's appointments — one calm surface.",
      },
    ],
  }),
  component: Today2Page,
});

function Today2Page() {
  const [filter, setFilter] = useState<QueueFilter>("all");
  const [annotateTopId, setAnnotateTopId] = useState<string | null>(null);

  const handleCommand = (cmd: ChatCommand) => {
    if (cmd.type === "filter-hot") {
      setFilter("hot");
      toast("Filtered to hot overnight leads", {
        action: { label: "Clear filter", onClick: () => setFilter("all") },
      });
    } else if (cmd.type === "drafts") {
      setFilter("overdue");
      toast("Showing drafts ready to send");
    } else if (cmd.type === "explain-top") {
      setAnnotateTopId("TOP");
      toast("Drivee annotated the top lead");
    } else if (cmd.type === "plan") {
      toast("Afternoon plan drafted — added to your thread");
    } else {
      toast("Drivee is thinking… try a more specific command");
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-6 pt-6 pb-12">
      <ChatSurface onCommand={handleCommand} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <PriorityQueue2 filter={filter} setFilter={setFilter} annotateTopId={annotateTopId} />
        </div>
        <div className="lg:col-span-4">
          <UpNext />
        </div>
      </div>
    </main>
  );
}
