import { useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Rule = { id: string; title: string; description: string; created: string };

const INITIAL: Rule[] = [
  {
    id: "r1",
    title: "Weekend follow-up cadence",
    description:
      "If a lead inquires Saturday after 5pm, wait until Monday 9am before the first reply to avoid double-messaging.",
    created: "Apr 30, 2026",
  },
  {
    id: "r2",
    title: "Trade-in valuation handoff",
    description:
      "Never quote a specific trade-in dollar amount. Hand off to the sales manager for any trade-in valuation request.",
    created: "Mar 22, 2026",
  },
  {
    id: "r3",
    title: "VIP returning customer",
    description:
      "For any contact whose phone matches an existing customer record, lead with a personal greeting and skip the standard intro.",
    created: "Feb 23, 2026",
  },
];

export function SpecialRulesPage() {
  const [rules, setRules] = useState<Rule[]>(INITIAL);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [editing, setEditing] = useState<Rule | null>(null);

  const add = () => {
    if (!title.trim()) return;
    const today = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    setRules((r) => [
      { id: `r${Date.now()}`, title: title.trim(), description: desc.trim(), created: today },
      ...r,
    ]);
    setTitle("");
    setDesc("");
    toast.success("Rule added");
  };

  const remove = (id: string) => {
    setRules((r) => r.filter((x) => x.id !== id));
    toast.success("Rule deleted");
  };

  const saveEdit = () => {
    if (!editing) return;
    setRules((r) => r.map((x) => (x.id === editing.id ? editing : x)));
    setEditing(null);
    toast.success("Rule updated");
  };

  return (
    <div>
      <header className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Special Rules</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Response behavior, exceptions, and edge cases for Sofia.
        </p>
      </header>

      {/* Warning */}
      <div className="mb-6 rounded-xl border border-warning/30 bg-warning/10 p-4">
        <div className="flex gap-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <ul className="space-y-1.5 text-[12.5px] leading-relaxed text-warning/90">
            <li>Do not repeat information already provided in Technical Questions.</li>
            <li>
              Technical Questions are the main source for Sofia. Use Special Rules only for response
              behavior, exceptions, or cases not covered elsewhere.
            </li>
            <li>
              Avoid contradictory special rules — make sure they are consistent with Technical
              Questions.
            </li>
          </ul>
        </div>
      </div>

      {/* Add new rule */}
      <Panel title="Add New Rule" icon={<Plus className="h-3.5 w-3.5 text-ai" />} className="mb-6">
        <PanelCard>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="rule-title">Title</Label>
              <Input
                id="rule-title"
                placeholder="Enter title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rule-desc">Description</Label>
              <Textarea
                id="rule-desc"
                placeholder="Enter description"
                rows={4}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                onClick={() => {
                  setTitle("");
                  setDesc("");
                }}
              >
                Cancel
              </Button>
              <Button
                className="bg-ai text-ai-foreground hover:bg-ai/90"
                disabled={!title.trim()}
                onClick={add}
              >
                Add Rule
              </Button>
            </div>
          </div>
        </PanelCard>
      </Panel>

      {/* Rules list */}
      <div className="space-y-3">
        {rules.map((r) => (
          <div
            key={r.id}
            className="flex items-start justify-between gap-4 rounded-xl border border-border bg-card p-4 shadow-soft"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h4 className="text-[14px] font-semibold text-foreground">{r.title}</h4>
                <StatusBadge tone="warning">Pending</StatusBadge>
              </div>
              <p className="mt-1 text-[12.5px] text-foreground/85">{r.description}</p>
              <div className="mt-2 text-[11.5px] text-muted-foreground">
                Created at: {r.created}
              </div>
            </div>
            <div className="flex shrink-0 gap-1.5">
              <button
                type="button"
                onClick={() => setEditing(r)}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card hover:bg-muted"
              >
                <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card hover:bg-muted">
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this rule?</AlertDialogTitle>
                    <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => remove(r.id)}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        ))}
      </div>

      {/* Edit dialog */}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Rule</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  rows={4}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button className="bg-ai text-ai-foreground hover:bg-ai/90" onClick={saveEdit}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
