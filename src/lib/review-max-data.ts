export type SequenceStep = {
  label: string;
  type: "sale" | "sms" | "email" | "review_link" | "outcome";
  status: "completed" | "waiting" | "pending" | "positive" | "negative" | "skipped";
  scheduledAt?: string;
  completedAt?: string;
  countdown?: string;
};

export type CustomerStatus = "active" | "completed" | "at-risk" | "resolved";

export type StaffTask = {
  id: string;
  title: string;
  assignedTo: string;
  dueDate: string;
  completed: boolean;
};

export type CustomerNote = {
  id: string;
  text: string;
  author: string;
  createdAt: string;
};

export type CustomerMessage = {
  id: string;
  from: "dealer" | "customer" | "system";
  channel: "sms" | "email" | "phone" | "system";
  content: string;
  timestamp: string;
  senderName: string;
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicle: string;
  vehicleYear: number;
  saleDate: string;
  salesperson: string;
  status: CustomerStatus;
  sentimentScore: number | null;
  feedback: string | null;
  sequence: SequenceStep[];
  actionLog: { date: string; action: string; by: string }[];
  aiDraft: string | null;
  notes: CustomerNote[];
  tasks: StaffTask[];
  messages: CustomerMessage[];
};

const salespersons = ["Marcus Chen", "Sarah Palmer", "Dwayne Brooks", "Lisa Nguyen"];

