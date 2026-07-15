import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";

export type SubscriptionStatus = "trial" | "active" | "pending" | "expired";
export type CardBrand = "visa" | "mastercard" | "amex" | "discover";
export type CardRole = "primary" | "backup";

export interface PaymentCard {
  id: string;
  brand: CardBrand;
  last3: string;
  numberLength: number;
  expMonth: number;
  expYear: number;
  cardholderName: string;
  zip: string;
  role: CardRole;
}

interface CoreSubscriptionState {
  status: SubscriptionStatus;
  trialDays: number;
  trialStartedAt: string;
  trialEndsAt: string;
  graceDays: number;
  graceStartedAt?: string;
  graceEndsAt?: string;
  cards: PaymentCard[];
  billingEmail: string;
  currentPeriodEndsAt?: string;
  cancelAtPeriodEnd?: boolean;
  monthlyPriceUsd: number;
}

export interface SubscriptionState extends CoreSubscriptionState {
  // Derived
  hasCardOnFile: boolean;
  primaryCard?: PaymentCard;
  backupCard?: PaymentCard;
  // Back-compat derived (from primary card)
  cardBrand?: CardBrand;
  cardLast4?: string; // last3 padded — kept name for legacy callers; prefer primaryCard.last3
  cardExpMonth?: number;
  cardExpYear?: number;
  cardholderName?: string;
}

export interface AddCardInput {
  id?: string;
  brand: CardBrand;
  last3: string;
  numberLength: number;
  expMonth: number;
  expYear: number;
  cardholderName: string;
  zip: string;
  role?: CardRole;
}

interface SubscriptionContextValue {
  state: SubscriptionState;
  daysRemaining: () => number;
  isBlocked: () => boolean;
  isPending: () => boolean;
  isTrial: () => boolean;
  addOrUpdateCard: (input: AddCardInput) => void;
  removeCard: (id?: string) => void;
  promoteCard: (id: string) => void;
  subscribeNow: () => void;
  cancelSubscription: () => void;
  resumeSubscription: () => void;
  retryPayment: () => void;
  updateBillingEmail: (email: string) => void;
  setStatus: (s: SubscriptionStatus) => void;
  setTrialDays: (n: number) => void;
  setGraceDays: (n: number) => void;
  extendTrial: (extraDays: number) => void;
}

const Ctx = createContext<SubscriptionContextValue | null>(null);

const DAY = 24 * 60 * 60 * 1000;
const addDays = (iso: string, n: number) =>
  new Date(new Date(iso).getTime() + n * DAY).toISOString();
const daysUntil = (iso?: string) => {
  if (!iso) return 0;
  return Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / DAY));
};

const TRIAL_STARTED = new Date(Date.now() - 24 * DAY).toISOString();

const INITIAL: CoreSubscriptionState = {
  status: "trial",
  trialDays: 30,
  trialStartedAt: TRIAL_STARTED,
  trialEndsAt: addDays(TRIAL_STARTED, 30),
  graceDays: 5,
  cards: [],
  billingEmail: "owner@dealership.com",
  monthlyPriceUsd: 299,
  cancelAtPeriodEnd: false,
};

function newId() {
  return `card_${Math.random().toString(36).slice(2, 10)}`;
}

