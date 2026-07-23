import { useState } from "react";
import { Star } from "lucide-react";
import { PulseStats } from "@/components/review-max2/PulseStats";
import { KanbanBoard } from "@/components/review-max2/KanbanBoard";
import { ActionQueue } from "@/components/review-max2/ActionQueue";
import { CustomerDetailDrawer } from "@/components/review-max2/CustomerDetailDrawer";
import { LiveReviews } from "@/components/review-max2/LiveReviews";
import type { Customer } from "@/lib/review-max-data";

export function ReviewMaxWorkspace() {
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleSelectCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setDrawerOpen(true);
  };

  return (
    <main className="mx-auto max-w-[1600px] px-6 py-6">
      <div className="flex h-[calc(100vh-3.5rem)] flex-col">
      <header className="mb-4 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Star className="h-4 w-4" />
        </div>
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-foreground leading-none">
            Review Max
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Post-sale success — turn every sale into a 5-star review.
          </p>
        </div>
        <span className="ml-auto text-sm text-muted-foreground tabular-nums">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </span>
      </header>

      <div className="mb-3 flex flex-col gap-2">
        <PulseStats />
        <ActionQueue onSelectCustomer={handleSelectCustomer} />
      </div>
      <KanbanBoard onSelectCustomer={handleSelectCustomer} />
      </div>
      <div className="mt-6">
        <LiveReviews />
      </div>

      <CustomerDetailDrawer
        customer={selectedCustomer}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </main>
  );
}