export const mockCustomers: Customer[] = [
  {
    id: "c1",
    name: "James Whitfield",
    email: "james.w@email.com",
    phone: "(555) 234-1100",
    vehicle: "2026 BMW X5",
    vehicleYear: 2026,
    saleDate: "2026-03-15",
    salesperson: "Marcus Chen",
    status: "active",
    sentimentScore: null,
    feedback: null,
    sequence: [
      { label: "Sale", type: "sale", status: "completed", completedAt: "2026-03-15T14:30:00" },
      { label: "24h SMS", type: "sms", status: "completed", completedAt: "2026-03-16T14:30:00" },
      {
        label: "7d Email",
        type: "email",
        status: "waiting",
        scheduledAt: "2026-03-22T14:30:00",
        countdown: "5d",
      },
      { label: "Review Link", type: "review_link", status: "pending" },
      { label: "Outcome", type: "outcome", status: "pending" },
    ],
    actionLog: [],
    aiDraft: null,
    notes: [],
    tasks: [],
    messages: [],
  },
  {
    id: "c2",
    name: "Angela Martinez",
    email: "angela.m@email.com",
    phone: "(555) 876-2211",
    vehicle: "2026 Mercedes GLE",
    vehicleYear: 2026,
    saleDate: "2026-03-10",
    salesperson: "Sarah Palmer",
    status: "completed",
    sentimentScore: 5,
    feedback:
      "Absolutely fantastic experience! Sarah was so helpful and the whole process was seamless. Will definitely recommend to friends.",
    sequence: [
      { label: "Sale", type: "sale", status: "completed", completedAt: "2026-03-10T11:00:00" },
      { label: "24h SMS", type: "sms", status: "completed", completedAt: "2026-03-11T11:00:00" },
      { label: "7d Email", type: "email", status: "completed", completedAt: "2026-03-17T11:00:00" },
      {
        label: "Review Link",
        type: "review_link",
        status: "completed",
        completedAt: "2026-03-17T12:30:00",
      },
      { label: "Outcome", type: "outcome", status: "positive" },
    ],
    actionLog: [
      { date: "2026-03-17T12:30:00", action: "Review link sent to Google", by: "System" },
    ],
    messages: [],
    aiDraft: null,
    notes: [],
    tasks: [],
  },
  {
    id: "c3",
    name: "Robert Kinsley",
    email: "rob.k@email.com",
    phone: "(555) 334-9988",
    vehicle: "2025 Audi Q7",
    vehicleYear: 2025,
    saleDate: "2026-03-08",
    salesperson: "Dwayne Brooks",
    status: "at-risk",
    sentimentScore: 2,
    feedback:
      "Very disappointed with the delivery process. Vehicle had scratches on the hood and nobody seemed to care. Still waiting on my second key fob.",
    sequence: [
      { label: "Sale", type: "sale", status: "completed", completedAt: "2026-03-08T09:00:00" },
      { label: "24h SMS", type: "sms", status: "completed", completedAt: "2026-03-09T09:00:00" },
      { label: "7d Email", type: "email", status: "completed", completedAt: "2026-03-15T09:00:00" },
      {
        label: "Review Link",
        type: "review_link",
        status: "completed",
        completedAt: "2026-03-15T14:00:00",
      },
      { label: "Outcome", type: "outcome", status: "negative" },
    ],
    actionLog: [
      {
        date: "2026-03-15T14:10:00",
        action: "Negative feedback received — escalated to GM",
        by: "System",
      },
    ],
    notes: [
      {
        id: "n1",
        text: "Customer very upset about scratches. Needs personal touch.",
        author: "Marcus Chen",
        createdAt: "2026-03-15T15:00:00",
      },
    ],
    tasks: [
      {
        id: "t1",
        title: "Schedule detail team for scratch repair",
        assignedTo: "Service Dept",
        dueDate: "2026-03-18",
        completed: false,
      },
      {
        id: "t2",
        title: "Expedite second key fob order",
        assignedTo: "Parts Dept",
        dueDate: "2026-03-19",
        completed: false,
      },
    ],
    messages: [
      {
        id: "m1",
        from: "system",
        channel: "system",
        content: "Automated 24h SMS sent to customer.",
        timestamp: "2026-03-09T09:00:00",
        senderName: "System",
      },
      {
        id: "m2",
        from: "system",
        channel: "system",
        content: "7-day follow-up email sent.",
        timestamp: "2026-03-15T09:00:00",
        senderName: "System",
      },
      {
        id: "m3",
        from: "customer",
        channel: "email",
        content:
          "Very disappointed with the delivery process. Vehicle had scratches on the hood and nobody seemed to care. Still waiting on my second key fob.",
        timestamp: "2026-03-15T14:00:00",
        senderName: "Robert Kinsley",
      },
      {
        id: "m4",
        from: "dealer",
        channel: "phone",
        content:
          "Called Robert to discuss the scratches. He was upset but willing to bring the car in. Promised to expedite the key fob.",
        timestamp: "2026-03-15T16:00:00",
        senderName: "Dwayne Brooks",
      },
    ],
    aiDraft:
      "Dear Robert,\n\nThank you for sharing your feedback. I'm truly sorry to hear about the scratches on your new Q7 and the delay with your second key fob. This is not the standard we hold ourselves to.\n\nI'd like to personally ensure both issues are resolved. I've scheduled our detail team to address the scratches at your earliest convenience, and I'm expediting the key fob order.\n\nCould we schedule a time this week for you to bring the vehicle in? I want to make this right.\n\nWarm regards,\n[GM Name]",
  },
  {
    id: "c4",
    name: "Priya Sharma",
    email: "priya.s@email.com",
    phone: "(555) 221-4455",
    vehicle: "2026 Lexus RX 350",
    vehicleYear: 2026,
    saleDate: "2026-03-12",
    salesperson: "Lisa Nguyen",
    status: "active",
    sentimentScore: null,
    feedback: null,
    sequence: [
      { label: "Sale", type: "sale", status: "completed", completedAt: "2026-03-12T16:00:00" },
      { label: "24h SMS", type: "sms", status: "completed", completedAt: "2026-03-13T16:00:00" },
      { label: "7d Email", type: "email", status: "completed", completedAt: "2026-03-19T16:00:00" },
      {
        label: "Review Link",
        type: "review_link",
        status: "waiting",
        scheduledAt: "2026-03-19T18:00:00",
        countdown: "2h",
      },
      { label: "Outcome", type: "outcome", status: "pending" },
    ],
    actionLog: [],
    aiDraft: null,
    notes: [],
    tasks: [],
    messages: [],
  },
  {
    id: "c5",
    name: "Derek Thompson",
    email: "derek.t@email.com",
    phone: "(555) 998-3322",
    vehicle: "2026 Tesla Model Y",
    vehicleYear: 2026,
    saleDate: "2026-03-05",
    salesperson: "Marcus Chen",
    status: "completed",
    sentimentScore: 4,
    feedback:
      "Good experience overall. Marcus was knowledgeable. Paperwork took a bit long but everything else was smooth.",
    sequence: [
      { label: "Sale", type: "sale", status: "completed", completedAt: "2026-03-05T10:00:00" },
      { label: "24h SMS", type: "sms", status: "completed", completedAt: "2026-03-06T10:00:00" },
      { label: "7d Email", type: "email", status: "completed", completedAt: "2026-03-12T10:00:00" },
      {
        label: "Review Link",
        type: "review_link",
        status: "completed",
        completedAt: "2026-03-12T15:00:00",
      },
      { label: "Outcome", type: "outcome", status: "positive" },
    ],
    actionLog: [
      { date: "2026-03-12T15:00:00", action: "Review link sent to Google", by: "System" },
    ],
    messages: [],
    aiDraft: null,
    notes: [],
    tasks: [],
  },
  {
    id: "c6",
    name: "Monica Ellis",
    email: "monica.e@email.com",
    phone: "(555) 445-7711",
    vehicle: "2025 Honda CR-V",
    vehicleYear: 2025,
    saleDate: "2026-03-06",
    salesperson: "Sarah Palmer",
    status: "at-risk",
    sentimentScore: 1,
    feedback:
      "Worst car buying experience ever. Was pressured into add-ons I didn't want. Finance took 3 hours. Never coming back.",
    sequence: [
      { label: "Sale", type: "sale", status: "completed", completedAt: "2026-03-06T13:00:00" },
      { label: "24h SMS", type: "sms", status: "completed", completedAt: "2026-03-07T13:00:00" },
      { label: "7d Email", type: "email", status: "completed", completedAt: "2026-03-13T13:00:00" },
      {
        label: "Review Link",
        type: "review_link",
        status: "completed",
        completedAt: "2026-03-13T19:00:00",
      },
      { label: "Outcome", type: "outcome", status: "negative" },
    ],
    actionLog: [
      {
        date: "2026-03-13T19:05:00",
        action: "Negative feedback received — escalated to GM",
        by: "System",
      },
      {
        date: "2026-03-14T09:00:00",
        action: "GM reviewed case — assigned to Sarah Palmer for follow-up",
        by: "GM",
      },
    ],
    notes: [
      {
        id: "n2",
        text: "GM flagged this as priority. Customer threatened social media review.",
        author: "GM",
        createdAt: "2026-03-14T09:30:00",
      },
      {
        id: "n3",
        text: "Sarah reached out — customer did not pick up.",
        author: "Sarah Palmer",
        createdAt: "2026-03-14T14:00:00",
      },
    ],
    tasks: [
      {
        id: "t3",
        title: "Review add-on charges and issue refund if applicable",
        assignedTo: "Finance Dept",
        dueDate: "2026-03-17",
        completed: false,
      },
      {
        id: "t4",
        title: "Follow up call attempt #2",
        assignedTo: "Sarah Palmer",
        dueDate: "2026-03-18",
        completed: false,
      },
    ],
    messages: [
      {
        id: "m5",
        from: "system",
        channel: "system",
        content: "Automated 24h SMS sent to customer.",
        timestamp: "2026-03-07T13:00:00",
        senderName: "System",
      },
      {
        id: "m6",
        from: "system",
        channel: "system",
        content: "7-day follow-up email sent.",
        timestamp: "2026-03-13T13:00:00",
        senderName: "System",
      },
      {
        id: "m7",
        from: "customer",
        channel: "email",
        content:
          "Worst car buying experience ever. Was pressured into add-ons I didn't want. Finance took 3 hours. Never coming back.",
        timestamp: "2026-03-13T19:00:00",
        senderName: "Monica Ellis",
      },
      {
        id: "m8",
        from: "dealer",
        channel: "phone",
        content:
          "Attempted call — no answer. Left voicemail apologizing and requesting a callback.",
        timestamp: "2026-03-14T14:00:00",
        senderName: "Sarah Palmer",
      },
      {
        id: "m9",
        from: "dealer",
        channel: "email",
        content:
          "Sent follow-up email acknowledging the complaint and offering to review the add-on charges.",
        timestamp: "2026-03-15T09:00:00",
        senderName: "Sarah Palmer",
      },
    ],
    aiDraft:
      "Dear Monica,\n\nI sincerely apologize for the experience you had at our dealership. What you described is completely unacceptable and not reflective of the service we strive to provide.\n\nI would like to personally review the add-ons discussed during your purchase and ensure you are only paying for what you truly wanted. Additionally, I want to understand what went wrong with the finance process so we can prevent this from happening again.\n\nWould you be available for a call this week? I want to earn back your trust.\n\nSincerely,\n[GM Name]",
  },
  {
    id: "c7",
    name: "Chris Donovan",
    email: "chris.d@email.com",
    phone: "(555) 662-8899",
    vehicle: "2026 Ford Bronco",
    vehicleYear: 2026,
    saleDate: "2026-03-14",
    salesperson: "Dwayne Brooks",
    status: "active",
    sentimentScore: null,
    feedback: null,
    sequence: [
      { label: "Sale", type: "sale", status: "completed", completedAt: "2026-03-14T11:00:00" },
      { label: "24h SMS", type: "sms", status: "completed", completedAt: "2026-03-15T11:00:00" },
      { label: "7d Email", type: "email", status: "skipped" },
      {
        label: "Review Link",
        type: "review_link",
        status: "waiting",
        scheduledAt: "2026-03-21T11:00:00",
        countdown: "4d",
      },
      { label: "Outcome", type: "outcome", status: "pending" },
    ],
    actionLog: [],
    aiDraft: null,
    notes: [],
    tasks: [],
    messages: [],
  },
  {
    id: "c8",
    name: "Yuki Tanaka",
    email: "yuki.t@email.com",
    phone: "(555) 113-5544",
    vehicle: "2026 Toyota Camry",
    vehicleYear: 2026,
    saleDate: "2026-03-16",
    salesperson: "Lisa Nguyen",
    status: "active",
    sentimentScore: null,
    feedback: null,
    sequence: [
      { label: "Sale", type: "sale", status: "completed", completedAt: "2026-03-16T15:00:00" },
      {
        label: "24h SMS",
        type: "sms",
        status: "waiting",
        scheduledAt: "2026-03-17T15:00:00",
        countdown: "3h",
      },
      { label: "7d Email", type: "email", status: "pending" },
      { label: "Review Link", type: "review_link", status: "pending" },
      { label: "Outcome", type: "outcome", status: "pending" },
    ],
    actionLog: [],
    messages: [],
    aiDraft: null,
    notes: [],
    tasks: [],
  },
  {
    id: "c9",
    name: "William Grant",
    email: "will.g@email.com",
    phone: "(555) 778-2233",
    vehicle: "2025 Chevrolet Tahoe",
    vehicleYear: 2025,
    saleDate: "2026-03-02",
    salesperson: "Marcus Chen",
    status: "resolved",
    sentimentScore: 2,
    feedback:
      "Had issues with the infotainment system not working on delivery day. Took 2 visits to get it fixed.",
    sequence: [
      { label: "Sale", type: "sale", status: "completed", completedAt: "2026-03-02T10:00:00" },
      { label: "24h SMS", type: "sms", status: "completed", completedAt: "2026-03-03T10:00:00" },
      { label: "7d Email", type: "email", status: "completed", completedAt: "2026-03-09T10:00:00" },
      {
        label: "Review Link",
        type: "review_link",
        status: "completed",
        completedAt: "2026-03-09T17:00:00",
      },
      { label: "Outcome", type: "outcome", status: "negative" },
    ],
    actionLog: [
      {
        date: "2026-03-09T17:05:00",
        action: "Negative feedback received — escalated to GM",
        by: "System",
      },
      {
        date: "2026-03-10T08:00:00",
        action: "Called customer — scheduled service visit",
        by: "Marcus Chen",
      },
      {
        date: "2026-03-12T14:00:00",
        action: "Infotainment issue resolved — customer satisfied",
        by: "Service",
      },
      { date: "2026-03-12T15:00:00", action: "Case marked as resolved", by: "Marcus Chen" },
    ],
    messages: [],
    aiDraft: null,
    notes: [
      {
        id: "n5",
        text: "Infotainment was a known issue with this batch. Service resolved it.",
        author: "Service",
        createdAt: "2026-03-12T14:30:00",
      },
    ],
    tasks: [
      {
        id: "t6",
        title: "Send follow-up satisfaction check",
        assignedTo: "Marcus Chen",
        dueDate: "2026-03-19",
        completed: false,
      },
    ],
  },
  {
    id: "c10",
    name: "Sandra Liu",
    email: "sandra.l@email.com",
    phone: "(555) 554-9900",
    vehicle: "2026 Volvo XC90",
    vehicleYear: 2026,
    saleDate: "2026-03-11",
    salesperson: "Sarah Palmer",
    status: "completed",
    sentimentScore: 5,
    feedback: "Perfect! The whole team was incredible. Already told my sister to come buy here.",
    sequence: [
      { label: "Sale", type: "sale", status: "completed", completedAt: "2026-03-11T14:00:00" },
      { label: "24h SMS", type: "sms", status: "completed", completedAt: "2026-03-12T14:00:00" },
      { label: "7d Email", type: "email", status: "completed", completedAt: "2026-03-17T09:00:00" },
      {
        label: "Review Link",
        type: "review_link",
        status: "completed",
        completedAt: "2026-03-17T10:00:00",
      },
      { label: "Outcome", type: "outcome", status: "positive" },
    ],
    actionLog: [
      { date: "2026-03-17T10:00:00", action: "Review link sent to Google", by: "System" },
    ],
    messages: [],
    aiDraft: null,
    notes: [],
    tasks: [],
  },
  {
    id: "c11",
    name: "Marcus Williams",
    email: "marcus.w@email.com",
    phone: "(555) 887-1122",
    vehicle: "2026 Porsche Cayenne",
    vehicleYear: 2026,
    saleDate: "2026-03-13",
    salesperson: "Dwayne Brooks",
    status: "active",
    sentimentScore: null,
    feedback: null,
    sequence: [
      { label: "Sale", type: "sale", status: "completed", completedAt: "2026-03-13T16:30:00" },
      { label: "24h SMS", type: "sms", status: "completed", completedAt: "2026-03-14T16:30:00" },
      { label: "7d Email", type: "email", status: "completed", completedAt: "2026-03-20T16:30:00" },
      {
        label: "Review Link",
        type: "review_link",
        status: "completed",
        completedAt: "2026-03-20T17:15:00",
      },
      { label: "Outcome", type: "outcome", status: "waiting", countdown: "1d" },
    ],
    actionLog: [],
    messages: [],
    aiDraft: null,
    notes: [],
    tasks: [],
  },
  {
    id: "c12",
    name: "Karen O'Brien",
    email: "karen.ob@email.com",
    phone: "(555) 223-6677",
    vehicle: "2025 Hyundai Palisade",
    vehicleYear: 2025,
    saleDate: "2026-03-07",
    salesperson: "Lisa Nguyen",
    status: "completed",
    sentimentScore: 4,
    feedback:
      "Lisa was wonderful. Only minor hiccup was the wait for finance, but otherwise a great experience.",
    sequence: [
      { label: "Sale", type: "sale", status: "completed", completedAt: "2026-03-07T12:00:00" },
      { label: "24h SMS", type: "sms", status: "completed", completedAt: "2026-03-08T12:00:00" },
      { label: "7d Email", type: "email", status: "completed", completedAt: "2026-03-14T12:00:00" },
      {
        label: "Review Link",
        type: "review_link",
        status: "completed",
        completedAt: "2026-03-14T18:00:00",
      },
      { label: "Outcome", type: "outcome", status: "positive" },
    ],
    actionLog: [
      { date: "2026-03-14T18:00:00", action: "Review link sent to Google", by: "System" },
    ],
    messages: [],
    aiDraft: null,
    notes: [],
    tasks: [],
  },
  {
    id: "c13",
    name: "Tyler Jackson",
    email: "tyler.j@email.com",
    phone: "(555) 990-4433",
    vehicle: "2026 RAM 1500",
    vehicleYear: 2026,
    saleDate: "2026-03-09",
    salesperson: "Marcus Chen",
    status: "at-risk",
    sentimentScore: 2,
    feedback:
      "The truck is great but the sales team promised free floor mats and a bed liner that I never received. Feeling like I got the runaround.",
    sequence: [
      { label: "Sale", type: "sale", status: "completed", completedAt: "2026-03-09T14:00:00" },
      { label: "24h SMS", type: "sms", status: "completed", completedAt: "2026-03-10T14:00:00" },
      { label: "7d Email", type: "email", status: "completed", completedAt: "2026-03-16T14:00:00" },
      {
        label: "Review Link",
        type: "review_link",
        status: "completed",
        completedAt: "2026-03-16T20:00:00",
      },
      { label: "Outcome", type: "outcome", status: "negative" },
    ],
    actionLog: [
      {
        date: "2026-03-16T20:05:00",
        action: "Negative feedback received — escalated to GM",
        by: "System",
      },
    ],
    notes: [
      {
        id: "n4",
        text: "Confirmed floor mats and bed liner were on the deal sheet.",
        author: "Marcus Chen",
        createdAt: "2026-03-16T21:00:00",
      },
    ],
    tasks: [
      {
        id: "t5",
        title: "Order floor mats and bed liner from parts",
        assignedTo: "Parts Dept",
        dueDate: "2026-03-18",
        completed: false,
      },
    ],
    messages: [],
    aiDraft:
      "Dear Tyler,\n\nThank you for your feedback about your new RAM 1500. I apologize for the confusion regarding the floor mats and bed liner. I've looked into your deal and can confirm these were part of your agreement.\n\nI've already placed the order for both items and they should arrive within 3-5 business days. I'll personally call you to schedule the installation at your convenience.\n\nThank you for your patience, and I hope you're enjoying the truck otherwise!\n\nBest,\n[GM Name]",
  },
  {
    id: "c14",
    name: "Natalie Russo",
    email: "nat.r@email.com",
    phone: "(555) 441-2288",
    vehicle: "2026 Kia Telluride",
    vehicleYear: 2026,
    saleDate: "2026-03-16",
    salesperson: "Sarah Palmer",
    status: "active",
    sentimentScore: null,
    feedback: null,
    sequence: [
      { label: "Sale", type: "sale", status: "completed", completedAt: "2026-03-16T10:00:00" },
      {
        label: "24h SMS",
        type: "sms",
        status: "waiting",
        scheduledAt: "2026-03-17T10:00:00",
        countdown: "8h",
      },
      { label: "7d Email", type: "email", status: "pending" },
      { label: "Review Link", type: "review_link", status: "pending" },
      { label: "Outcome", type: "outcome", status: "pending" },
    ],
    actionLog: [],
    aiDraft: null,
    notes: [],
    tasks: [],
    messages: [],
  },
  {
    id: "c15",
    name: "David Park",
    email: "david.p@email.com",
    phone: "(555) 667-3344",
    vehicle: "2026 Genesis GV70",
    vehicleYear: 2026,
    saleDate: "2026-03-04",
    salesperson: "Dwayne Brooks",
    status: "completed",
    sentimentScore: 5,
    feedback:
      "Dwayne made the entire process effortless. From test drive to signing, everything was top-notch. Best dealership experience I've ever had.",
    sequence: [
      { label: "Sale", type: "sale", status: "completed", completedAt: "2026-03-04T15:00:00" },
      { label: "24h SMS", type: "sms", status: "completed", completedAt: "2026-03-05T15:00:00" },
      { label: "7d Email", type: "email", status: "completed", completedAt: "2026-03-11T15:00:00" },
      {
        label: "Review Link",
        type: "review_link",
        status: "completed",
        completedAt: "2026-03-11T16:30:00",
      },
      { label: "Outcome", type: "outcome", status: "positive" },
    ],
    actionLog: [
      { date: "2026-03-11T16:30:00", action: "Review link sent to Google", by: "System" },
    ],
    messages: [],
    aiDraft: null,
    notes: [],
    tasks: [],
  },
];

