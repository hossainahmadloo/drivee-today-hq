export type TimelineItem = { time: string; title: string; description?: string };
export type FeatureCard = { title: string; description: string; icon: string };
export type FormField = {
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "number" | "textarea";
  placeholder?: string;
  required?: boolean;
};
export type Agent = { name: string; icon: string; angle: number };
export type ChatBubble = { from: "customer" | "ai"; text: string; at: string };
export type AiStatus = { label: string; at: string };
export type StatMini = { title: string; description: string; icon: string };
export type DataLabel = { text: string; angle: number; radius: number };
export type PillarCard = { title: string; copy: string; icon: string };

export type DemoTemp = "Cold" | "Warm" | "Hot";
export type DemoStep = {
  customer: string;
  ai: string;
  intent: string;
  stage: string;
  action: string;
  nextStep: string;
  handoff: string;
  temperature: DemoTemp;
};
export type DemoScenario = {
  id: string;
  title: string;
  scenario: string;
  icon: string;
  steps: DemoStep[];
};

export const v2LaunchConfig = {
  // Hero
  badge: "Drivee AI V2 Launch",
  launchTitle: "A New Era in Dealership AI Is Here",
  launchTagline: "Faster. Smarter. More Intelligent.",
  launchSubtitle:
    "Built to understand your dealership, personalize every conversation, and keep every lead moving 24/7.",
  trustLine: "Built from real dealer feedback, real conversations, and real dealership workflows.",

  // Banner (dashboard)
  bannerHeadline: "Drivee AI V2 is coming.",
  bannerSubcopy:
    "The next-generation AI system built to think, respond, and follow up like your best dealership team member.",

  // Set the launch date (configurable). Static so SSR and client match.
  launchDate: "2026-05-26T16:00:00.000Z",
  videoUrl: "",

  ctaPrimary: { label: "Request Early Access", action: "early-access" as const },
  ctaSecondary: { label: "Watch Launch Preview", action: "watch-preview" as const },
  bookingUrl: "https://cal.com/drivee/v2-walkthrough",
  earlyAccessSeats: 50,
  earlyAccessClaimed: 37,

  // Agents orbiting the AI core
  agents: [
    { name: "Sales Agent", icon: "Car", angle: 270 },
    { name: "AI Voice", icon: "Mic", angle: 315 },
    { name: "Finance Agent", icon: "Banknote", angle: 0 },
    { name: "Shipping Agent", icon: "Truck", angle: 45 },
    { name: "Trade-In Agent", icon: "Repeat", angle: 90 },
    { name: "Review Max", icon: "Star", angle: 135 },
    { name: "Service Agent", icon: "Wrench", angle: 180 },
    { name: "Human Handoff", icon: "UserRound", angle: 225 },
  ] as Agent[],

  // Floating data labels around the orb
  dataLabels: [
    { text: "Intent detected", angle: 25, radius: 56 },
    { text: "Appointment opportunity", angle: 110, radius: 58 },
    { text: "Human handoff ready", angle: 200, radius: 56 },
    { text: "Lead priority updated", angle: 250, radius: 60 },
    { text: "Follow-up scheduled", angle: 335, radius: 57 },
  ] as DataLabel[],

  // 3 cinematic pillar cards (Built for the AI-First Dealership)
  pillars: [
    { title: "Speed", copy: "Respond to leads in seconds, even after hours.", icon: "Zap" },
    {
      title: "Intelligence",
      copy: "Understand intent, context, urgency, and customer behavior.",
      icon: "Brain",
    },
    {
      title: "Control",
      copy: "Customize how AI works for each rooftop, team, and workflow.",
      icon: "SlidersHorizontal",
    },
  ] as PillarCard[],

  founderStats: [
    {
      title: "Built from real dealer conversations",
      description: "Shaped by 1,000+ hours of feedback.",
      icon: "MessageCircle",
    },
    {
      title: "Designed for multi-rooftop operations",
      description: "Per-rooftop rules and controls.",
      icon: "Building2",
    },
    {
      title: "Powered by enhanced AI workflows",
      description: "Specialized agents + handoff.",
      icon: "Workflow",
    },
  ] as StatMini[],

  conversation: [
    { from: "customer", text: "Hey, is the 2024 RAV4 XLE still available?", at: "7:42 PM" },
    {
      from: "ai",
      text: "Hi Marcus — yes, the silver XLE with 12k miles is on the lot. Want me to hold it for you?",
      at: "7:43 PM",
    },
    { from: "customer", text: "Maybe. What's the out-the-door on it?", at: "7:44 PM" },
    {
      from: "ai",
      text: "I can have a manager send a quick OTD breakdown in the morning. Want to swing by tomorrow to see it?",
      at: "7:47 PM",
    },
    { from: "customer", text: "Yeah, 11am works.", at: "7:48 PM" },
    {
      from: "ai",
      text: "Booked. You'll get a confirmation text and the keys will be ready 🙌",
      at: "7:49 PM",
    },
  ] as ChatBubble[],

  aiStatuses: [
    { label: "New lead detected", at: "7:42 PM" },
    { label: "Intent understood", at: "7:44 PM" },
    { label: "Vehicle interest confirmed", at: "7:45 PM" },
    { label: "Appointment path opened", at: "7:47 PM" },
    { label: "Follow-up scheduled", at: "7:48 PM" },
    { label: "Appointment booked", at: "7:49 PM" },
  ] as AiStatus[],

  timelineItems: [
    { time: "7:42 PM", title: "New lead comes in" },
    { time: "7:42 PM", title: "Drivee AI responds instantly" },
    { time: "7:44 PM", title: "Customer asks if the vehicle is still available" },
    { time: "7:45 PM", title: "AI confirms details and keeps the conversation natural" },
    { time: "7:47 PM", title: "AI detects buying intent" },
    { time: "7:48 PM", title: "AI suggests a visit" },
    { time: "7:49 PM", title: "Appointment booked for tomorrow" },
  ] as TimelineItem[],

  // "What Makes V2 Different" — 6 premium cards
  featureCards: [
    {
      title: "More Human Conversations",
      description: "AI that sounds less robotic and more like a trained dealership team member.",
      icon: "MessageCircle",
    },
    {
      title: "Dealer-Specific Intelligence",
      description:
        "Rules, preferences, tone, inventory behavior, hours, handoff logic, and workflows customized per dealer.",
      icon: "SlidersHorizontal",
    },
    {
      title: "Specialized AI Agents",
      description:
        "Finance, shipping, trade-in, service, review, voice, and sales agents working together inside one system.",
      icon: "Bot",
    },
    {
      title: "Smarter Follow-Up",
      description:
        "AI knows when to re-engage, when to wait, when to escalate, and when to notify your team.",
      icon: "Workflow",
    },
    {
      title: "Human-Controlled AI",
      description:
        "Your team can step in, take over, leave notes, adjust next actions, and guide the AI.",
      icon: "Users",
    },
    {
      title: "Built From Dealer Feedback",
      description:
        "V2 is shaped by real issues, real conversations, and real workflows from Drivee dealers.",
      icon: "Sparkles",
    },
  ] as FeatureCard[],

  earlyAccessFormFields: [
    { name: "name", label: "Your name", type: "text", required: true },
    { name: "dealership", label: "Dealership", type: "text", required: true },
    { name: "email", label: "Work email", type: "email", required: true },
    { name: "phone", label: "Phone", type: "tel" },
    { name: "rooftops", label: "Number of rooftops", type: "number", placeholder: "1" },
    {
      name: "excited",
      label: "What feature are you most excited about?",
      type: "textarea",
      placeholder: "Specialized agents, faster responses, customization…",
    },
  ] as FormField[],

  // Interactive demo scenarios
  demoScenarios: [
    {
      id: "appointment",
      title: "Appointment Booking",
      scenario: "A customer asks if a vehicle is available and wants to come see it.",
      icon: "CalendarDays",
      steps: [
        {
          customer: "Hi, is the 2022 BMW 5 Series still available?",
          ai: "Yes, it looks like the 2022 BMW 5 Series is still available. Are you looking to come see it today or tomorrow?",
          intent: "Vehicle availability",
          stage: "New lead",
          action: "Confirm availability and move toward appointment",
          nextStep: "Offer visit time",
          handoff: "Not needed yet",
          temperature: "Warm",
        },
        {
          customer: "Tomorrow works. I'm free after 3.",
          ai: "Perfect, we can work with that. Would 3:30 or 4:15 be better for you?",
          intent: "Appointment interest",
          stage: "Appointment scheduling",
          action: "Offer specific time options",
          nextStep: "Confirm appointment",
          handoff: "Not needed yet",
          temperature: "Hot",
        },
        {
          customer: "4:15 is good.",
          ai: "Great, I'll set that for 4:15 tomorrow. When you arrive, just ask for our sales team and they'll help you with the BMW.",
          intent: "Appointment confirmed",
          stage: "Booked appointment",
          action: "Confirm visit and prepare handoff",
          nextStep: "Notify dealership team",
          handoff: "Ready",
          temperature: "Hot",
        },
      ],
    },
    {
      id: "trade-in",
      title: "Trade-In Intent",
      scenario: "A customer mentions they have a trade-in and wants to know what it may be worth.",
      icon: "Repeat",
      steps: [
        {
          customer: "I'm interested in the Camry, but I also have a car to trade in.",
          ai: "Absolutely, we can help with that. What's the year, make, and model of your trade?",
          intent: "Trade-in",
          stage: "Evaluating deal",
          action: "Collect trade-in basics",
          nextStep: "Ask for vehicle details",
          handoff: "Not needed yet",
          temperature: "Warm",
        },
        {
          customer: "It's a 2018 Honda Accord EX with about 72,000 miles.",
          ai: "Got it, thank you. Is the Accord in good condition overall, and does it have a clean title?",
          intent: "Trade-in details provided",
          stage: "Trade-in qualification",
          action: "Ask condition and title question",
          nextStep: "Gather key appraisal info",
          handoff: "Not needed yet",
          temperature: "Warm",
        },
        {
          customer: "Yes, clean title and good condition.",
          ai: "Great, that helps. The team can take a closer look and give you a real number when you come in. Would you like to bring it with you for an appraisal?",
          intent: "Trade-in qualified",
          stage: "Ready for appraisal",
          action: "Move toward in-store appraisal",
          nextStep: "Book appointment",
          handoff: "Sales team notified",
          temperature: "Hot",
        },
      ],
    },
    {
      id: "finance",
      title: "Finance Intent",
      scenario: "A customer asks about payments, credit, down payment, or financing options.",
      icon: "Banknote",
      steps: [
        {
          customer: "What kind of monthly payment would I be looking at?",
          ai: "That depends on things like down payment, credit, term, and taxes. Do you have a monthly payment range you're trying to stay near?",
          intent: "Finance/payment question",
          stage: "Payment shopping",
          action: "Gather payment goal",
          nextStep: "Understand budget",
          handoff: "Not needed yet",
          temperature: "Warm",
        },
        {
          customer: "I'd like to stay around $450 a month.",
          ai: "Got it. That gives the team a helpful target. Are you planning to put anything down or trade in a vehicle?",
          intent: "Budget provided",
          stage: "Finance qualification",
          action: "Ask down payment/trade-in",
          nextStep: "Build finance context",
          handoff: "Not needed yet",
          temperature: "Warm",
        },
        {
          customer: "I can put $2,000 down.",
          ai: "Perfect, I'll note that. The finance team can review options around that budget and down payment. Would you like to come in and go over numbers?",
          intent: "Finance-ready lead",
          stage: "Ready for finance conversation",
          action: "Move toward appointment",
          nextStep: "Schedule visit",
          handoff: "Finance team ready",
          temperature: "Hot",
        },
      ],
    },
  ] as DemoScenario[],
};

export type V2LaunchConfig = typeof v2LaunchConfig;
