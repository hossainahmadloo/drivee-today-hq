import { useState } from "react";
import { toast } from "sonner";
import { Calendar, Facebook, Pencil, Plus, Trash2, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { TranslateBody } from "./translate";
import { SettingsSaveBar } from "../save-bar";

type FbStatus = "connected" | "under-review";
type FbAccount = {
  id: string;
  accountName: string;
  facebookUsername: string;
  description: string;
  status: FbStatus;
  createdAt: string;
};

const SEED: FbAccount[] = [
  {
    id: "fb_1",
    accountName: "Sammy Lammay",
    facebookUsername: "sammy.lammay",
    description: "Primary sales account",
    status: "connected",
    createdAt: "Nov 26, 2025",
  },
  {
    id: "fb_2",
    accountName: "Andrew Norton",
    facebookUsername: "andrew.norton.sales",
    description: "Service & after-sale outreach",
    status: "under-review",
    createdAt: "Dec 15, 2025",
  },
  {
    id: "fb_3",
    accountName: "Drivee Test Account",
    facebookUsername: "drivee.test",
    description: "Sandbox account for QA",
    status: "connected",
    createdAt: "Feb 3, 2026",
  },
];

function formatToday() {
  const d = new Date();
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

type FormState = {
  accountName: string;
  facebookUsername: string;
  facebookPassword: string;
  twoFa: string;
  pin: string;
  description: string;
};

const EMPTY_FORM: FormState = {
  accountName: "",
  facebookUsername: "",
  facebookPassword: "",
  twoFa: "",
  pin: "",
  description: "",
};

function Req() {
  return <span className="text-destructive">*</span>;
}

export function ChannelsPage() {
  const [accounts, setAccounts] = useState<FbAccount[]>(SEED);
  const [page, setPage] = useState<{ pageName: string | null; enabled: boolean }>({
    pageName: "S & R Auto Sales",
    enabled: true,
  });

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [confirmPageDisconnect, setConfirmPageDisconnect] = useState(false);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  };

  const openEdit = (a: FbAccount) => {
    setEditingId(a.id);
    setForm({
      accountName: a.accountName,
      facebookUsername: a.facebookUsername,
      facebookPassword: "",
      twoFa: "",
      pin: "",
      description: a.description === "—" ? "" : a.description,
    });
    setOpen(true);
  };

  const canSave =
    form.accountName.trim() &&
    form.facebookUsername.trim() &&
    form.facebookPassword.trim() &&
    // description considered required per spec wording ("the four required fields")
    // The four required: name, username, password, description
    form.description.trim();

  const save = () => {
    if (editingId) {
      setAccounts((arr) =>
        arr.map((a) =>
          a.id === editingId
            ? {
                ...a,
                accountName: form.accountName.trim(),
                facebookUsername: form.facebookUsername.trim(),
                description: form.description.trim() || "—",
              }
            : a,
        ),
      );
      toast.success("Account updated");
    } else {
      const id = `fb_${Date.now()}`;
      setAccounts((arr) => [
        ...arr,
        {
          id,
          accountName: form.accountName.trim(),
          facebookUsername: form.facebookUsername.trim(),
          description: form.description.trim() || "—",
          status: "under-review",
          createdAt: formatToday(),
        },
      ]);
      toast.success("Account added · pending review");
    }
    setOpen(false);
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const confirmDelete = () => {
    if (!deleteId) return;
    setAccounts((arr) => arr.filter((a) => a.id !== deleteId));
    setDeleteId(null);
    toast.success("Account disconnected");
  };

  return (
    <div>
      <header className="mb-8">
        <h2 className="text-[22px] font-semibold tracking-tight text-foreground">Channels</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Connect the accounts and languages Drivee uses to talk to customers.
        </p>
      </header>

      <div className="space-y-6">
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
          {/* LEFT: Accounts list */}
          <Panel title="Facebook Accounts" count={accounts.length} className="lg:col-span-2">
            <p className="px-1 text-sm text-muted-foreground">
              Connect your Facebook accounts so Drivee can respond through Messenger.
            </p>

            {accounts.map((a) => (
              <PanelCard key={a.id} className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <div className="text-[14px] font-semibold text-foreground">{a.accountName}</div>
                    {a.status === "connected" ? (
                      <StatusBadge tone="positive">Connected</StatusBadge>
                    ) : (
                      <StatusBadge tone="warning">Under Review</StatusBadge>
                    )}
                  </div>
                  <div className="mt-0.5 text-[12.5px] text-foreground/80">{a.description}</div>
                  <div className="mt-3 flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                        Created
                      </div>
                      <div className="text-[12.5px] text-foreground">{a.createdAt}</div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(a)}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card hover:bg-muted"
                    aria-label="Edit account"
                  >
                    <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(a.id)}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card hover:bg-muted"
                    aria-label="Delete account"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </button>
                </div>
              </PanelCard>
            ))}

            <Button variant="outline" className="w-full" onClick={openAdd}>
              <Plus className="mr-1.5 h-4 w-4" />
              Add Facebook Account
            </Button>
          </Panel>

          {/* RIGHT: Page sidebar */}
          <Panel
            title="Facebook"
            icon={<Facebook className="h-3.5 w-3.5 text-ai" />}
            action={
              <div className="flex items-center gap-2">
                <span className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                  Enabled
                </span>
                <Switch
                  checked={page.enabled}
                  onCheckedChange={(v) => setPage((p) => ({ ...p, enabled: !!v }))}
                  className="data-[state=checked]:bg-ai"
                />
              </div>
            }
            className="sticky self-start lg:top-4"
          >
            <PanelCard padding="sm" className={`text-[12.5px] ${page.enabled ? "" : "opacity-60"}`}>
              {page.pageName ? (
                <>
                  <div className="flex items-center gap-2">
                    <User className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="font-medium text-foreground">{page.pageName}</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2 w-full border-destructive/20 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => setConfirmPageDisconnect(true)}
                  >
                    Disconnect Page
                  </Button>
                </>
              ) : (
                <div className="text-[12px] italic text-muted-foreground">
                  No page connected — connect via an account below
                </div>
              )}
            </PanelCard>
          </Panel>
        </div>

        <Panel title="Translate">
          <p className="px-1 text-sm text-muted-foreground">
            Configure automatic translation for customer messages and responses.
          </p>
          <TranslateBody />
        </Panel>
      </div>

      <SettingsSaveBar onSave={() => toast.success("Changes saved")} />

      {/* Connect / Edit dialog */}
      <Dialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) {
            setForm(EMPTY_FORM);
            setEditingId(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-[560px]">
          <DialogHeader className="flex flex-row items-center justify-between space-y-0">
            <DialogTitle>
              {editingId ? "Edit Facebook Account" : "Add Facebook Account"}
            </DialogTitle>
            <DialogClose className="flex size-8 items-center justify-center rounded-md hover:bg-muted">
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </DialogClose>
          </DialogHeader>
          <Separator />
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="fb-name">
                Account Name <Req />
              </Label>
              <Input
                id="fb-name"
                placeholder="Enter account name"
                value={form.accountName}
                onChange={(e) => setForm((f) => ({ ...f, accountName: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fb-username">
                Facebook Username <Req />
              </Label>
              <Input
                id="fb-username"
                placeholder="Enter Facebook username"
                value={form.facebookUsername}
                onChange={(e) => setForm((f) => ({ ...f, facebookUsername: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fb-password">
                Facebook Password <Req />
              </Label>
              <Input
                id="fb-password"
                type="password"
                placeholder="Enter Facebook password"
                value={form.facebookPassword}
                onChange={(e) => setForm((f) => ({ ...f, facebookPassword: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fb-2fa">Two-Factor Authentication Key</Label>
              <Input
                id="fb-2fa"
                placeholder="Enter two-factor authentication key"
                value={form.twoFa}
                onChange={(e) => setForm((f) => ({ ...f, twoFa: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fb-pin">Messenger PIN</Label>
              <Input
                id="fb-pin"
                placeholder="Enter Messenger PIN"
                value={form.pin}
                onChange={(e) => setForm((f) => ({ ...f, pin: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fb-desc">
                Description <Req />
              </Label>
              <Textarea
                id="fb-desc"
                rows={3}
                placeholder="Write a brief description for your account"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter className="gap-2 sm:justify-end">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              className="bg-ai text-ai-foreground hover:bg-ai/90"
              disabled={!canSave}
              onClick={save}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete account confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Disconnect this Facebook account?</AlertDialogTitle>
            <AlertDialogDescription>
              Drivee will stop replying through this account. You can reconnect it later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Disconnect Page confirm */}
      <AlertDialog open={confirmPageDisconnect} onOpenChange={setConfirmPageDisconnect}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Disconnect Facebook Page?</AlertDialogTitle>
            <AlertDialogDescription>
              Drivee will stop posting and replying on this Page until you reconnect it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setPage({ pageName: null, enabled: page.enabled });
                setConfirmPageDisconnect(false);
                toast.success("Page disconnected");
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Disconnect
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
