import { createFileRoute } from "@tanstack/react-router";
import { InventoryTable } from "@/components/cartelligent/InventoryTable";

export const Route = createFileRoute("/cartelligent")({
  head: () => ({
    meta: [
      { title: "Cartelligent — Intelligent Inventory" },
      {
        name: "description",
        content: "Cartelligent: an intelligent inventory management dashboard for car dealerships.",
      },
      { property: "og:title", content: "Cartelligent — Intelligent Inventory" },
      {
        property: "og:description",
        content: "Calm, modern inventory intelligence for dealerships.",
      },
    ],
  }),
  component: CartelligentPage,
});

function CartelligentPage() {
  return (
    <div className="min-h-[calc(100dvh-0px)] w-full bg-background text-foreground">
      <main className="px-8 py-10">
        <div className="mx-auto max-w-7xl">
          <InventoryTable dealerName="Sunset Auto Group" />
        </div>
      </main>
    </div>
  );
}
