import { motion } from "framer-motion";
import { TrendingUp, AlertTriangle, ArrowUpRight } from "lucide-react";
import { Panel, PanelCard } from "@/components/ui/panel";
import { topWins, topRisks } from "@/lib/insights-data";

type Item = { title: string; detail: string };

function Column({ kind, items }: { kind: "win" | "risk"; items: Item[] }) {
  const isWin = kind === "win";
  const Icon = isWin ? TrendingUp : AlertTriangle;
  const tone = isWin ? "text-success" : "text-warning";
  const dot = isWin ? "bg-success" : "bg-warning";

  return (
    <Panel
      title={isWin ? "Top wins" : "Top risks"}
      count={items.length}
      icon={<Icon className={`h-3.5 w-3.5 ${tone}`} />}
      action={
        <button className="flex items-center gap-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground">
          See all <ArrowUpRight className="h-3 w-3" />
        </button>
      }
    >
      <PanelCard>
        <ul className="divide-y divide-border/60">
          {items.map((w, i) => (
            <motion.li
              key={w.title}
              initial={{ opacity: 0, x: isWin ? -4 : 4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.05 + i * 0.05 }}
              className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0"
            >
              <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-medium leading-snug text-foreground">
                  {w.title}
                </div>
                <div className="mt-0.5 text-[11.5px] text-muted-foreground">{w.detail}</div>
              </div>
            </motion.li>
          ))}
        </ul>
      </PanelCard>
    </Panel>
  );
}

export function WinsRisks() {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <Column kind="win" items={topWins} />
      <Column kind="risk" items={topRisks} />
    </div>
  );
}
