export type CampaignKind = "sms" | "email" | "both";
export type CampaignStatus = "completed" | "scheduled" | "running";

export type CampaignChannelStats = {
  totalContacts: number;
  creditsUsed: number;
  sent: number;
  deliverRate: number;
  deliverDays: number;
  leadResponses: number;
  appointments: number;
};

export type Campaign = {
  id: string;
  name: string;
  createdAt: string;
  status: CampaignStatus;
  kind: CampaignKind;
  scheduledDate?: string;
  sms?: CampaignChannelStats;
  email?: CampaignChannelStats;
};

export const CAMPAIGNS: Campaign[] = [
  {
    id: "valentine",
    name: "Valentine's Day Special Offer",
    createdAt: "3/8/2026",
    status: "completed",
    kind: "both",
    sms: {
      totalContacts: 4,
      creditsUsed: 8,
      sent: 4,
      deliverRate: 100,
      deliverDays: 1,
      leadResponses: 0,
      appointments: 0,
    },
    email: {
      totalContacts: 16,
      creditsUsed: 16,
      sent: 16,
      deliverRate: 100,
      deliverDays: 1,
      leadResponses: 0,
      appointments: 0,
    },
  },
  {
    id: "halloween",
    name: "Halloween 50% off",
    createdAt: "3/8/2026",
    status: "completed",
    kind: "email",
    email: {
      totalContacts: 24,
      creditsUsed: 24,
      sent: 24,
      deliverRate: 98,
      deliverDays: 1,
      leadResponses: 2,
      appointments: 1,
    },
  },
  {
    id: "newyear",
    name: "New Year's 50% off",
    createdAt: "3/8/2026",
    status: "completed",
    kind: "sms",
    sms: {
      totalContacts: 8,
      creditsUsed: 8,
      sent: 4,
      deliverRate: 100,
      deliverDays: 1,
      leadResponses: 1,
      appointments: 0,
    },
  },
  {
    id: "spring-tradein",
    name: "Spring Trade-in Bonus",
    createdAt: "3/12/2026",
    status: "running",
    kind: "both",
    sms: {
      totalContacts: 120,
      creditsUsed: 240,
      sent: 96,
      deliverRate: 97,
      deliverDays: 2,
      leadResponses: 14,
      appointments: 5,
    },
    email: {
      totalContacts: 480,
      creditsUsed: 480,
      sent: 412,
      deliverRate: 96,
      deliverDays: 2,
      leadResponses: 22,
      appointments: 6,
    },
  },
  {
    id: "memorial",
    name: "Memorial Day Preview",
    createdAt: "3/14/2026",
    status: "scheduled",
    scheduledDate: "May 26, 2026",
    kind: "email",
    email: {
      totalContacts: 312,
      creditsUsed: 0,
      sent: 0,
      deliverRate: 0,
      deliverDays: 0,
      leadResponses: 0,
      appointments: 0,
    },
  },
  {
    id: "service-reminder",
    name: "Service Reminder — March",
    createdAt: "3/15/2026",
    status: "scheduled",
    scheduledDate: "Mar 28, 2026",
    kind: "sms",
    sms: {
      totalContacts: 56,
      creditsUsed: 0,
      sent: 0,
      deliverRate: 0,
      deliverDays: 0,
      leadResponses: 0,
      appointments: 0,
    },
  },
];
