import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Sparkles, ChevronRight, MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAskDriveeEntry } from "./use-ask-drivee-entry";

export function AskDriveePill() {
  const { state, setState } = useAskDriveeEntry();
  if (state !== "pill") return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2, delay: 0.1 }}
      className="flex items-center gap-1"
    >
      <Link
        to="/today3"
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-purple-200/50 bg-purple-50 px-3 py-1.5 transition-colors hover:bg-purple-100 dark:border-purple-800/40 dark:bg-purple-950/40 dark:hover:bg-purple-900/50"
      >
        <Sparkles size={14} className="text-purple-600 dark:text-purple-400" />
        <span className="text-xs font-medium text-purple-900 dark:text-purple-100">Ask Drivee</span>
        <ChevronRight size={12} className="ml-0.5 text-purple-500 dark:text-purple-400" />
      </Link>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Ask Drivee options"
          className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-accent"
        >
          <MoreHorizontal size={14} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setState("hidden")}>
            Don't show this again
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </motion.div>
  );
}
