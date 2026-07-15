import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { X, UserPlus, Trash2, Search } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { repList } from "@/lib/leads-data";

export function BulkActionBar({
  count,
  total,
  onClear,
  onSelectAll,
}: {
  count: number;
  total: number;
  onClear: () => void;
  onSelectAll: () => void;
}) {
  const [assignOpen, setAssignOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filteredReps = useMemo(
    () => repList.filter((r) => r.toLowerCase().includes(query.toLowerCase())),
    [query],
  );

  const handleAssign = (rep: string) => {
    setAssignOpen(false);
    setQuery("");
    toast.success(`${count} lead${count > 1 ? "s" : ""} assigned`, {
      description: `Routed to ${rep}`,
      action: { label: "Undo", onClick: () => toast("Assignment reverted") },
    });
    onClear();
  };

  const handleArchive = () => {
    setArchiveOpen(false);
    toast(`${count} lead${count > 1 ? "s" : ""} archived`, {
      action: { label: "Undo", onClick: () => toast("Restored") },
    });
    onClear();
  };

  return (
    <>
      <AnimatePresence>
        {count > 0 && (
          <motion.div
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none fixed inset-x-2 bottom-2 z-40 flex justify-center sm:inset-x-0 sm:bottom-6 sm:px-4"
          >
            <div className="pointer-events-auto flex w-full max-w-full flex-wrap items-center gap-1 rounded-2xl border border-border bg-card/95 px-2 py-1.5 shadow-elevated backdrop-blur-md sm:w-auto sm:flex-nowrap">
              <div className="flex items-center gap-2 px-2">
                <span className="flex h-6 min-w-[24px] items-center justify-center rounded-md bg-foreground px-1.5 text-[11px] font-semibold text-background">
                  {count}
                </span>
                <span className="text-[12px] font-medium text-foreground">selected</span>
                {count < total && (
                  <button
                    onClick={onSelectAll}
                    className="text-[11.5px] font-medium text-muted-foreground hover:text-foreground"
                  >
                    Select all {total}
                  </button>
                )}
              </div>

              <span className="mx-1 h-5 w-px bg-border" />

              <Popover
                open={assignOpen}
                onOpenChange={(o) => {
                  setAssignOpen(o);
                  if (!o) setQuery("");
                }}
              >
                <PopoverTrigger asChild>
                  <button className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11.5px] font-medium text-foreground transition-colors hover:bg-muted">
                    <UserPlus className="h-3.5 w-3.5" />
                    Assign
                  </button>
                </PopoverTrigger>
                <PopoverContent side="top" align="center" sideOffset={8} className="w-72 p-2">
                  <div className="relative mb-2">
                    <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                    <input
                      autoFocus
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search team member"
                      className="h-8 w-full rounded-md border border-border bg-background pl-7 pr-2 text-[12.5px] outline-none focus:border-foreground/40"
                    />
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {filteredReps.length === 0 ? (
                      <div className="px-2 py-4 text-center text-[12px] text-muted-foreground">
                        No team member found
                      </div>
                    ) : (
                      filteredReps.map((r) => (
                        <button
                          key={r}
                          onClick={() => handleAssign(r)}
                          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12.5px] text-foreground transition-colors hover:bg-accent"
                        >
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-[10px] font-semibold text-foreground">
                            {r
                              .split(" ")
                              .map((p) => p[0])
                              .join("")
                              .slice(0, 2)}
                          </span>
                          <span className="truncate">{r}</span>
                        </button>
                      ))
                    )}
                  </div>
                </PopoverContent>
              </Popover>

              <button
                onClick={() => setArchiveOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11.5px] font-medium text-destructive transition-colors hover:bg-destructive/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Archive
              </button>

              <span className="mx-1 h-5 w-px bg-border" />

              <button
                onClick={onClear}
                aria-label="Clear selection"
                className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AlertDialog open={archiveOpen} onOpenChange={setArchiveOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Archive {count} lead{count > 1 ? "s" : ""}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Archived leads will be removed from your active pipeline. You can restore them from
              the Archived view.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleArchive}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Archive
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
