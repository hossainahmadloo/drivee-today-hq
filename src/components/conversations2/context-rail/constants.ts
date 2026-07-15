import type { VehicleItem } from "./types";

export const DEALER_INVENTORY: VehicleItem[] = [
  {
    id: "v1",
    year: 2024,
    make: "Mercedes-Benz",
    model: "EQE",
    trim: "350+ Sedan",
    name: "2024 Mercedes-Benz EQE 350+",
    vin: "W1Y4ECVY8PT012345",
    stock: "S24-1187",
    price: 78900,
  },
  {
    id: "v2",
    year: 2024,
    make: "Mercedes-Benz",
    model: "GLE",
    trim: "450 4MATIC",
    name: "2024 Mercedes-Benz GLE 450",
    vin: "4JGFB5KB1RA123456",
    stock: "S24-1042",
    price: 82400,
  },
  {
    id: "v3",
    year: 2023,
    make: "Mercedes-Benz",
    model: "C-Class",
    trim: "C300 Sedan",
    name: "2023 Mercedes-Benz C300",
    vin: "W1KAF4HB7PR098765",
    stock: "S23-0918",
    price: 49250,
  },
  {
    id: "v4",
    year: 2024,
    make: "Mercedes-Benz",
    model: "EQS",
    trim: "580 4MATIC",
    name: "2024 Mercedes-Benz EQS 580",
    vin: "W1KCG4EB2PA445566",
    stock: "S24-1201",
    price: 124900,
  },
  {
    id: "v5",
    year: 2025,
    make: "Mercedes-Benz",
    model: "GLC",
    trim: "300 4MATIC",
    name: "2025 Mercedes-Benz GLC 300",
    vin: "W1NKM4HB0SF778899",
    stock: "S25-0044",
    price: 56800,
  },
  {
    id: "v6",
    year: 2024,
    make: "Mercedes-Benz",
    model: "S-Class",
    trim: "S500 4MATIC",
    name: "2024 Mercedes-Benz S500",
    vin: "W1K6G6DB3RA112233",
    stock: "S24-0876",
    price: 121300,
  },
];

export const APPOINTMENT_TYPES: import("./types").AppointmentType[] = [
  "Test Drive",
  "Delivery",
  "Service",
  "Showroom Visit",
];

export const APPOINTMENT_TIME_SLOTS = [
  "9:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "1:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
];

export const AI_SUGGESTED_SLOTS: { date: string; time: string; reason: string }[] = [
  { date: "Tue, Apr 1", time: "11:00 AM", reason: "Customer's last reply window" },
  { date: "Wed, Apr 2", time: "2:30 PM", reason: "Best fit · low rep load" },
  { date: "Sat, Apr 5", time: "10:00 AM", reason: "Weekend preference detected" },
];

export const DEFAULT_APPOINTMENT_LOCATION = "Showroom · Avenel, NJ";
