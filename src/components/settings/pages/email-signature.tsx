import { useState } from "react";
import { toast } from "sonner";
import { Building2, Phone, Mail, MapPin, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { SettingsSaveBar } from "../save-bar";

type Signature = {
  id: string;
  name: string;
  website: string;
  phone: string;
  email: string;
  address: string;
};

const INITIAL: Signature[] = [
  {
    id: "s1",
    name: "XYZ Motors",
    website: "xyzmotors.com",
    phone: "+1 (757) 276-9538",
    email: "contact@xyzmotors.com",
    address: "3031 Tisch Way #110, San Jose, CA 95128",
  },
  {
    id: "s2",
    name: "Sunset Auto Group",
    website: "sunsetauto.com",
    phone: "+1 (415) 555-0188",
    email: "sales@sunsetauto.com",
    address: "200 Market St, San Francisco, CA 94105",
  },
];

const EMPTY = { name: "", website: "", phone: "", email: "", address: "" };

export function EmailSignaturePage() {
  const [signatures, setSignatures] = useState<Signature[]>(INITIAL);
  const [selected, setSelected] = useState<string>("s1");
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [dirty, setDirty] = useState(false);

  const save = () => {
    if (!form.name) return;
    const id = `s${Date.now()}`;
    setSignatures((s) => [...s, { id, ...form }]);
    setForm(EMPTY);
    setAdding(false);
    setDirty(true);
    toast.success("Signature added");
  };

  return (
    <div>
      <header className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Email Signature</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose which signature Sofia appends to outbound emails.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setAdding((v) => !v)}>
          <Plus className="h-4 w-4" />
          Add Signature
        </Button>
      </header>

      <div className="space-y-4">
        {adding && (
          <div className="rounded-xl border border-border bg-card p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-foreground">New signature</h3>
              <Button variant="ghost" size="icon-sm" onClick={() => setAdding(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Business Name</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Website</Label>
                <Input
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Address</Label>
                <Input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button
                variant="ghost"
                onClick={() => {
                  setForm(EMPTY);
                  setAdding(false);
                }}
              >
                Cancel
              </Button>
              <Button
                className="bg-ai text-ai-foreground hover:bg-ai/90"
                onClick={save}
                disabled={!form.name}
              >
                Save
              </Button>
            </div>
          </div>
        )}

        {signatures.map((s) => {
          const active = selected === s.id;
          return (
            <div
              key={s.id}
              className={`flex items-start gap-5 rounded-xl border bg-card p-5 shadow-soft ${
                active ? "border-ai ring-1 ring-ai/20" : "border-border"
              }`}
            >
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-md border border-border bg-muted">
                <Building2 className="h-8 w-8 text-muted-foreground" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-semibold text-foreground">{s.name}</div>
                <a
                  className="text-[13px] text-ai underline-offset-2 hover:underline"
                  href={`https://${s.website}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {s.website}
                </a>
                <div className="my-3 h-px bg-border" />
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[13px] text-foreground/85">
                    <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                    {s.phone}
                  </div>
                  <div className="flex items-center gap-2 text-[13px] text-foreground/85">
                    <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                    {s.email}
                  </div>
                  <div className="flex items-center gap-2 text-[13px] text-foreground/85">
                    <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                    {s.address}
                  </div>
                </div>
              </div>
              <div className="self-end">
                {active ? (
                  <Badge className="bg-ai text-ai-foreground hover:bg-ai">Selected</Badge>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelected(s.id);
                      setDirty(true);
                    }}
                  >
                    Select
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <SettingsSaveBar
        onCancel={() => setDirty(false)}
        onSave={() => {
          toast.success("Changes saved");
          setDirty(false);
        }}
      />
      {!dirty && null}
      {/* Separator import kept for potential future expansion */}
      <Separator className="hidden" />
    </div>
  );
}