export type SoldVehicle = {
  id: string;
  vehicle: string;
  vehicleYear: number;
  vin: string;
  stockNumber: string;
  saleDate: string;
  salesperson: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  submittedToReviewMax: boolean;
};

export const mockSoldVehicles: SoldVehicle[] = [
  {
    id: "sv1",
    vehicle: "2026 BMW 530i",
    vehicleYear: 2026,
    vin: "WBA53BJ0XR1234567",
    stockNumber: "STK-4821",
    saleDate: "2026-03-17",
    salesperson: "Marcus Chen",
    customerName: "Rachel Foster",
    customerEmail: "rachel.f@email.com",
    customerPhone: "(555) 901-2233",
    submittedToReviewMax: false,
  },
  {
    id: "sv2",
    vehicle: "2026 Audi A6",
    vehicleYear: 2026,
    vin: "WAUC8AFC0RN567890",
    stockNumber: "STK-4822",
    saleDate: "2026-03-17",
    salesperson: "Lisa Nguyen",
    customerName: "Thomas Rivera",
    customerEmail: "tom.r@email.com",
    customerPhone: "(555) 334-7788",
    submittedToReviewMax: false,
  },
  {
    id: "sv3",
    vehicle: "2025 Toyota Highlander",
    vehicleYear: 2025,
    vin: "5TDKK3DC0RS123456",
    stockNumber: "STK-4815",
    saleDate: "2026-03-16",
    salesperson: "Dwayne Brooks",
    customerName: "Amanda Chen",
    customerEmail: "amanda.c@email.com",
    customerPhone: "(555) 221-9900",
    submittedToReviewMax: false,
  },
  {
    id: "sv4",
    vehicle: "2026 Honda Accord",
    vehicleYear: 2026,
    vin: "1HGCV1F34RA789012",
    stockNumber: "STK-4818",
    saleDate: "2026-03-16",
    salesperson: "Sarah Palmer",
    customerName: "Kevin Brooks",
    customerEmail: "kevin.b@email.com",
    customerPhone: "(555) 887-4455",
    submittedToReviewMax: false,
  },
  {
    id: "sv5",
    vehicle: "2026 Mazda CX-90",
    vehicleYear: 2026,
    vin: "JM3KKBHY0R0345678",
    stockNumber: "STK-4810",
    saleDate: "2026-03-15",
    salesperson: "Marcus Chen",
    customerName: "Diana Lopez",
    customerEmail: "diana.l@email.com",
    customerPhone: "(555) 665-3311",
    submittedToReviewMax: false,
  },
  {
    id: "sv6",
    vehicle: "2025 Ford Explorer",
    vehicleYear: 2025,
    vin: "1FMSK8DH0RGA12345",
    stockNumber: "STK-4808",
    saleDate: "2026-03-15",
    salesperson: "Dwayne Brooks",
    customerName: "Brian Mitchell",
    customerEmail: "brian.m@email.com",
    customerPhone: "(555) 442-6677",
    submittedToReviewMax: false,
  },
];

