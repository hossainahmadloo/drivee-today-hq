import { useState } from "react";
import { Phone, AlertTriangle, ChevronDown, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { mockCustomers, type Customer } from "@/lib/review-max-data";
import { cn } from "@/lib/utils";

interface Props {
  onSelectCustomer: (customer: Customer) => void;
}

export function ActionQueue({ onSelectCustomer }: Props) {
  const [open, setOpen] = useState(true);
  const atRisk = mockCustomers.filter((c) => c.status === "at-risk");

  if (atRisk.length === 0) return null;

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <div className="overflow-hidden rounded-xl border border-destructive/20 bg-destructive/[0.03]">
        <CollapsibleTrigger className="flex w-full items-center justify-between gap-2 px-4 py-2 text-left hover:bg-destructive/[0.05]">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-3.5 w-3.5 text-destructive" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-destructive">
              Action Queue
            </span>
            <span className="text-xs font-medium text-destructive/80">
              {atRisk.length} need attention
            </span>
          </div>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-destructive/70 transition-transform",
              open && "rotate-180",
            )}
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <ul className="divide-y divide-destructive/10 border-t border-destructive/10">
            {atRisk.map((c) => (
              <li
                key={c.id}
                className="flex items-center gap-3 px-4 py-2 hover:bg-destructive/[0.05]"
              >
                <button
                  onClick={() => onSelectCustomer(c)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex items-center gap-2">
                    <span className="truncate text-xs font-semibold text-foreground">
                      {c.name}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      · {c.vehicle}
                    </span>
                  </div>
                </button>
                <div className="flex shrink-0 items-center gap-1 text-xs tabular-nums">
                  <Star className="h-3 w-3 fill-destructive text-destructive" />
                  <span className="font-semibold text-destructive">
                    {c.sentimentScore ?? "—"}
                  </span>
                  <span className="text-muted-foreground">/5</span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 shrink-0 border-destructive/30 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectCustomer(c);
                  }}
                >
                  <Phone className="mr-1 h-3 w-3" />
                  Call Now
                </Button>
              </li>
            ))}
          </ul>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