function decorate(s: CoreSubscriptionState): SubscriptionState {
  const primary = s.cards.find((c) => c.role === "primary");
  const backup = s.cards.find((c) => c.role === "backup");
  return {
    ...s,
    hasCardOnFile: s.cards.length > 0,
    primaryCard: primary,
    backupCard: backup,
    cardBrand: primary?.brand,
    cardLast4: primary?.last3,
    cardExpMonth: primary?.expMonth,
    cardExpYear: primary?.expYear,
    cardholderName: primary?.cardholderName,
  };
}

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const [core, setCore] = useState<CoreSubscriptionState>(INITIAL);
  const coreRef = useRef(core);
  coreRef.current = core;

  const patch = useCallback((p: Partial<CoreSubscriptionState>) => {
    setCore((s) => ({ ...s, ...p }));
  }, []);

  useEffect(() => {
    const tick = () => {
      const s = coreRef.current;
      const now = Date.now();
      const hasCard = s.cards.length > 0;
      if (s.status === "trial" && new Date(s.trialEndsAt).getTime() <= now) {
        if (hasCard) {
          setCore((p) => ({
            ...p,
            status: "active",
            currentPeriodEndsAt: addDays(new Date().toISOString(), 30),
          }));
        } else {
          setCore((p) => ({ ...p, status: "expired" }));
        }
      } else if (
        s.status === "pending" &&
        s.graceEndsAt &&
        new Date(s.graceEndsAt).getTime() <= now
      ) {
        setCore((p) => ({ ...p, status: "expired" }));
      } else if (
        s.status === "active" &&
        s.cancelAtPeriodEnd &&
        s.currentPeriodEndsAt &&
        new Date(s.currentPeriodEndsAt).getTime() <= now
      ) {
        setCore((p) => ({ ...p, status: "expired" }));
      }
    };
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const daysRemaining = useCallback(() => {
    const s = coreRef.current;
    if (s.status === "trial") return daysUntil(s.trialEndsAt);
    if (s.status === "pending") return daysUntil(s.graceEndsAt);
    if (s.status === "active") return daysUntil(s.currentPeriodEndsAt);
    return 0;
  }, []);

  const decorated = useMemo(() => decorate(core), [core]);

  const value = useMemo<SubscriptionContextValue>(
    () => ({
      state: decorated,
      daysRemaining,
      isBlocked: () => coreRef.current.status === "expired",
      isPending: () => coreRef.current.status === "pending",
      isTrial: () => coreRef.current.status === "trial",
      addOrUpdateCard: (input) => {
        setCore((s) => {
          const cards = [...s.cards];
          const desiredRole: CardRole =
            input.role ?? (cards.some((c) => c.role === "primary") ? "backup" : "primary");

          if (input.id) {
            const idx = cards.findIndex((c) => c.id === input.id);
            if (idx >= 0) {
              cards[idx] = {
                ...cards[idx],
                brand: input.brand,
                last3: input.last3,
                numberLength: input.numberLength,
                expMonth: input.expMonth,
                expYear: input.expYear,
                cardholderName: input.cardholderName,
                zip: input.zip,
                role: input.role ?? cards[idx].role,
              };
              return { ...s, cards };
            }
          }

          // Adding new
          if (desiredRole === "primary") {
            // demote any existing primary to backup if no backup exists, else replace primary
            const existingPrimaryIdx = cards.findIndex((c) => c.role === "primary");
            if (existingPrimaryIdx >= 0) {
              const hasBackup = cards.some((c) => c.role === "backup");
              if (!hasBackup)
                cards[existingPrimaryIdx] = { ...cards[existingPrimaryIdx], role: "backup" };
              else cards.splice(existingPrimaryIdx, 1);
            }
          } else {
            const existingBackupIdx = cards.findIndex((c) => c.role === "backup");
            if (existingBackupIdx >= 0) cards.splice(existingBackupIdx, 1);
          }
          cards.push({
            id: input.id ?? newId(),
            brand: input.brand,
            last3: input.last3,
            numberLength: input.numberLength,
            expMonth: input.expMonth,
            expYear: input.expYear,
            cardholderName: input.cardholderName,
            zip: input.zip,
            role: desiredRole,
          });
          return { ...s, cards };
        });
      },
      removeCard: (id) => {
        setCore((s) => {
          let cards = s.cards;
          if (id) {
            cards = cards.filter((c) => c.id !== id);
          } else {
            // Legacy: clear all
            cards = [];
          }
          // Ensure a primary exists if any cards remain
          if (cards.length > 0 && !cards.some((c) => c.role === "primary")) {
            cards = cards.map((c, i) => (i === 0 ? { ...c, role: "primary" } : c));
          }

          if (cards.length === 0 && s.status === "active") {
            const graceStart = new Date().toISOString();
            return {
              ...s,
              cards,
              status: "pending",
              graceStartedAt: graceStart,
              graceEndsAt: addDays(graceStart, s.graceDays),
            };
          }
          return { ...s, cards };
        });
      },
      promoteCard: (id) => {
        setCore((s) => {
          const cards = s.cards.map((c) => {
            if (c.id === id) return { ...c, role: "primary" as CardRole };
            if (c.role === "primary") return { ...c, role: "backup" as CardRole };
            return c;
          });
          return { ...s, cards };
        });
      },
      subscribeNow: () => {
        if (coreRef.current.cards.length === 0) {
          toast.error("Add a payment method first");
          return;
        }
        patch({
          status: "active",
          currentPeriodEndsAt: addDays(new Date().toISOString(), 30),
          cancelAtPeriodEnd: false,
        });
        toast.success("Subscription started");
      },
      cancelSubscription: () => {
        patch({ cancelAtPeriodEnd: true });
      },
      resumeSubscription: () => {
        patch({ cancelAtPeriodEnd: false });
        toast.success("Subscription resumed");
      },
      retryPayment: () => {
        if (coreRef.current.cards.length === 0) {
          toast.error("Add a payment method first");
          return;
        }
        patch({
          status: "active",
          graceStartedAt: undefined,
          graceEndsAt: undefined,
          currentPeriodEndsAt: addDays(new Date().toISOString(), 30),
        });
        toast.success("Payment successful");
      },
      updateBillingEmail: (email) => patch({ billingEmail: email }),
      setStatus: (s) => {
        setCore((p) => {
          const next: CoreSubscriptionState = { ...p, status: s };
          if (s === "active" && !next.currentPeriodEndsAt) {
            next.currentPeriodEndsAt = addDays(new Date().toISOString(), 30);
          }
          if (s === "pending") {
            const gs = new Date().toISOString();
            next.graceStartedAt = gs;
            next.graceEndsAt = addDays(gs, p.graceDays);
          }
          if (s === "trial" && new Date(p.trialEndsAt).getTime() <= Date.now()) {
            const ts = new Date(Date.now() - (p.trialDays - 6) * DAY).toISOString();
            next.trialStartedAt = ts;
            next.trialEndsAt = addDays(ts, p.trialDays);
          }
          return next;
        });
      },
      setTrialDays: (n) =>
        setCore((p) => ({ ...p, trialDays: n, trialEndsAt: addDays(p.trialStartedAt, n) })),
      setGraceDays: (n) =>
        setCore((p) => ({
          ...p,
          graceDays: n,
          graceEndsAt: p.graceStartedAt ? addDays(p.graceStartedAt, n) : p.graceEndsAt,
        })),
      extendTrial: (extra) =>
        setCore((p) => ({ ...p, trialEndsAt: addDays(p.trialEndsAt, extra) })),
    }),
    [decorated, daysRemaining, patch],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSubscription() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSubscription must be used within SubscriptionProvider");
  return v;
}