export const pulseStats = {
  sequencesSentToday: 8,
  openRate: 72,
  avgSentiment: 3.8,
  atRiskTickets: mockCustomers.filter((c) => c.status === "at-risk").length,
};

export const salespersonList = ["All", ...new Set(mockCustomers.map((c) => c.salesperson))];

// Customer database for search/select when submitting sold cars
export type CustomerRecord = {
  id: string;
  name: string;
  email: string;
  phone: string;
};

export const mockCustomerDatabase: CustomerRecord[] = [
  { id: "cr1", name: "Rachel Foster", email: "rachel.f@email.com", phone: "(555) 901-2233" },
  { id: "cr2", name: "Thomas Rivera", email: "tom.r@email.com", phone: "(555) 334-7788" },
  { id: "cr3", name: "Amanda Chen", email: "amanda.c@email.com", phone: "(555) 221-9900" },
  { id: "cr4", name: "Kevin Brooks", email: "kevin.b@email.com", phone: "(555) 887-4455" },
  { id: "cr5", name: "Diana Lopez", email: "diana.l@email.com", phone: "(555) 665-3311" },
  { id: "cr6", name: "Brian Mitchell", email: "brian.m@email.com", phone: "(555) 442-6677" },
  { id: "cr7", name: "James Whitfield", email: "james.w@email.com", phone: "(555) 234-1100" },
  { id: "cr8", name: "Angela Martinez", email: "angela.m@email.com", phone: "(555) 876-2211" },
  { id: "cr9", name: "Robert Kinsley", email: "rob.k@email.com", phone: "(555) 334-9988" },
  { id: "cr10", name: "Priya Sharma", email: "priya.s@email.com", phone: "(555) 221-4455" },
  { id: "cr11", name: "Derek Thompson", email: "derek.t@email.com", phone: "(555) 998-3322" },
  { id: "cr12", name: "Monica Ellis", email: "monica.e@email.com", phone: "(555) 445-7711" },
  { id: "cr13", name: "Sandra Liu", email: "sandra.l@email.com", phone: "(555) 554-9900" },
  { id: "cr14", name: "William Grant", email: "will.g@email.com", phone: "(555) 778-2233" },
  { id: "cr15", name: "Tyler Jackson", email: "tyler.j@email.com", phone: "(555) 990-4433" },
  { id: "cr16", name: "Natalie Russo", email: "nat.r@email.com", phone: "(555) 441-2288" },
  { id: "cr17", name: "David Park", email: "david.p@email.com", phone: "(555) 667-3344" },
  { id: "cr18", name: "Susan Wright", email: "susan.w@email.com", phone: "(555) 332-1100" },
  { id: "cr19", name: "Michael Torres", email: "michael.t@email.com", phone: "(555) 778-9944" },
  { id: "cr20", name: "Linda Hayes", email: "linda.h@email.com", phone: "(555) 556-2277" },
];

