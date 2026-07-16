export interface Appointment {
  date: string; // e.g. "Tue, Mar 31"
  time: string; // e.g. "11:00 AM"
  type: "Test Drive" | "Delivery" | "Service" | "Showroom Visit";
  location: string;
  status: "Confirmed" | "Pending" | "Rescheduled";
  bookedBy: "AI" | "Human";
  title?: string;
}

export type AppointmentType = Appointment["type"];

export interface VehicleItem {
  id: string;
  name: string;
  year: number;
  make: string;
  model: string;
  trim?: string;
  vin: string;
  stock: string;
  price?: number;
}
