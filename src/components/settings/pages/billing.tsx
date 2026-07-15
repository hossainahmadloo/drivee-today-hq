import { useState } from "react";
import { CreditCard, AlertCircle, AlertTriangle, Lock, Plus, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Panel, PanelCard } from "@/components/ui/panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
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
import {
  useSubscription,
  type CardBrand,
  type CardRole,
  type PaymentCard,
} from "@/components/subscription-context";
import { useRole } from "@/components/role-context";

function fmtDate(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function brandFromNumber(num: string): CardBrand {
  const d = num.replace(/\D/g, "")[0];
  if (d === "4") return "visa";
  if (d === "5") return "mastercard";
  if (d === "3") return "amex";
  if (d === "6") return "discover";
  return "visa";
}

function maskedCard(numberLength: number, last3: string) {
  const hidden = Math.max(0, numberLength - 3);
  return "•".repeat(hidden) + last3;
}

function PlanStatusBadge({
  status,
}: {
  status: ReturnType<typeof useSubscription>["state"]["status"];
}) {
  if (status === "trial") return <StatusBadge tone="ai">Free Trial</StatusBadge>;
  if (status === "active") return <StatusBadge tone="positive">Active</StatusBadge>;
  if (status === "pending") return <StatusBadge tone="warning">Payment Pending</StatusBadge>;
  return <StatusBadge tone="critical">Expired</StatusBadge>;
}

function CardPaymentDialog({
  open,
  onOpenChange,
  editing,
  defaultRole,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editing?: PaymentCard;
  defaultRole: CardRole;
}) {
  const { addOrUpdateCard } = useSubscription();
  const [name, setName] = useState(editing?.cardholderName ?? "");
  const [number, setNumber] = useState("");
  const [exp, setExp] = useState(
    editing
      ? `${String(editing.expMonth).padStart(2, "0")}/${String(editing.expYear).slice(2)}`
      : "",
  );
  const [cvc, setCvc] = useState("");
  const [zip, setZip] = useState(editing?.zip ?? "");

  const digits = number.replace(/\D/g, "");
  const isEdit = !!editing;
  // For edits without re-entering number, allow saving as long as other fields valid
  const numberOk = isEdit ? digits.length === 0 || digits.length >= 13 : digits.length >= 13;
  const valid =
    name.trim().length > 0 &&
    numberOk &&
    /^\d{2}\/\d{2}$/.test(exp) &&
    (isEdit || cvc.length >= 3) &&
    /^\d{4,10}$/.test(zip.trim());

  const submit = () => {
    const [mm, yy] = exp.split("/");
    const last3 = digits ? digits.slice(-3) : (editing?.last3 ?? "");
    const numberLength = digits ? digits.length : (editing?.numberLength ?? 16);
    const brand = digits ? brandFromNumber(digits) : (editing?.brand ?? "visa");
    addOrUpdateCard({
      id: editing?.id,
      brand,
      last3,
      numberLength,
      expMonth: parseInt(mm, 10),
      expYear: 2000 + parseInt(yy, 10),
      cardholderName: name.trim(),
      zip: zip.trim(),
      role: editing?.role ?? defaultRole,
    });
    toast.success(isEdit ? "Card updated" : "Card saved");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>
            {isEdit
              ? "Update payment method"
              : defaultRole === "backup"
                ? "Add backup card"
                : "Add payment method"}
          </DialogTitle>
          {!isEdit && defaultRole === "backup" && (
            <DialogDescription>Used automatically if your primary card fails.</DialogDescription>
          )}
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Cardholder name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jane Smith"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Card number</Label>
            <Input
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              placeholder={
                isEdit
                  ? `Leave blank to keep ${maskedCard(editing!.numberLength, editing!.last3)}`
                  : "4242 4242 4242 4242"
              }
              inputMode="numeric"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Expiry</Label>
              <Input value={exp} onChange={(e) => setExp(e.target.value)} placeholder="MM/YY" />
            </div>
            <div className="space-y-1.5">
              <Label>CVC</Label>
              <Input
                value={cvc}
                onChange={(e) => setCvc(e.target.value)}
                placeholder={isEdit ? "•••" : "123"}
                inputMode="numeric"
              />
            </div>
            <div className="space-y-1.5">
              <Label>ZIP code</Label>
              <Input
                value={zip}
                onChange={(e) => setZip(e.target.value)}
                placeholder="94107"
                inputMode="numeric"
              />
            </div>
          </div>
          <p className="text-[11px] italic text-muted-foreground">
            This is a demo. No real payment is processed. Card details are stored only in memory.
          </p>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={!valid}>
            {isEdit ? "Save changes" : "Save card"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function BillingEmailDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { state, updateBillingEmail } = useSubscription();
  const [email, setEmail] = useState(state.billingEmail);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle>Change billing email</DialogTitle>
          <DialogDescription>Invoices and receipts will be sent here.</DialogDescription>
        </DialogHeader>
        <div className="space-y-1.5">
          <Label>Billing email</Label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              updateBillingEmail(email);
              toast.success("Billing email updated");
              onOpenChange(false);
            }}
            disabled={!email.includes("@")}
          >
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CardRow({
  card,
  onEdit,
  onRemove,
  onPromote,
}: {
  card: PaymentCard;
  onEdit: () => void;
  onRemove: () => void;
  onPromote?: () => void;
}) {
  return (
    <PanelCard className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-14 items-center justify-center rounded-md bg-foreground text-[10px] font-bold uppercase tracking-wide text-background">
          {card.brand}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <div className="font-mono text-[14px] font-semibold text-foreground">
              {maskedCard(card.numberLength, card.last3)}
            </div>
            {card.role === "primary" ? (
              <StatusBadge tone="ai">
                <Star className="h-3 w-3 fill-current" /> Primary
              </StatusBadge>
            ) : (
              <StatusBadge tone="neutral">Backup</StatusBadge>
            )}
          </div>
          <div className="mt-0.5 text-[12px] text-muted-foreground">
            {card.cardholderName || "Card on file"}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {card.role === "backup" && onPromote && (
          <Button variant="ghost" size="sm" onClick={onPromote}>
            Make primary
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={onEdit}>
          Update
        </Button>
        <Button variant="outline" size="sm" onClick={onRemove}>
          Remove
        </Button>
      </div>
    </PanelCard>
  );
}

export function BillingPage() {
  const { role } = useRole();
  const {
    state,
    daysRemaining,
    subscribeNow,
    cancelSubscription,
    resumeSubscription,
    retryPayment,
    removeCard,
    promoteCard,
  } = useSubscription();

  const [cardDialog, setCardDialog] = useState<
    null | { mode: "add"; role: CardRole } | { mode: "edit"; card: PaymentCard }
  >(null);
  const [emailDialog, setEmailDialog] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<PaymentCard | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);

  if (role !== "owner") {
    return (
      <div>
        <header className="mb-6">
          <h2 className="text-[22px] font-semibold tracking-tight text-foreground">
            Billing &amp; Subscription
          </h2>
        </header>
        <div className="rounded-xl border border-border bg-card p-8 text-center shadow-card">
          <Lock className="mx-auto h-8 w-8 text-muted-foreground" />
          <div className="mt-3 text-[15px] font-semibold text-foreground">
            Owner access required
          </div>
          <p className="mt-1.5 text-[13px] text-muted-foreground">
            Billing and subscription details can only be managed by the dealership owner. Please
            contact your owner with any billing questions.
          </p>
        </div>
      </div>
    );
  }

  const {
    status,
    trialDays,
    hasCardOnFile,
    billingEmail,
    trialEndsAt,
    currentPeriodEndsAt,
    cancelAtPeriodEnd,
    cards,
    primaryCard,
    backupCard,
  } = state;
  const days = daysRemaining();
  const trialPct = Math.max(0, Math.min(100, ((trialDays - days) / trialDays) * 100));

  return (
    <div>
      <header className="mb-6">
        <h2 className="text-[22px] font-semibold tracking-tight text-foreground">
          Billing &amp; Subscription
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your Drivee Pro plan, payment method, and invoices.
        </p>
      </header>

      <div className="space-y-6">
        {/* SECTION A */}
        <Panel title="Plan & Status">
          <PanelCard className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-[18px] font-semibold text-foreground">Drivee Pro</div>
                <div className="mt-0.5 text-[12.5px] text-muted-foreground">
                  ${state.monthlyPriceUsd} per month, billed monthly
                </div>
              </div>
              <PlanStatusBadge status={status} />
            </div>

            {status === "trial" && (
              <div className="mt-4 space-y-3">
                <p className="text-[13px] text-foreground">
                  Your free trial ends in <span className="font-semibold">{days} days</span> on{" "}
                  <span className="font-semibold">{fmtDate(trialEndsAt)}</span>.
                </p>
                <Progress value={trialPct} className="h-1.5" />
                {!hasCardOnFile && (
                  <div className="rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-[12.5px] text-warning">
                    Add a payment method before {fmtDate(trialEndsAt)} to keep your access
                    uninterrupted.
                  </div>
                )}
              </div>
            )}

            {status === "active" && (
              <div className="mt-4 space-y-2">
                <p className="text-[13px] text-foreground">
                  Your subscription renews on{" "}
                  <span className="font-semibold">{fmtDate(currentPeriodEndsAt)}</span>.
                </p>
                {cancelAtPeriodEnd && (
                  <div className="rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-[12.5px] text-warning">
                    Your subscription is set to cancel at the end of this billing period.{" "}
                    <button onClick={resumeSubscription} className="font-semibold underline">
                      Resume subscription
                    </button>
                  </div>
                )}
              </div>
            )}

            {status === "pending" && (
              <div className="mt-4 flex items-start justify-between gap-3 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2.5">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                  <p className="text-[12.5px] text-warning">
                    Payment failed. You have <span className="font-semibold">{days} days</span> to
                    update your payment method.
                  </p>
                </div>
                <Button size="sm" onClick={retryPayment}>
                  Retry payment
                </Button>
              </div>
            )}

            {status === "expired" && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                <p className="text-[12.5px] text-destructive">
                  Your subscription has ended. Add a payment method to restore access.
                </p>
              </div>
            )}

            <Separator className="my-4" />

            <p className="text-[12px] text-muted-foreground">
              Invoices are emailed to{" "}
              <span className="font-medium text-foreground">{billingEmail}</span>.{" "}
              <button
                onClick={() => setEmailDialog(true)}
                className="font-medium text-ai hover:underline"
              >
                Change billing email
              </button>
            </p>
          </PanelCard>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {status === "trial" && !hasCardOnFile && (
              <Button onClick={() => setCardDialog({ mode: "add", role: "primary" })}>
                Add payment method
              </Button>
            )}
            {status === "trial" && hasCardOnFile && (
              <Button onClick={subscribeNow}>Start subscription now</Button>
            )}
            {status === "active" && !cancelAtPeriodEnd && (
              <Button variant="outline" onClick={() => setCancelOpen(true)}>
                Cancel subscription
              </Button>
            )}
            {status === "active" && cancelAtPeriodEnd && (
              <Button onClick={resumeSubscription}>Resume subscription</Button>
            )}
            {status === "pending" && (
              <Button
                onClick={() =>
                  setCardDialog(
                    primaryCard
                      ? { mode: "edit", card: primaryCard }
                      : { mode: "add", role: "primary" },
                  )
                }
              >
                Update payment method
              </Button>
            )}
            {status === "expired" && (
              <Button
                onClick={() =>
                  setCardDialog(
                    primaryCard
                      ? { mode: "edit", card: primaryCard }
                      : { mode: "add", role: "primary" },
                  )
                }
              >
                Restore access
              </Button>
            )}
          </div>
        </Panel>

        {/* SECTION B */}
        <Panel title="Payment Methods">
          <p className="px-1 text-sm text-muted-foreground">
            Used for monthly renewals. Add a backup card to keep service uninterrupted if your
            primary card fails.
          </p>
          {!hasCardOnFile ? (
            <div className="rounded-xl border-2 border-dashed border-border bg-muted/30 p-6 text-center">
              <CreditCard className="mx-auto h-7 w-7 text-muted-foreground" />
              <div className="mt-2 text-[14px] font-semibold text-foreground">
                No payment method on file
              </div>
              <p className="mt-1 text-[12.5px] text-muted-foreground">
                Add a card to keep your subscription active.
              </p>
              <Button
                className="mt-4"
                onClick={() => setCardDialog({ mode: "add", role: "primary" })}
              >
                Add payment method
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {primaryCard && (
                <CardRow
                  card={primaryCard}
                  onEdit={() => setCardDialog({ mode: "edit", card: primaryCard })}
                  onRemove={() => {
                    if (!backupCard) {
                      toast.warning("Add a backup card before removing your primary card.");
                      return;
                    }
                    setRemoveTarget(primaryCard);
                  }}
                />
              )}
              {backupCard ? (
                <CardRow
                  card={backupCard}
                  onEdit={() => setCardDialog({ mode: "edit", card: backupCard })}
                  onRemove={() => setRemoveTarget(backupCard)}
                  onPromote={() => {
                    promoteCard(backupCard.id);
                    toast.success("Backup card promoted to primary");
                  }}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setCardDialog({ mode: "add", role: "backup" })}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/20 px-4 py-3 text-[13px] font-medium text-muted-foreground transition hover:bg-muted/40 hover:text-foreground"
                >
                  <Plus className="h-4 w-4" />
                  Add backup card
                </button>
              )}
            </div>
          )}
        </Panel>
      </div>

      {cardDialog && (
        <CardPaymentDialog
          open={true}
          onOpenChange={(v) => !v && setCardDialog(null)}
          editing={cardDialog.mode === "edit" ? cardDialog.card : undefined}
          defaultRole={cardDialog.mode === "add" ? cardDialog.role : cardDialog.card.role}
        />
      )}
      <BillingEmailDialog open={emailDialog} onOpenChange={setEmailDialog} />

      <AlertDialog open={!!removeTarget} onOpenChange={(v) => !v && setRemoveTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Remove {removeTarget?.role === "primary" ? "primary" : "backup"} card?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {removeTarget?.role === "primary" && backupCard
                ? "Your backup card will be promoted to primary and used for the next renewal."
                : "If your subscription renews and there is no card on file, access to Drivee will be paused."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (removeTarget) {
                  removeCard(removeTarget.id);
                  toast.success("Card removed");
                }
                setRemoveTarget(null);
              }}
            >
              Remove card
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel subscription?</AlertDialogTitle>
            <AlertDialogDescription>
              You'll keep access until {fmtDate(currentPeriodEndsAt)}. After that, your dealership
              account will be paused. You can resume any time before then.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                cancelSubscription();
                toast.success(`Subscription will end on ${fmtDate(currentPeriodEndsAt)}`);
              }}
            >
              Cancel subscription
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
