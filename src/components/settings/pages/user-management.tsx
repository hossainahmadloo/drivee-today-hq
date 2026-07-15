import { useState } from "react";
import { toast } from "sonner";
import { Info, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Panel, PanelCard } from "@/components/ui/panel";

type Role = "Manager" | "Staff";
type User = {
  id: string;
  name: string;
  role: Role;
  online: boolean;
  phone: string;
  email: string;
};

const INITIAL: User[] = [
  {
    id: "u1",
    name: "Hash Notif",
    role: "Manager",
    online: true,
    phone: "+1 (213) 674-2099",
    email: "hossein.taybi@yahoo.com",
  },
  {
    id: "u2",
    name: "Henry Nov",
    role: "Staff",
    online: false,
    phone: "+1 (757) 276-9538",
    email: "henry.nov@example.com",
  },
  {
    id: "u3",
    name: "Henry Nov 3",
    role: "Staff",
    online: false,
    phone: "+1 (314) 329-1261",
    email: "henry3@example.com",
  },
  {
    id: "u4",
    name: "Sajad Production",
    role: "Staff",
    online: false,
    phone: "+1 (113) 468-8178",
    email: "sajad.prod@example.com",
  },
  {
    id: "u5",
    name: "Sajad",
    role: "Staff",
    online: false,
    phone: "+1 (314) 329-1261",
    email: "sajad@example.com",
  },
  {
    id: "u6",
    name: "Henry Staff Tester",
    role: "Staff",
    online: false,
    phone: "+1 (757) 276-9538",
    email: "henry.tester@example.com",
  },
  {
    id: "u7",
    name: "Henry Drivee Tester",
    role: "Staff",
    online: false,
    phone: "+1 (757) 276-9538",
    email: "drivee.tester@example.com",
  },
];

const NOTIFS = [
  "Callback Request",
  "Dealer Assistant",
  "Appointments",
  "Hot Leads",
  "First Responder",
  "New Leads",
];

const EMPTY_FORM = { name: "", email: "", phone: "", role: "staff" as "staff" | "manager" };

export function UserManagementPage() {
  const [users, setUsers] = useState<User[]>(INITIAL);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const submit = () => {
    if (!form.name.trim()) {
      toast.error("Name is required");
      return;
    }
    const u: User = {
      id: `u${Date.now()}`,
      name: form.name.trim(),
      role: form.role === "manager" ? "Manager" : "Staff",
      online: false,
      phone: form.phone,
      email: form.email,
    };
    setUsers((s) => [u, ...s]);
    setForm(EMPTY_FORM);
    setOpen(false);
    toast.success("User added");
  };

  return (
    <TooltipProvider>
      <div>
        <header className="mb-6 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                User Management
              </h2>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="h-3.5 w-3.5 cursor-help text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                  Add managers and staff. Each user can choose which notifications they receive by
                  text and email.
                </TooltipContent>
              </Tooltip>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage your team and their notification preferences.
            </p>
          </div>
          <Button className="bg-ai text-ai-foreground hover:bg-ai/90" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Add User
          </Button>
        </header>

        <Panel title="List of Users" count={users.length}>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {users.map((u) => (
              <PanelCard key={u.id}>
                <div className="flex items-center gap-2">
                  <span className="text-[14px] font-semibold text-foreground">{u.name}</span>
                  {u.online && <span className="h-2 w-2 rounded-full bg-success" />}
                </div>
                <div
                  className={`mt-0.5 text-[12px] font-medium ${
                    u.role === "Manager" ? "text-ai" : "text-muted-foreground"
                  }`}
                >
                  {u.role}
                </div>
                <div className="mt-2 text-[12.5px] text-foreground/80">{u.phone}</div>
                <div className="text-[12.5px] text-muted-foreground">{u.email}</div>
              </PanelCard>
            ))}
          </div>
        </Panel>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="sm:max-w-[700px]">
            <DialogHeader>
              <DialogTitle>Add User</DialogTitle>
            </DialogHeader>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Left form */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="u-name">Full Name</Label>
                  <Input
                    id="u-name"
                    placeholder="Enter full name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="u-email">Email</Label>
                  <Input
                    id="u-email"
                    type="email"
                    placeholder="Enter email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="u-phone">Phone Number</Label>
                  <div className="flex items-center gap-2">
                    <div className="flex h-6 w-8 items-center justify-center rounded-sm bg-muted text-[11px] font-semibold text-foreground">
                      US
                    </div>
                    <Input
                      id="u-phone"
                      placeholder="Enter phone number"
                      className="flex-1"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Select
                    value={form.role}
                    onValueChange={(v: "staff" | "manager") => setForm({ ...form, role: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="staff">Staff</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Right notification prefs */}
              <div className="rounded-xl border border-border bg-muted/30 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-foreground">
                    Notification Preferences
                  </span>
                  <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    <span className="w-9 text-center">Text</span>
                    <span className="w-9 text-center">Email</span>
                  </div>
                </div>
                <div className="mt-2">
                  {NOTIFS.map((n, i) => (
                    <div key={n}>
                      {i > 0 && <Separator />}
                      <div className="grid grid-cols-[1fr_auto_auto] items-center gap-4 py-2.5">
                        <span className="text-[13px] text-foreground">{n}</span>
                        <div className="w-9 text-center">
                          <Switch defaultChecked className="data-[state=checked]:bg-ai" />
                        </div>
                        <div className="w-9 text-center">
                          <Switch defaultChecked className="data-[state=checked]:bg-ai" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button className="bg-ai text-ai-foreground hover:bg-ai/90" onClick={submit}>
                Submit
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}
