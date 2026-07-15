import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { mockSoldRecords, newSoldId, type SoldRecord } from "@/lib/sold-data";

type AddInput = Omit<SoldRecord, "id"> & { id?: string };

type Ctx = {
  sales: SoldRecord[];
  addSale: (input: AddInput) => SoldRecord;
  updateSale: (id: string, patch: Partial<Omit<SoldRecord, "id">>) => SoldRecord | null;
};

const SoldCtx = createContext<Ctx | null>(null);

export function SoldProvider({ children }: { children: React.ReactNode }) {
  const [sales, setSales] = useState<SoldRecord[]>(mockSoldRecords);

  const addSale = useCallback((input: AddInput): SoldRecord => {
    const record: SoldRecord = { ...input, id: input.id ?? newSoldId() };
    setSales((prev) => [record, ...prev]);
    return record;
  }, []);

  const updateSale = useCallback(
    (id: string, patch: Partial<Omit<SoldRecord, "id">>): SoldRecord | null => {
      let updated: SoldRecord | null = null;
      setSales((prev) =>
        prev.map((s) => {
          if (s.id !== id) return s;
          updated = { ...s, ...patch };
          return updated;
        }),
      );
      return updated;
    },
    [],
  );

  const value = useMemo(() => ({ sales, addSale, updateSale }), [sales, addSale, updateSale]);
  return <SoldCtx.Provider value={value}>{children}</SoldCtx.Provider>;
}

export function useSold() {
  const ctx = useContext(SoldCtx);
  if (!ctx) throw new Error("useSold must be used within SoldProvider");
  return ctx;
}
