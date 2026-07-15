export type DealType = "cash" | "finance" | "lease";
export type VehicleCondition = "new" | "used" | "cpo";

export interface SoldRecord {
  id: string;
  saleDate: string; // ISO
  customer: { name: string; phone: string; email: string };
  vehicle: {
    year: number;
    make: string;
    model: string;
    trim?: string;
    vin?: string;
    stock?: string;
    condition: VehicleCondition;
  };
  price: number;
  gross?: number;
  dealType: DealType;
  tradeIn?: string;
  salesperson: string;
  sourceLeadId?: string;
  enteredVia: "auto" | "manual";
}

const day = (d: number) => {
  const dt = new Date();
  dt.setDate(dt.getDate() - d);
  return dt.toISOString();
};

export const newSoldId = () =>
  `SOLD-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

export const mockSoldRecords: SoldRecord[] = [
  {
    id: "SOLD-0001",
    saleDate: day(1),
    customer: { name: "Marcus Johnson", phone: "(415) 555-0142", email: "marcus.j@example.com" },
    vehicle: {
      year: 2023,
      make: "Ford",
      model: "F-150",
      trim: "Lariat",
      vin: "1FTFW1E84PFA12345",
      stock: "U23942",
      condition: "used",
    },
    price: 48995,
    gross: 3200,
    dealType: "finance",
    tradeIn: "2019 Silverado 1500",
    salesperson: "Sarah Allen",
    sourceLeadId: "L-002",
    enteredVia: "auto",
  },
  {
    id: "SOLD-0002",
    saleDate: day(3),
    customer: { name: "Priya Patel", phone: "(415) 555-0188", email: "priya.p@example.com" },
    vehicle: {
      year: 2024,
      make: "Honda",
      model: "CR-V",
      trim: "EX-L",
      vin: "5J6RW2H58RA009912",
      stock: "C24201",
      condition: "new",
    },
    price: 36420,
    gross: 2100,
    dealType: "lease",
    salesperson: "David Martinez",
    sourceLeadId: "L-003",
    enteredVia: "auto",
  },
  {
    id: "SOLD-0003",
    saleDate: day(6),
    customer: { name: "Tom Whitaker", phone: "(415) 555-0210", email: "tom.w@example.com" },
    vehicle: {
      year: 2024,
      make: "Toyota",
      model: "Camry",
      trim: "SE",
      vin: "4T1G11AK4RU321987",
      stock: "U22456",
      condition: "new",
    },
    price: 31290,
    gross: 1850,
    dealType: "cash",
    salesperson: "Sarah Allen",
    enteredVia: "manual",
  },
];