// ============ Live Reviews (Google + Yelp) ============
export type ReviewSource = "google" | "yelp";

export type LiveReview = {
  id: string;
  source: ReviewSource;
  authorName: string;
  authorAvatar?: string;
  rating: number; // 1-5
  text: string;
  postedAt: string; // ISO
  reply?: { text: string; postedAt: string } | null;
  language?: string;
  url?: string;
};

const now = Date.now();
const minsAgo = (m: number) => new Date(now - m * 60_000).toISOString();

export const mockLiveReviews: LiveReview[] = [
  {
    id: "g1",
    source: "google",
    authorName: "Marcus Whitfield",
    rating: 5,
    text: "Absolutely flawless experience from start to finish. Tyler made the whole process feel effortless — no pressure, just real answers. Drove off in my new RAV4 in under two hours. Best dealership I've ever worked with.",
    postedAt: minsAgo(7),
    reply: null,
  },
  {
    id: "g2",
    source: "google",
    authorName: "Priya Sharma",
    rating: 5,
    text: "I've bought 3 cars from here over the years and they keep getting better. Service department is honest and transparent. Highly recommend asking for Sandra.",
    postedAt: minsAgo(42),
    reply: {
      text: "Thank you Priya! It was wonderful seeing you again. — Drivee Team",
      postedAt: minsAgo(30),
    },
  },
  {
    id: "y1",
    source: "yelp",
    authorName: "Derek T.",
    rating: 4,
    text: "Solid experience overall. Negotiation was fair and they didn't play games on the trade-in value. Knock off a star for the wait at financing.",
    postedAt: minsAgo(95),
    reply: null,
  },
  {
    id: "g3",
    source: "google",
    authorName: "Linda Hayes",
    rating: 2,
    text: "Disappointed. The car I came in for was already sold but they didn't tell me until I drove 45 minutes to the lot. Then they tried to upsell me on something out of my budget.",
    postedAt: minsAgo(180),
    reply: null,
  },
  {
    id: "y2",
    source: "yelp",
    authorName: "Amanda C.",
    rating: 5,
    text: "Came in skeptical, left a believer. The team listened, didn't pressure, and got me into a payment that actually works for my budget. Will be back.",
    postedAt: minsAgo(240),
    reply: {
      text: "So glad we could help, Amanda. Welcome to the family!",
      postedAt: minsAgo(180),
    },
  },
  {
    id: "g4",
    source: "google",
    authorName: "Robert Kinsley",
    rating: 5,
    text: "Service team went above and beyond — caught a recall I didn't even know about. These folks treat you right.",
    postedAt: minsAgo(420),
    reply: null,
  },
  {
    id: "y3",
    source: "yelp",
    authorName: "James W.",
    rating: 3,
    text: "Average experience. Sales rep was friendly enough but follow-up after the purchase has been spotty.",
    postedAt: minsAgo(720),
    reply: null,
  },
  {
    id: "g5",
    source: "google",
    authorName: "Natalie Russo",
    rating: 5,
    text: "First time buying a car alone and they made it stress-free. Walked me through every line of paperwork. 10/10.",
    postedAt: minsAgo(1440),
    reply: { text: "Thank you Natalie — congrats again on the new ride!", postedAt: minsAgo(1380) },
  },
];

export type LiveReviewsSummary = {
  source: ReviewSource;
  rating: number;
  totalReviews: number;
  newThisWeek: number;
  unanswered: number;
  profileUrl: string;
  connected: boolean;
};

export const mockReviewSummaries: LiveReviewsSummary[] = [
  {
    source: "google",
    rating: 4.7,
    totalReviews: 1284,
    newThisWeek: 23,
    unanswered: 6,
    profileUrl: "https://business.google.com",
    connected: false,
  },
  {
    source: "yelp",
    rating: 4.3,
    totalReviews: 312,
    newThisWeek: 4,
    unanswered: 2,
    profileUrl: "https://yelp.com",
    connected: false,
  },
];
