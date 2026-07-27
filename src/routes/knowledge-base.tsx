import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Brain,
  Play,
  Search,
  CircleDashed,
  AlertTriangle,
  Lock,
  Eye,
  Sparkles,
  ChevronRight,
  Plus,
  Info,
  ArrowDown,
  Send,
  CornerDownRight,
  PanelLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

/* ---------------- Types ---------------- */
type Tier = "T1" | "T2" | "T3" | "onboarding";
type AnswerState = "answered" | "unanswered" | "deferring";
type QType = "yesno" | "multi-select" | "button-group" | "radio" | "range" | "text";

type DisableRule = "no" | "empty";

interface Question {
  id: string;
  number: string;
  tier: Tier;
  type: QType;
  question: string;
  options?: string[];
  value?: any;
  state: AnswerState;
  industryStandard?: string;
  parentId?: string;
  appearsBecause?: string;
  unit?: string;
  placeholder?: string;
  disableChildrenWhen?: DisableRule;
  sectionId?: string;
  isIndustryDefault?: boolean;
}

interface Section {
  id: string;
  label: string;
  total: number;
  answered: number;
  gateQuestionNumber?: string;
  gateQuestionLabel?: string;
  gateAnswer?: "yes" | "no" | null;
}
interface Domain {
  id: string;
  label: string;
  sections: Section[];
  locked?: boolean;
  editLink?: string;
}

/* ---------------- Section metadata ---------------- */
const sectionMeta: Record<string, { title: string; description: string }> = {
  financing: {
    title: "Financing",
    description: "Train Sofia on how your dealership handles credit, lenders, and approvals.",
  },
  leasing: {
    title: "Leasing",
    description: "Train Sofia on lease customers, mileage policies, and term structures.",
  },
  pricing: {
    title: "Pricing & fees",
    description: "Train Sofia on your pricing approach, doc fees, and what's included.",
  },
  "trade-in": {
    title: "Trade-in",
    description: "Train Sofia on how you evaluate, value, and accept trade-in vehicles.",
  },
  shipping: {
    title: "Shipping & delivery",
    description: "Train Sofia on shipping, home delivery, and out-of-state buyers.",
  },
  history: {
    title: "Vehicle history & inspection",
    description: "Train Sofia on Carfax/AutoCheck, title status, and inspections.",
  },
  warranty: {
    title: "Warranty & after sale",
    description:
      "Train Sofia on warranties, returns, satisfaction window, and your service department.",
  },
  "purchase-process": {
    title: "Purchase process",
    description: "Train Sofia on payment methods, paperwork, insurance, and remote purchases.",
  },
  "test-drive": {
    title: "Test drive",
    description: "Train Sofia on test drive scheduling, extended drives, and requirements.",
  },
  hours: {
    title: "Hours & availability",
    description: "Your business hours, address, and walk-in policy.",
  },
  inventory: {
    title: "Inventory & holds",
    description: "Train Sofia on how you hold or reserve vehicles for interested customers.",
  },
  contact: {
    title: "Contact & communication",
    description: "Phone, email, and which communication channels you use.",
  },
  "comm-policy": {
    title: "Communication policy",
    description: "AI disclosure, data sharing, and customer data retention.",
  },
  promotions: {
    title: "Promotions & discounts",
    description: "Discount programs, seasonal events, referrals, and loyalty.",
  },
  about: {
    title: "About the dealership",
    description: "Background, type of dealership, inventory sources, and reviews.",
  },
};

/* ---------------- Mock data ---------------- */
const domains: Domain[] = [
  {
    id: "sales",
    label: "Sales",
    sections: [
      {
        id: "financing",
        label: "Financing",
        total: 0,
        answered: 0,
        gateQuestionNumber: "Q1",
        gateQuestionLabel: "Does your dealership offer financing?",
        gateAnswer: "yes",
      },
      {
        id: "leasing",
        label: "Leasing",
        total: 0,
        answered: 0,
        gateQuestionNumber: "Q2",
        gateQuestionLabel: "Do you offer leasing?",
        gateAnswer: "no",
      },
      { id: "pricing", label: "Pricing & fees", total: 0, answered: 0 },
      {
        id: "trade-in",
        label: "Trade-in",
        total: 0,
        answered: 0,
        gateQuestionNumber: "Q10",
        gateQuestionLabel: "Do you accept trade-in vehicles?",
        gateAnswer: null,
      },
    ],
  },
  {
    id: "vehicle",
    label: "Vehicle",
    sections: [
      {
        id: "shipping",
        label: "Shipping & delivery",
        total: 0,
        answered: 0,
        gateQuestionNumber: "Q11",
        gateQuestionLabel: "Do you offer shipping or delivery?",
        gateAnswer: "yes",
      },
      { id: "history", label: "Vehicle history & inspection", total: 0, answered: 0 },
    ],
  },
  {
    id: "after",
    label: "After the sale",
    sections: [{ id: "warranty", label: "Warranty & after sale", total: 0, answered: 0 }],
  },
  {
    id: "purchase",
    label: "Purchase",
    sections: [
      { id: "purchase-process", label: "Purchase process", total: 0, answered: 0 },
      {
        id: "test-drive",
        label: "Test drive",
        total: 0,
        answered: 0,
        gateQuestionNumber: "Q26",
        gateQuestionLabel: "Can a customer schedule a test drive?",
        gateAnswer: "yes",
      },
      { id: "hours", label: "Hours & availability", total: 0, answered: 0 },
      {
        id: "inventory",
        label: "Inventory & holds",
        total: 0,
        answered: 0,
        gateQuestionNumber: "Q30",
        gateQuestionLabel: "Do you hold or reserve vehicles?",
        gateAnswer: "yes",
      },
    ],
  },
  {
    id: "dealership",
    label: "Dealership",
    sections: [
      { id: "contact", label: "Contact & communication", total: 0, answered: 0 },
      { id: "comm-policy", label: "Communication policy", total: 0, answered: 0 },
      {
        id: "promotions",
        label: "Promotions & discounts",
        total: 0,
        answered: 0,
        gateQuestionNumber: "Q38",
        gateQuestionLabel: "Do you offer special discounts or promotions?",
        gateAnswer: "yes",
      },
      { id: "about", label: "About the dealership", total: 0, answered: 0 },
    ],
  },
];

const initialQuestions: Question[] = [
  {
    id: "q1",
    number: "Q1",
    tier: "T2",
    type: "yesno",
    question: "Does your dealership offer financing?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    disableChildrenWhen: "no",
    sectionId: "financing",
  },
  {
    id: "q1_1",
    number: "Q1.1",
    tier: "T2",
    type: "multi-select",
    question: "What types of financing do you offer?",
    options: ["In-house", "Third-party", "BHPH (Buy Here Pay Here)", "Retail Installment"],
    value: ["Third-party", "Retail Installment"],
    state: "answered",
    isIndustryDefault: true,
    parentId: "q1",
    appearsBecause: "Appears because you offer financing in Q1.",
    disableChildrenWhen: "empty",
    sectionId: "financing",
  },
  {
    id: "q1_2",
    number: "Q1.2",
    tier: "T2",
    type: "yesno",
    question:
      "Do you accept third-party pre-approvals? (e.g. Capital One, RoadLoans, customer's own bank)",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q1_1",
    appearsBecause: "Appears because you offer third-party financing in Q1.1.",
    sectionId: "financing",
  },
  {
    id: "q1_3",
    number: "Q1.3",
    tier: "T1",
    type: "multi-select",
    question:
      "Do you offer financing for customers with bad credit, no credit, or past bankruptcy?",
    options: ["Bad credit", "No credit", "Past bankruptcy", "Repossession / Repo"],
    value: null,
    state: "unanswered",
    sectionId: "financing",
  },
  {
    id: "q1_4",
    number: "Q1.4",
    tier: "T2",
    type: "multi-select",
    question: "Do you have a special program for first-time buyers or recent graduates?",
    options: ["First-time buyer", "Recent graduate"],
    value: ["First-time buyer"],
    state: "answered",
    isIndustryDefault: true,
    sectionId: "financing",
  },
  {
    id: "q1_5",
    number: "Q1.5",
    tier: "T3",
    type: "multi-select",
    question: "Which banks and credit unions do you work with for auto loans?",
    options: ["Credit Unions (CUDL)", "Major Banks", "Sub-prime Lenders"],
    value: ["Credit Unions (CUDL)", "Major Banks"],
    state: "answered",
    isIndustryDefault: true,
    sectionId: "financing",
  },
  {
    id: "q1_6",
    number: "Q1.6",
    tier: "T2",
    type: "multi-select",
    question:
      "What does a customer need to bring if financing through their own bank or credit union?",
    options: [
      "Pre-approval letter from bank",
      "Driver's license",
      "Pay stubs",
      "Proof of residency",
      "Insurance card",
    ],
    value: [
      "Pre-approval letter from bank",
      "Driver's license",
      "Pay stubs",
      "Proof of residency",
      "Insurance card",
    ],
    state: "answered",
    isIndustryDefault: true,
    sectionId: "financing",
  },
  {
    id: "q1_7",
    number: "Q1.7",
    tier: "T2",
    type: "range",
    question: "What are the typical APR ranges you offer?",
    value: { min: 6.9, max: 24.9 },
    unit: "%",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "financing",
  },
  {
    id: "q1_7b",
    number: "Q1.7b",
    tier: "T2",
    type: "multi-select",
    question: "What are the typical loan term lengths you offer?",
    options: ["60 months", "72 months", "84 months"],
    value: ["60 months", "72 months"],
    state: "answered",
    isIndustryDefault: true,
    sectionId: "financing",
  },
  {
    id: "q1_8",
    number: "Q1.8",
    tier: "T3",
    type: "button-group",
    question: "Do you finance customers who live out of state?",
    options: ["Nationwide", "Nearby states", "Depends on lender", "No"],
    value: "Nearby states",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "financing",
  },
  {
    id: "q1_9",
    number: "Q1.9",
    tier: "T3",
    type: "button-group",
    question: "What is the minimum employment length required to qualify?",
    options: ["No minimum", "6 months", "12 months", "24 months"],
    value: "6 months",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "financing",
  },
  {
    id: "q1_10",
    number: "Q1.10",
    tier: "T2",
    type: "button-group",
    question: "What is the minimum credit score required for financing?",
    options: ["No minimum", "400", "500", "600+", "700+", "Case by case"],
    value: "Case by case",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "financing",
  },
  {
    id: "q1_11",
    number: "Q1.11",
    tier: "T2",
    type: "multi-select",
    question: "What documents and information are needed for the financing application?",
    options: [
      "Driver's license",
      "2 most recent pay stubs",
      "Proof of residence",
      "Insurance card",
    ],
    value: ["Driver's license", "2 most recent pay stubs", "Proof of residence", "Insurance card"],
    state: "answered",
    isIndustryDefault: true,
    sectionId: "financing",
  },
  {
    id: "q1_12",
    number: "Q1.12",
    tier: "T3",
    type: "button-group",
    question: "Is full-coverage insurance required when financing, or is liability sufficient?",
    options: ["Full coverage required", "Liability sufficient"],
    value: "Full coverage required",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "financing",
  },
  {
    id: "q1_13",
    number: "Q1.13",
    tier: "T2",
    type: "multi-select",
    question:
      "Can a customer purchase or finance with an international license, ITIN, or as a non-citizen?",
    options: ["International license", "ITIN", "Non-citizen"],
    value: ["ITIN"],
    state: "answered",
    isIndustryDefault: true,
    sectionId: "financing",
  },
  {
    id: "q1_14",
    number: "Q1.14",
    tier: "T2",
    type: "radio",
    question: "Will applying for financing trigger a hard credit pull?",
    options: [
      "Hard pull",
      "Soft pull for pre-qualification, hard pull for final approval",
      "Soft pull only",
    ],
    value: "Soft pull for pre-qualification, hard pull for final approval",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "financing",
  },
  {
    id: "q1_15",
    number: "Q1.15",
    tier: "T3",
    type: "yesno",
    question: "Can I finance a vehicle in my business's name?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "financing",
  },
  {
    id: "q1_16",
    number: "Q1.16",
    tier: "T2",
    type: "range",
    question: "What is the typical minimum down payment required?",
    value: { min: 0, max: 20 },
    unit: "%",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "financing",
  },
  {
    id: "q1_17",
    number: "Q1.17",
    tier: "T2",
    type: "yesno",
    question: "Can a trade-in be used as part of the down payment?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "financing",
  },
  {
    id: "q1_18",
    number: "Q1.18",
    tier: "T2",
    type: "yesno",
    question: "Can I add a co-signer to improve approval odds?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    disableChildrenWhen: "no",
    sectionId: "financing",
  },
  {
    id: "q1_19",
    number: "Q1.19",
    tier: "T3",
    type: "yesno",
    question: "Can a co-signer live in a different state than the buyer?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q1_18",
    appearsBecause: "Appears because you accept co-signers in Q1.18.",
    sectionId: "financing",
  },
  {
    id: "q1_20",
    number: "Q1.20",
    tier: "T3",
    type: "button-group",
    question: "Does a co-signer need to be physically present at signing?",
    options: ["In person required", "Remote / e-sign OK"],
    value: "Remote / e-sign OK",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q1_18",
    appearsBecause: "Appears because you accept co-signers in Q1.18.",
    sectionId: "financing",
  },
  {
    id: "q1_21",
    number: "Q1.21",
    tier: "T1",
    type: "yesno",
    question: "Can I get pre-approved for financing before visiting?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "financing",
  },
  {
    id: "q1_22",
    number: "Q1.22",
    tier: "T3",
    type: "text",
    question: "How long does the financing application and approval process typically take?",
    value: "Usually same day",
    placeholder: "e.g. Same day, 24-48 hours",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "financing",
  },
  {
    id: "q1_23",
    number: "Q1.23",
    tier: "T2",
    type: "multi-select",
    question: "How can a customer get help filling out the online application?",
    options: ["By phone", "In person"],
    value: ["By phone", "In person"],
    state: "answered",
    isIndustryDefault: true,
    sectionId: "financing",
  },
  {
    id: "q1_24",
    number: "Q1.24",
    tier: "T3",
    type: "text",
    question: "How can a customer cancel or withdraw a financing application?",
    value:
      "Contact our finance team by phone or email before final approval to withdraw at no cost.",
    placeholder: "Process description",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "financing",
  },
  {
    id: "q2",
    number: "Q2",
    tier: "T2",
    type: "yesno",
    question: "Do you offer leasing?",
    value: "no",
    state: "answered",
    disableChildrenWhen: "no",
    sectionId: "leasing",
  },
  {
    id: "q2_1",
    number: "Q2.1",
    tier: "T3",
    type: "multi-select",
    question: "Do you offer leasing on new vehicles, used vehicles, or both?",
    options: ["New", "Used"],
    value: ["New"],
    state: "answered",
    isIndustryDefault: true,
    parentId: "q2",
    appearsBecause: "Appears because you offer leasing in Q2.",
    sectionId: "leasing",
  },
  {
    id: "q2_2",
    number: "Q2.2",
    tier: "T3",
    type: "button-group",
    question: "Which makes/models are available for lease?",
    options: ["All new inventory", "All used inventory", "Specific makes only"],
    value: "All new inventory",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q2",
    appearsBecause: "Appears because you offer leasing in Q2.",
    sectionId: "leasing",
  },
  {
    id: "q2_3",
    number: "Q2.3",
    tier: "T3",
    type: "multi-select",
    question: "What lease terms do you typically offer?",
    options: ["24 months", "36 months", "39 months", "48 months"],
    value: ["36 months", "48 months"],
    state: "answered",
    isIndustryDefault: true,
    parentId: "q2",
    appearsBecause: "Appears because you offer leasing in Q2.",
    sectionId: "leasing",
  },
  {
    id: "q2_4",
    number: "Q2.4",
    tier: "T3",
    type: "button-group",
    question: "What are typical mileage limits per year?",
    options: ["10,000", "12,000", "15,000"],
    value: "12,000",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q2",
    appearsBecause: "Appears because you offer leasing in Q2.",
    sectionId: "leasing",
  },
  {
    id: "q2_5",
    number: "Q2.5",
    tier: "T3",
    type: "text",
    question: "What happens if a customer exceeds the mileage limit?",
    value: "$0.25 per mile over the agreed limit",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q2",
    appearsBecause: "Appears because you offer leasing in Q2.",
    sectionId: "leasing",
  },
  {
    id: "q2_6",
    number: "Q2.6",
    tier: "T3",
    type: "text",
    question: "What is required as money-down or capitalized cost reduction on a lease?",
    value:
      "First month's payment plus tax, title, and registration. No additional down payment required.",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q2",
    appearsBecause: "Appears because you offer leasing in Q2.",
    sectionId: "leasing",
  },
  {
    id: "q2_7",
    number: "Q2.7",
    tier: "T2",
    type: "button-group",
    question: "What credit score is typically required to qualify for a lease?",
    options: ["No minimum", "600+", "680+", "720+"],
    value: "680+",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q2",
    appearsBecause: "Appears because you offer leasing in Q2.",
    sectionId: "leasing",
  },
  {
    id: "q2_8",
    number: "Q2.8",
    tier: "T3",
    type: "yesno",
    question: "Do you offer leasing to first-time lessees or buyers with limited credit history?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q2",
    appearsBecause: "Appears because you offer leasing in Q2.",
    sectionId: "leasing",
  },
  {
    id: "q2_9",
    number: "Q2.9",
    tier: "T3",
    type: "multi-select",
    question: "What options does a customer have at the end of the lease?",
    options: ["Return", "Buyout", "Re-lease"],
    value: ["Return", "Buyout", "Re-lease"],
    state: "answered",
    isIndustryDefault: true,
    parentId: "q2",
    appearsBecause: "Appears because you offer leasing in Q2.",
    sectionId: "leasing",
  },
  {
    id: "q2_10",
    number: "Q2.10",
    tier: "T3",
    type: "yesno",
    question: "Do you accept lease returns from other dealerships?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q2",
    appearsBecause: "Appears because you offer leasing in Q2.",
    sectionId: "leasing",
  },
  {
    id: "q2_11",
    number: "Q2.11",
    tier: "T3",
    type: "multi-select",
    question: "Can a customer end a lease early?",
    options: [
      "Early termination with fees",
      "Lease transfer allowed",
      "Vehicle purchase as early exit",
    ],
    value: ["Early termination with fees", "Lease transfer allowed"],
    state: "answered",
    isIndustryDefault: true,
    parentId: "q2",
    appearsBecause: "Appears because you offer leasing in Q2.",
    sectionId: "leasing",
  },
  {
    id: "q2_12",
    number: "Q2.12",
    tier: "T3",
    type: "yesno",
    question: "Can a customer trade in their current vehicle when starting a lease?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q2",
    appearsBecause: "Appears because you offer leasing in Q2.",
    sectionId: "leasing",
  },
  {
    id: "q2_13",
    number: "Q2.13",
    tier: "T3",
    type: "yesno",
    question: "Can a customer turn in their leased vehicle early to start a new lease?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q2",
    appearsBecause: "Appears because you offer leasing in Q2.",
    sectionId: "leasing",
  },
  {
    id: "q3",
    number: "Q3",
    tier: "T2",
    type: "button-group",
    question: "Are your prices negotiable, or is this a no-haggle dealership?",
    options: ["Negotiable", "No-haggle"],
    value: "Negotiable",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "pricing",
  },
  {
    id: "q4",
    number: "Q4",
    tier: "T2",
    type: "yesno",
    question: "Do you offer price matching against other dealers?",
    value: "no",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "pricing",
  },
  {
    id: "q5",
    number: "Q5",
    tier: "T3",
    type: "yesno",
    question: "Do you offer a discount for paying in cash?",
    value: "no",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "pricing",
  },
  {
    id: "q6",
    number: "Q6",
    tier: "T1",
    type: "text",
    question: "What is your documentation (doc) fee?",
    value: "$499",
    placeholder: "Enter dollar amount",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "pricing",
  },
  {
    id: "q7",
    number: "Q7",
    tier: "T3",
    type: "text",
    question: "What dealer-added fees should I expect beyond the advertised price?",
    value: "Tax, title, registration, and our doc fee.",
    placeholder: "Describe additional fees",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "pricing",
  },
  {
    id: "q8",
    number: "Q8",
    tier: "T2",
    type: "text",
    question: "What is generally included in your listed prices?",
    value: "Vehicle price plus tax, title, registration, and doc fee.",
    placeholder: "Describe what's included",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "pricing",
  },
  {
    id: "q9",
    number: "Q9",
    tier: "T3",
    type: "text",
    question: "How are sales tax and registration fees calculated?",
    value: "Based on the buyer's state of registration.",
    placeholder: "Describe calculation",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "pricing",
  },
  {
    id: "q10",
    number: "Q10",
    tier: "T2",
    type: "yesno",
    question: "Do you accept trade-in vehicles?",
    value: null,
    state: "unanswered",
    isIndustryDefault: false,
    disableChildrenWhen: "no",
    sectionId: "trade-in",
  },
  {
    id: "q10_1",
    number: "Q10.1",
    tier: "T1",
    type: "multi-select",
    question: "What types of vehicles do you accept as trade-ins?",
    options: ["Up to 10 years old", "Up to 100k miles", "Running condition", "Has a clean title"],
    value: ["Up to 10 years old", "Up to 100k miles", "Running condition", "Has a clean title"],
    state: "answered",
    isIndustryDefault: true,
    parentId: "q10",
    appearsBecause: "Appears because you accept trade-ins in Q10.",
    sectionId: "trade-in",
  },
  {
    id: "q10_2",
    number: "Q10.2",
    tier: "T2",
    type: "multi-select",
    question: "How is the trade-in value of a vehicle determined?",
    options: ["In-person appraisal", "KBB (Kelley Blue Book)", "Black Book", "Carfax Instant"],
    value: ["In-person appraisal", "KBB (Kelley Blue Book)"],
    state: "answered",
    isIndustryDefault: true,
    parentId: "q10",
    appearsBecause: "Appears because you accept trade-ins in Q10.",
    sectionId: "trade-in",
  },
  {
    id: "q10_3",
    number: "Q10.3",
    tier: "T2",
    type: "button-group",
    question: "Can I get an online or instant trade-in valuation?",
    options: ["Yes — online", "Yes — in person only", "No"],
    value: "Yes — online",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q10",
    appearsBecause: "Appears because you accept trade-ins in Q10.",
    sectionId: "trade-in",
  },
  {
    id: "q10_4",
    number: "Q10.4",
    tier: "T2",
    type: "yesno",
    question: "Do you accept trade-ins with an outstanding loan balance (negative equity)?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q10",
    appearsBecause: "Appears because you accept trade-ins in Q10.",
    sectionId: "trade-in",
  },
  {
    id: "q10_5",
    number: "Q10.5",
    tier: "T3",
    type: "yesno",
    question: "Will you buy a vehicle outright even if I'm not purchasing from you?",
    value: "no",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q10",
    appearsBecause: "Appears because you accept trade-ins in Q10.",
    sectionId: "trade-in",
  },
  {
    id: "q11",
    number: "Q11",
    tier: "T1",
    type: "yesno",
    question: "Do you offer shipping or delivery of vehicles to customers?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    disableChildrenWhen: "no",
    sectionId: "shipping",
  },
  {
    id: "q11_1",
    number: "Q11.1",
    tier: "T3",
    type: "multi-select",
    question: "Do you offer home delivery, or is pickup at the dealership required?",
    options: ["Home delivery", "Pickup at dealership"],
    value: ["Home delivery", "Pickup at dealership"],
    state: "answered",
    isIndustryDefault: true,
    parentId: "q11",
    appearsBecause: "Appears because you offer shipping in Q11.",
    sectionId: "shipping",
  },
  {
    id: "q11_2",
    number: "Q11.2",
    tier: "T1",
    type: "button-group",
    question: "Do you ship or deliver vehicles to out-of-state buyers?",
    options: ["Nationwide", "Nearby states", "No"],
    value: "Nationwide",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q11",
    appearsBecause: "Appears because you offer shipping in Q11.",
    sectionId: "shipping",
  },
  {
    id: "q11_3",
    number: "Q11.3",
    tier: "T1",
    type: "multi-select",
    question: "What shipping options do you offer?",
    options: ["Open carrier", "Enclosed", "Expedited"],
    value: ["Open carrier", "Enclosed"],
    state: "answered",
    isIndustryDefault: true,
    parentId: "q11",
    appearsBecause: "Appears because you offer shipping in Q11.",
    sectionId: "shipping",
  },
  {
    id: "q11_4",
    number: "Q11.4",
    tier: "T3",
    type: "yesno",
    question:
      "Can you recommend a third-party transport company if the customer arranges shipping themselves?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q11",
    appearsBecause: "Appears because you offer shipping in Q11.",
    sectionId: "shipping",
  },
  {
    id: "q11_5",
    number: "Q11.5",
    tier: "T2",
    type: "multi-select",
    question: "How is shipping cost calculated?",
    options: ["By distance", "Flat rate", "By vehicle size"],
    value: ["By distance", "By vehicle size"],
    state: "answered",
    isIndustryDefault: true,
    parentId: "q11",
    appearsBecause: "Appears because you offer shipping in Q11.",
    sectionId: "shipping",
  },
  {
    id: "q11_6",
    number: "Q11.6",
    tier: "T1",
    type: "button-group",
    question: "Is shipping included in the price, or is it paid separately by the buyer?",
    options: ["Included", "Buyer pays", "Negotiable"],
    value: "Buyer pays",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q11",
    appearsBecause: "Appears because you offer shipping in Q11.",
    sectionId: "shipping",
  },
  {
    id: "q11_7",
    number: "Q11.7",
    tier: "T1",
    type: "text",
    question: "How long does shipping typically take after purchase?",
    value: "7-14 business days door-to-door",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q11",
    appearsBecause: "Appears because you offer shipping in Q11.",
    sectionId: "shipping",
  },
  {
    id: "q11_8",
    number: "Q11.8",
    tier: "T1",
    type: "text",
    question: "Are vehicles insured during transit, and what happens if damage occurs?",
    value:
      "All vehicles are insured during transit. Damage claims handled with the carrier within 48 hours of delivery.",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q11",
    appearsBecause: "Appears because you offer shipping in Q11.",
    sectionId: "shipping",
  },
  {
    id: "q12",
    number: "Q12",
    tier: "T2",
    type: "multi-select",
    question: "Do you provide free Carfax or AutoCheck history reports for your vehicles?",
    options: ["Free Carfax", "Free AutoCheck"],
    value: ["Free Carfax"],
    state: "answered",
    isIndustryDefault: true,
    sectionId: "history",
  },
  {
    id: "q13",
    number: "Q13",
    tier: "T2",
    type: "multi-select",
    question: "Do you sell vehicles with salvage, rebuilt, or branded titles?",
    options: ["Clean title", "Salvage title", "Rebuilt title", "Other branded titles"],
    value: ["Clean title"],
    state: "answered",
    isIndustryDefault: true,
    sectionId: "history",
  },
  {
    id: "q14",
    number: "Q14",
    tier: "T1",
    type: "button-group",
    question: "Do you allow pre-purchase inspections (PPI) by an outside mechanic?",
    options: ["Yes — on-site only", "Yes — off-site OK", "No"],
    value: "Yes — on-site only",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "history",
  },
  {
    id: "q15",
    number: "Q15",
    tier: "T2",
    type: "button-group",
    question: "Do your vehicles go through an in-house multi-point inspection before sale?",
    options: ["Yes — all vehicles", "Yes — some vehicles", "No"],
    value: "Yes — all vehicles",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "history",
  },
  {
    id: "q16",
    number: "Q16",
    tier: "T2",
    type: "yesno",
    question: "Do you offer any warranties or warranty-like coverage on your vehicles?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    disableChildrenWhen: "no",
    sectionId: "warranty",
  },
  {
    id: "q16_1",
    number: "Q16.1",
    tier: "T2",
    type: "yesno",
    question: "Do you offer Certified Pre-Owned (CPO) vehicles?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q16",
    appearsBecause: "Appears because you offer warranties in Q16.",
    sectionId: "warranty",
  },
  {
    id: "q16_2",
    number: "Q16.2",
    tier: "T2",
    type: "multi-select",
    question: "What types of warranty coverage come with your vehicles?",
    options: ["As-is", "Powertrain", "Limited warranty", "Bumper-to-bumper", "CPO warranty"],
    value: ["Powertrain", "Limited warranty", "CPO warranty"],
    state: "answered",
    isIndustryDefault: true,
    parentId: "q16",
    appearsBecause: "Appears because you offer warranties in Q16.",
    sectionId: "warranty",
  },
  {
    id: "q16_3",
    number: "Q16.3",
    tier: "T2",
    type: "yesno",
    question: "Do you offer extended warranties or service contracts?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q16",
    appearsBecause: "Appears because you offer warranties in Q16.",
    sectionId: "warranty",
  },
  {
    id: "q17",
    number: "Q17",
    tier: "T2",
    type: "multi-select",
    question: "Do you allow returns, exchanges, or have a satisfaction window after purchase?",
    options: ["Return", "Exchange", "Satisfaction window"],
    value: ["Exchange", "Satisfaction window"],
    state: "answered",
    isIndustryDefault: true,
    disableChildrenWhen: "empty",
    sectionId: "warranty",
  },
  {
    id: "q17_1",
    number: "Q17.1",
    tier: "T2",
    type: "button-group",
    question: "What is your return or exchange policy after purchase?",
    options: ["No returns", "Money-back", "Exchange only"],
    value: "Exchange only",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q17",
    appearsBecause: "Appears because you allow returns or exchanges in Q17.",
    sectionId: "warranty",
  },
  {
    id: "q17_2",
    number: "Q17.2",
    tier: "T2",
    type: "button-group",
    question: "Is there a satisfaction guarantee or cool-off window after purchase?",
    options: ["3 days", "5 days", "7 days", "14 days", "30 days", "No"],
    value: "7 days",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q17",
    appearsBecause: "Appears because you allow returns or exchanges in Q17.",
    sectionId: "warranty",
  },
  {
    id: "q17_3",
    number: "Q17.3",
    tier: "T3",
    type: "multi-select",
    question: "Are there conditions on returns?",
    options: ["Must be undamaged", "Mileage limit", "Time limit", "Restocking fee"],
    value: ["Must be undamaged", "Mileage limit", "Time limit"],
    state: "answered",
    isIndustryDefault: true,
    parentId: "q17",
    appearsBecause: "Appears because you allow returns or exchanges in Q17.",
    sectionId: "warranty",
  },
  {
    id: "q18",
    number: "Q18",
    tier: "T2",
    type: "yesno",
    question: "Do you have an in-house service department for repairs and maintenance?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    disableChildrenWhen: "no",
    sectionId: "warranty",
  },
  {
    id: "q18_1",
    number: "Q18.1",
    tier: "T3",
    type: "multi-select",
    question: "What services does your service department offer?",
    options: ["Maintenance", "Repairs", "Diagnostics", "State inspections", "Detailing"],
    value: ["Maintenance", "Repairs", "Diagnostics", "State inspections", "Detailing"],
    state: "answered",
    isIndustryDefault: true,
    parentId: "q18",
    appearsBecause: "Appears because you have a service department in Q18.",
    sectionId: "warranty",
  },
  {
    id: "q18_2",
    number: "Q18.2",
    tier: "T3",
    type: "multi-select",
    question: "How do customers schedule service appointments?",
    options: ["Text", "Email", "Call", "Walk-in"],
    value: ["Email", "Call", "Walk-in"],
    state: "answered",
    isIndustryDefault: true,
    parentId: "q18",
    appearsBecause: "Appears because you have a service department in Q18.",
    sectionId: "warranty",
  },
  {
    id: "q18_3",
    number: "Q18.3",
    tier: "T3",
    type: "text",
    question: "What are your service department hours?",
    value: "Mon-Fri 7am-6pm, Sat 8am-2pm",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q18",
    appearsBecause: "Appears because you have a service department in Q18.",
    sectionId: "warranty",
  },
  {
    id: "q18_4",
    number: "Q18.4",
    tier: "T3",
    type: "multi-select",
    question: "Do you offer free or discounted maintenance with a vehicle purchase?",
    options: ["Free maintenance", "Discounted maintenance"],
    value: ["Discounted maintenance"],
    state: "answered",
    isIndustryDefault: true,
    parentId: "q18",
    appearsBecause: "Appears because you have a service department in Q18.",
    sectionId: "warranty",
  },
  {
    id: "q19",
    number: "Q19",
    tier: "T3",
    type: "multi-select",
    question: "What payment methods do you accept?",
    options: ["Cash", "Check", "Wire transfer", "ACH", "Credit card"],
    value: ["Cash", "Check", "Wire transfer", "ACH"],
    state: "answered",
    isIndustryDefault: true,
    sectionId: "purchase-process",
  },
  {
    id: "q20",
    number: "Q20",
    tier: "T3",
    type: "button-group",
    question: "How long does the typical purchase process take from agreement to driving off?",
    options: ["1-2 hours", "2-3 hours", "Half day"],
    value: "1-2 hours",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "purchase-process",
  },
  {
    id: "q21",
    number: "Q21",
    tier: "T2",
    type: "multi-select",
    question:
      "Do you handle DMV paperwork, title transfer, and registration in-office or through a third party?",
    options: ["In-house", "Third-party"],
    value: ["In-house"],
    state: "answered",
    isIndustryDefault: true,
    sectionId: "purchase-process",
  },
  {
    id: "q22",
    number: "Q22",
    tier: "T3",
    type: "yesno",
    question: "Do you help customers arrange auto insurance before driving off?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "purchase-process",
  },
  {
    id: "q23",
    number: "Q23",
    tier: "T2",
    type: "button-group",
    question: "Can the entire purchase be completed remotely with electronic signatures?",
    options: ["Fully remote", "Partial remote", "In person only"],
    value: "Partial remote",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "purchase-process",
  },
  {
    id: "q24",
    number: "Q24",
    tier: "T2",
    type: "button-group",
    question: "Can the credit application be completed remotely?",
    options: ["Remote", "In person only"],
    value: "Remote",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "purchase-process",
  },
  {
    id: "q25",
    number: "Q25",
    tier: "T2",
    type: "yesno",
    question: "Do you provide a video walkaround for remote buyers before purchase?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "purchase-process",
  },
  {
    id: "q26",
    number: "Q26",
    tier: "T1",
    type: "yesno",
    question: "Can a customer schedule a test drive?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    disableChildrenWhen: "no",
    sectionId: "test-drive",
  },
  {
    id: "q26_1",
    number: "Q26.1",
    tier: "T3",
    type: "multi-select",
    question: "Do you offer extended or overnight test drives?",
    options: ["Extended", "Overnight"],
    value: [],
    state: "answered",
    isIndustryDefault: true,
    parentId: "q26",
    appearsBecause: "Appears because you offer test drives in Q26.",
    sectionId: "test-drive",
  },
  {
    id: "q26_2",
    number: "Q26.2",
    tier: "T3",
    type: "multi-select",
    question: "What do customers need to bring to a test drive?",
    options: ["Valid license", "Proof of insurance"],
    value: ["Valid license", "Proof of insurance"],
    state: "answered",
    isIndustryDefault: true,
    parentId: "q26",
    appearsBecause: "Appears because you offer test drives in Q26.",
    sectionId: "test-drive",
  },
  {
    id: "q27",
    number: "Q27",
    tier: "T1",
    type: "text",
    question: "What are your business hours and address?",
    value: "Mon-Sat 9am-7pm, Sun 11am-5pm. 123 Main St, Anytown, ST 12345",
    placeholder: "Hours and address",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "hours",
  },
  {
    id: "q28",
    number: "Q28",
    tier: "T1",
    type: "multi-select",
    question: "Are you open on weekends and holidays?",
    options: ["Open weekends", "Open holidays"],
    value: ["Open weekends"],
    state: "answered",
    isIndustryDefault: true,
    sectionId: "hours",
  },
  {
    id: "q29",
    number: "Q29",
    tier: "T1",
    type: "button-group",
    question: "Do customers need an appointment, or are walk-ins welcome?",
    options: ["Walk-ins welcome", "Appointment only"],
    value: "Walk-ins welcome",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "hours",
  },
  {
    id: "q30",
    number: "Q30",
    tier: "T2",
    type: "button-group",
    question: "Do you hold or reserve vehicles for interested customers?",
    options: ["Yes — no deposit required", "Yes — with deposit", "No"],
    value: "Yes — with deposit",
    state: "answered",
    isIndustryDefault: true,
    disableChildrenWhen: "no",
    sectionId: "inventory",
  },
  {
    id: "q30_1",
    number: "Q30.1",
    tier: "T2",
    type: "text",
    question: "How long do you typically hold a vehicle for an interested customer?",
    value: "48 hours",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q30",
    appearsBecause: "Appears because you hold vehicles in Q30.",
    sectionId: "inventory",
  },
  {
    id: "q30_2",
    number: "Q30.2",
    tier: "T2",
    type: "button-group",
    question: "Do you require a deposit to hold a vehicle, and is it refundable?",
    options: ["No deposit required", "Deposit — refundable", "Deposit — non-refundable"],
    value: "Deposit — refundable",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q30",
    appearsBecause: "Appears because you hold vehicles in Q30.",
    sectionId: "inventory",
  },
  {
    id: "q30_3",
    number: "Q30.3",
    tier: "T2",
    type: "text",
    question: "What is the deposit amount required for a hold?",
    value: "$500 refundable deposit",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q30",
    appearsBecause: "Appears because you hold vehicles in Q30.",
    sectionId: "inventory",
  },
  {
    id: "q31",
    number: "Q31",
    tier: "T3",
    type: "yesno",
    question: "When a customer asks about a sold vehicle, do you suggest similar inventory?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "inventory",
  },
  {
    id: "q32",
    number: "Q32",
    tier: "onboarding",
    type: "text",
    question: "What is your phone number and email address?",
    value: "(555) 123-4567 · contact@dealership.com",
    placeholder: "Phone and email",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "contact",
  },
  {
    id: "q33",
    number: "Q33",
    tier: "onboarding",
    type: "multi-select",
    question: "What communication channels do you use?",
    options: ["Phone", "SMS / text", "WhatsApp", "Email", "Live chat"],
    value: ["Phone", "SMS / text", "Email", "Live chat"],
    state: "answered",
    isIndustryDefault: true,
    sectionId: "contact",
  },
  {
    id: "q34",
    number: "Q34",
    tier: "onboarding",
    type: "multi-select",
    question: "What languages does your sales team speak?",
    options: ["English", "Spanish", "French", "Mandarin", "Vietnamese", "Korean"],
    value: ["English", "Spanish"],
    state: "answered",
    isIndustryDefault: true,
    sectionId: "contact",
  },
  {
    id: "q35",
    number: "Q35",
    tier: "T3",
    type: "yesno",
    question: "Are customers told upfront that they may be communicating with an AI assistant?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "comm-policy",
  },
  {
    id: "q36",
    number: "Q36",
    tier: "T3",
    type: "multi-select",
    question: "Do you share customer information with third parties?",
    options: ["With lenders", "With marketing partners"],
    value: ["With lenders"],
    state: "answered",
    isIndustryDefault: true,
    sectionId: "comm-policy",
  },
  {
    id: "q37",
    number: "Q37",
    tier: "T3",
    type: "button-group",
    question: "What happens to a customer's data if they don't end up buying?",
    options: [
      "Deleted on request",
      "Retained for 6 months",
      "Retained for 12 months",
      "Retained for 24 months",
    ],
    value: "Retained for 12 months",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "comm-policy",
  },
  {
    id: "q38",
    number: "Q38",
    tier: "T2",
    type: "yesno",
    question: "Do you offer any special discounts, promotions, or loyalty programs?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    disableChildrenWhen: "no",
    sectionId: "promotions",
  },
  {
    id: "q38_1",
    number: "Q38.1",
    tier: "T3",
    type: "multi-select",
    question: "Do you offer military, veteran, first responder, or student discounts?",
    options: ["Military", "Veteran", "First responder", "Student"],
    value: ["Military", "Veteran", "First responder"],
    state: "answered",
    isIndustryDefault: true,
    parentId: "q38",
    appearsBecause: "Appears because you offer discounts in Q38.",
    sectionId: "promotions",
  },
  {
    id: "q38_2",
    number: "Q38.2",
    tier: "T2",
    type: "button-group",
    question: "Do you have ongoing promotions or seasonal sales events?",
    options: ["Yes — ongoing", "Seasonal only", "No"],
    value: "Seasonal only",
    state: "answered",
    isIndustryDefault: true,
    parentId: "q38",
    appearsBecause: "Appears because you offer discounts in Q38.",
    sectionId: "promotions",
  },
  {
    id: "q38_3",
    number: "Q38.3",
    tier: "T3",
    type: "multi-select",
    question: "Do you have a referral or loyalty program?",
    options: ["Referral program", "Loyalty program"],
    value: ["Referral program"],
    state: "answered",
    isIndustryDefault: true,
    parentId: "q38",
    appearsBecause: "Appears because you offer discounts in Q38.",
    sectionId: "promotions",
  },
  {
    id: "q39",
    number: "Q39",
    tier: "onboarding",
    type: "text",
    question: "How long has the dealership been in business?",
    value: "15 years",
    placeholder: "X years",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "about",
  },
  {
    id: "q40",
    number: "Q40",
    tier: "onboarding",
    type: "button-group",
    question: "Are you a franchised brand dealer or an independent dealership?",
    options: ["Franchise", "Independent"],
    value: "Independent",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "about",
  },
  {
    id: "q41",
    number: "Q41",
    tier: "onboarding",
    type: "multi-select",
    question: "What types of vehicles do you specialize in?",
    options: ["New", "Used", "Luxury", "Trucks", "EVs", "Imports"],
    value: ["Used", "Trucks"],
    state: "answered",
    isIndustryDefault: true,
    sectionId: "about",
  },
  {
    id: "q42",
    number: "Q42",
    tier: "onboarding",
    type: "multi-select",
    question: "Where do you source your inventory from?",
    options: ["Auction", "Trade-ins", "Manufacturer", "Fleet / rental", "Private sellers", "Other"],
    value: ["Auction", "Trade-ins", "Private sellers"],
    state: "answered",
    isIndustryDefault: true,
    sectionId: "about",
  },
  {
    id: "q43",
    number: "Q43",
    tier: "onboarding",
    type: "yesno",
    question: "Do you have customer reviews or testimonials a buyer can read?",
    value: "yes",
    state: "answered",
    isIndustryDefault: true,
    sectionId: "about",
  },
];

/* ---------------- Helpers ---------------- */
const tierTone: Record<Tier, StatusTone> = {
  T1: "ai",
  T2: "ai",
  T3: "neutral",
  onboarding: "ai",
};
const tierLabel: Record<Tier, string> = {
  T1: "T1 · Day one",
  T2: "T2 · First week",
  T3: "T3 · Later",
  onboarding: "From signup",
};

const isChildDisabled = (parent: Question): boolean => {
  if (!parent.disableChildrenWhen) return false;
  if (parent.disableChildrenWhen === "no") {
    const v = typeof parent.value === "string" ? parent.value.toLowerCase() : parent.value;
    return v === "no";
  }
  if (parent.disableChildrenWhen === "empty") {
    if (parent.value == null) return true;
    if (Array.isArray(parent.value)) return parent.value.length === 0;
    if (typeof parent.value === "string") return parent.value.trim() === "";
    return false;
  }
  return false;
};

const disabledReason = (parent: Question): string => {
  if (parent.disableChildrenWhen === "empty") {
    return `Not applicable — no selections made in ${parent.number}`;
  }
  const ansLabel = parent.value === "no" ? "No" : String(parent.value ?? "");
  return `Not applicable — you answered '${ansLabel}' to ${parent.number}`;
};

/* ---------------- Phase ownership ---------------- */
type Phase = "onboarding" | "dealer";

const ONBOARDING_GATE_NUMBERS = new Set([
  "Q1",
  "Q2",
  "Q10",
  "Q11",
  "Q16",
  "Q17",
  "Q18",
  "Q26",
  "Q30",
  "Q38",
]);

const phaseOf = (q: Question): Phase => {
  if (q.tier === "onboarding" || q.tier === "T1") return "onboarding";
  if (ONBOARDING_GATE_NUMBERS.has(q.number)) return "onboarding";
  return "dealer";
};

const composeSofiaReply = (q: Question): string => {
  const v = q.value;
  if (v == null || (Array.isArray(v) && v.length === 0) || v === "")
    return "Let me connect you with our team — I want to make sure you get the right answer on that.";
  if (q.type === "yesno")
    return v === "yes"
      ? "Yes, absolutely — we can help you with that."
      : "That's not something we offer at the moment, but I'd be happy to help with other options.";
  if (q.type === "range" && v && typeof v === "object")
    return `Typically that falls between ${v.min}${q.unit ?? ""} and ${v.max}${q.unit ?? ""}.`;
  if (Array.isArray(v)) {
    const list = v.length === 1 ? v[0] : v.slice(0, -1).join(", ") + " and " + v[v.length - 1];
    return `We offer ${list}.`;
  }
  return `${v}`;
};

/* ---------------- Page ---------------- */
const AIKnowledgeBase = () => {
  const [, setActiveDomain] = useState("sales");
  const [activeSection, setActiveSection] = useState("financing");
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
  const [drafts, setDrafts] = useState<Record<string, Partial<Question>>>({});
  const [phase, setPhase] = useState<Phase>("onboarding");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "attention" | "personalized" | "defaults"
  >("all");
  const [search, setSearch] = useState("");
  const [showTest, setShowTest] = useState(false);
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "sofia"; text: string }[]>([
    {
      role: "sofia",
      text: "Hi! I'm Sofia. Ask me anything a customer might ask — financing, trade-ins, shipping, hours, and more.",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatTyping, setChatTyping] = useState(false);
  const [highlightUnanswered, setHighlightUnanswered] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const updateQuestion = (id: string, patch: Partial<Question>) =>
    setDrafts((d) => {
      const committed = questions.find((q) => q.id === id);
      if (!committed) return d;
      const existing = d[id] ?? {};
      const merged: Partial<Question> = { ...existing, ...patch };
      if ("value" in patch && !("isIndustryDefault" in patch)) {
        merged.isIndustryDefault = false;
      }
      const sameAsCommitted = Object.keys(merged).every(
        (k) => JSON.stringify((merged as any)[k]) === JSON.stringify((committed as any)[k]),
      );
      if (sameAsCommitted) {
        const { [id]: _, ...rest } = d;
        return rest;
      }
      return { ...d, [id]: merged };
    });

  const saveQuestion = (id: string) => {
    const patch = drafts[id];
    if (!patch) return;
    setQuestions((qs) => qs.map((q) => (q.id === id ? { ...q, ...patch } : q)));
    setDrafts((d) => {
      const { [id]: _, ...rest } = d;
      return rest;
    });
    toast.success("Answer saved");
  };

  const discardQuestion = (id: string) => {
    setDrafts((d) => {
      const { [id]: _, ...rest } = d;
      return rest;
    });
  };

  const saveAllDrafts = () => {
    const ids = Object.keys(drafts);
    if (ids.length === 0) return;
    setQuestions((qs) => qs.map((q) => (drafts[q.id] ? { ...q, ...drafts[q.id] } : q)));
    setDrafts({});
    toast.success(`Saved ${ids.length} ${ids.length === 1 ? "change" : "changes"}`);
  };

  const discardAllDrafts = () => {
    if (Object.keys(drafts).length === 0) return;
    setDrafts({});
  };

  const displayQuestions = useMemo(
    () => questions.map((q) => (drafts[q.id] ? { ...q, ...drafts[q.id] } : q)),
    [questions, drafts],
  );

  const draftCount = Object.keys(drafts).length;

  const sectionStats = useMemo(() => {
    const map: Record<string, { total: number; answered: number }> = {};
    displayQuestions.forEach((q) => {
      if (!q.sectionId) return;
      if (phaseOf(q) !== phase) return;
      map[q.sectionId] ??= { total: 0, answered: 0 };
      map[q.sectionId].total += 1;
      if (q.state === "answered") map[q.sectionId].answered += 1;
    });
    return map;
  }, [displayQuestions, phase]);

  const currentSection = useMemo(() => {
    for (const d of domains) {
      const s = d.sections.find((sec) => sec.id === activeSection);
      if (s) return s;
    }
    return null;
  }, [activeSection]);

  const liveGateAnswer = (s: Section): "yes" | "no" | null | undefined => {
    if (!s.gateQuestionNumber) return undefined;
    const gq = displayQuestions.find((q) => q.number === s.gateQuestionNumber);
    if (gq) {
      if (gq.value === "yes") return "yes";
      if (gq.value === "no") return "no";
      return null;
    }
    return s.gateAnswer ?? null;
  };

  const currentGate = currentSection ? liveGateAnswer(currentSection) : undefined;
  const sectionLocked = currentGate === "no";
  const sectionInfo = sectionMeta[activeSection] ?? {
    title: currentSection?.label ?? "",
    description: "",
  };

  const filtered = useMemo(() => {
    const inSection = (q: Question) => q.sectionId === activeSection;
    const matchesSearch = (q: Question) =>
      !search || q.question.toLowerCase().includes(search.toLowerCase());
    const ownPhase = displayQuestions.filter((q) => {
      if (!inSection(q)) return false;
      if (phaseOf(q) !== phase) return false;
      if (!matchesSearch(q)) return false;
      if (statusFilter === "attention") return q.state === "unanswered" || q.state === "deferring";
      if (statusFilter === "personalized")
        return q.state === "answered" && q.isIndustryDefault === false;
      if (statusFilter === "defaults")
        return q.state === "answered" && q.isIndustryDefault === true;
      return true;
    });
    if (phase !== "dealer") return ownPhase;
    const ownIds = new Set(ownPhase.map((q) => q.id));
    const contextGates = displayQuestions.filter((q) => {
      if (!inSection(q)) return false;
      if (q.parentId) return false;
      if (phaseOf(q) !== "onboarding") return false;
      return displayQuestions.some(
        (c) =>
          c.parentId === q.id &&
          c.sectionId === activeSection &&
          phaseOf(c) === "dealer" &&
          ownIds.has(c.id),
      );
    });
    return [...contextGates, ...ownPhase];
  }, [displayQuestions, phase, statusFilter, search, activeSection]);

  const parents = filtered.filter((q) => !q.parentId);

  const sectionQuestions = useMemo(
    () =>
      displayQuestions.filter(
        (q) => q.sectionId === activeSection && phaseOf(q) === phase,
      ),
    [displayQuestions, activeSection, phase],
  );
  const sectionPersonalized = sectionQuestions.filter(
    (q) => q.state === "answered" && q.isIndustryDefault === false,
  ).length;
  const sectionDefaults = sectionQuestions.filter(
    (q) => q.state === "answered" && q.isIndustryDefault === true,
  ).length;
  const sectionTotal = sectionQuestions.length;
  const shownCount = parents.reduce((n, p) => {
    const subs = displayQuestions.filter((s) => s.parentId === p.id && filtered.includes(s));
    return n + 1 + subs.length;
  }, 0);

  const tierStats = useMemo(() => {
    const tiers: Tier[] = ["T1", "T2", "T3"];
    return tiers.map((t) => {
      const qs = sectionQuestions.filter((q) => q.tier === t);
      const ans = qs.filter((q) => q.state === "answered").length;
      return { tier: t, total: qs.length, answered: ans };
    });
  }, [sectionQuestions]);

  const previewQuestion = useMemo(() => {
    const answered = sectionQuestions.find((q) => q.state === "answered" && !q.parentId);
    return answered ?? sectionQuestions.find((q) => !q.parentId) ?? sectionQuestions[0];
  }, [sectionQuestions]);

  const phaseQuestions = useMemo(
    () => displayQuestions.filter((q) => phaseOf(q) === phase),
    [displayQuestions, phase],
  );
  const totalAnswered = phaseQuestions.filter((q) => q.state === "answered").length;
  const totalDeferring = phaseQuestions.filter((q) => q.state === "deferring").length;
  const totalUnanswered = phaseQuestions.filter((q) => q.state === "unanswered").length;
  const personalizedCount = phaseQuestions.filter(
    (q) => q.state === "answered" && q.isIndustryDefault === false,
  ).length;
  const needsAttention = totalDeferring + totalUnanswered;
  const readinessPct = Math.round((totalAnswered / Math.max(phaseQuestions.length, 1)) * 100);
  const personalizedPct = Math.round(
    (personalizedCount / Math.max(phaseQuestions.length, 1)) * 100,
  );

  const onboardingQs = useMemo(
    () => displayQuestions.filter((q) => phaseOf(q) === "onboarding"),
    [displayQuestions],
  );
  const dealerQs = useMemo(
    () => displayQuestions.filter((q) => phaseOf(q) === "dealer"),
    [displayQuestions],
  );
  const onboardingAnsPct = Math.round(
    (onboardingQs.filter((q) => q.state === "answered").length / Math.max(onboardingQs.length, 1)) *
      100,
  );
  const dealerPersonalizedCount = dealerQs.filter(
    (q) => q.state === "answered" && q.isIndustryDefault === false,
  ).length;
  const dealerPersonalizedPct = Math.round(
    (dealerPersonalizedCount / Math.max(dealerQs.length, 1)) * 100,
  );

  const applyIndustryDefaults = () => {
    const targets = questions.filter(
      (q) =>
        q.sectionId === activeSection &&
        phaseOf(q) === phase &&
        (q.state === "unanswered" || q.state === "deferring") &&
        (q.industryStandard != null || q.value != null),
    );
    if (targets.length === 0) {
      toast("Every question in this section already has an answer");
      return;
    }
    const ids = new Set(targets.map((t) => t.id));
    setQuestions((qs) =>
      qs.map((q) =>
        ids.has(q.id)
          ? {
              ...q,
              state: "answered" as const,
              isIndustryDefault: true,
              value: q.industryStandard ?? q.value,
            }
          : q,
      ),
    );
    toast.success(
      `Applied industry defaults to ${targets.length} question${
        targets.length === 1 ? "" : "s"
      } in ${sectionInfo.title}`,
    );
  };

  const sendChat = (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    setChatMessages((m) => [...m, { role: "user", text }]);
    setChatInput("");
    setChatTyping(true);
    window.setTimeout(() => {
      const words = text
        .toLowerCase()
        .split(/\W+/)
        .filter((w) => w.length > 3);
      let best: Question | null = null;
      let bestScore = 0;
      for (const q of questions) {
        const qWords = q.question
          .toLowerCase()
          .split(/\W+/)
          .filter((w) => w.length > 3);
        const score = words.filter((w) => qWords.includes(w)).length;
        if (score > bestScore) {
          bestScore = score;
          best = q;
        }
      }
      const reply =
        best && bestScore > 0
          ? composeSofiaReply(best)
          : "Let me connect you with our team for that one.";
      setChatMessages((m) => [...m, { role: "sofia", text: reply }]);
      setChatTyping(false);
    }, 700);
  };

  const suggestedPrompts = [
    "What are your hours?",
    "Do you offer financing?",
    "Do you accept trade-ins?",
    "Can I schedule a test drive?",
  ];

  return (
    <div className="min-h-[calc(100dvh-3.5rem)] flex flex-col bg-sidebar">
      {/* 2-column layout */}
      <div className="flex flex-col lg:flex-row flex-1 min-h-0">
        <aside
          className={cn(
            "lg:shrink-0 border-r border-panel-border bg-white transition-all duration-300 ease-out flex flex-col",
            sidebarCollapsed ? "lg:w-[56px]" : "lg:w-[260px]",
          )}
        >
          <TooltipProvider delayDuration={150}>
            <div
              className={cn(
                "lg:max-h-[calc(100vh-3.5rem)] lg:overflow-y-auto flex-1 min-h-0",
                sidebarCollapsed ? "px-2 py-4" : "px-4 py-6",
              )}
            >
              <div
                className={cn(
                  "flex items-center mb-5",
                  sidebarCollapsed ? "justify-center" : "justify-between px-1",
                )}
              >
                {!sidebarCollapsed && (
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      Knowledge base
                    </div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <h1 className="text-[22px] font-semibold tracking-tight text-foreground">
                        Training
                      </h1>
                      <span className="text-[12px] text-muted-foreground tabular-nums">
                        {totalAnswered} of {phaseQuestions.length}
                      </span>
                    </div>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setSidebarCollapsed((v) => !v)}
                  className="inline-flex items-center justify-center h-8 w-8 rounded-md text-muted-foreground hover:bg-muted/60 hover:text-foreground transition-colors"
                  aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                >
                  <PanelLeft
                    className={cn(
                      "h-4 w-4 transition-transform duration-300",
                      sidebarCollapsed && "rotate-180",
                    )}
                  />
                </button>
              </div>

              {!sidebarCollapsed && (
                <div className="mb-6 px-1">
                  <div className="mt-2 h-1 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-ai transition-all"
                      style={{ width: `${readinessPct}%` }}
                    />
                  </div>
                </div>
              )}

              {sidebarCollapsed && (
                <div className="mb-4 px-0.5">
                  <div className="h-1 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-ai transition-all"
                      style={{ width: `${readinessPct}%` }}
                    />
                  </div>
                </div>
              )}

              {domains.map((d) => {
                return (
                  <div key={d.id} className={cn("mb-5", sidebarCollapsed && "mb-4")}>
                    {!sidebarCollapsed && (
                      <div className="flex items-center gap-1.5 px-2 mb-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-ai/60" aria-hidden />
                        <span className="text-[10px] uppercase tracking-[0.14em] font-semibold text-muted-foreground">
                          {d.label}
                        </span>
                        {d.locked && <Lock className="h-3 w-3 text-muted-foreground" />}
                      </div>
                    )}
                    <ul className="space-y-0.5">
                      {d.sections.map((s) => {
                        const active = activeSection === s.id;
                        const gate = liveGateAnswer(s);
                        const locked = gate === "no";
                        const unanswered = gate === null;

                        if (sidebarCollapsed) {
                          const dot = (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveDomain(d.id);
                                setActiveSection(s.id);
                              }}
                              className={cn(
                                "w-full flex items-center justify-center h-8 rounded-md transition-colors",
                                active
                                  ? "bg-ai-soft text-foreground"
                                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                                locked && "opacity-50",
                              )}
                              aria-label={s.label}
                            >
                              {locked ? (
                                <Lock className="h-3.5 w-3.5 shrink-0" />
                              ) : unanswered ? (
                                <span className="h-2 w-2 rounded-full bg-warning shrink-0" />
                              ) : (
                                <span className="h-2 w-2 rounded-full bg-ai shrink-0" />
                              )}
                            </button>
                          );
                          return (
                            <li key={s.id}>
                              <Tooltip>
                                <TooltipTrigger asChild>{dot}</TooltipTrigger>
                                <TooltipContent side="right">
                                  <div className="text-xs font-medium">{s.label}</div>
                                  <div className="text-[10px] text-muted-foreground tabular-nums">
                                    {sectionStats[s.id]?.answered ?? s.answered}/
                                    {sectionStats[s.id]?.total ?? s.total}
                                  </div>
                                </TooltipContent>
                              </Tooltip>
                            </li>
                          );
                        }

                        const button = (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveDomain(d.id);
                              setActiveSection(s.id);
                            }}
                            className={cn(
                              "w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md text-[13px] transition-all text-left group",
                              active
                                ? "bg-ai-soft text-foreground font-medium"
                                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                              locked && "opacity-50",
                            )}
                          >
                            <span className="truncate flex items-center gap-1.5">
                              {locked && <Lock className="h-3 w-3 shrink-0" />}
                              {unanswered && (
                                <span className="h-1.5 w-1.5 rounded-full bg-warning shrink-0" />
                              )}
                              {s.label}
                            </span>
                            {locked ? (
                              <span className="text-[10px] uppercase tracking-wide text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded shrink-0">
                                Locked
                              </span>
                            ) : unanswered ? (
                              <span className="text-[11px] text-warning shrink-0">
                                Gate not set
                              </span>
                            ) : (
                              <span className="text-[11px] text-muted-foreground shrink-0 tabular-nums">
                                {sectionStats[s.id]?.answered ?? s.answered}/
                                {sectionStats[s.id]?.total ?? s.total}
                              </span>
                            )}
                          </button>
                        );
                        return (
                          <li key={s.id}>
                            {locked ? (
                              <Tooltip>
                                <TooltipTrigger asChild>{button}</TooltipTrigger>
                                <TooltipContent side="right">
                                  Locked because you answered 'No' to {s.gateQuestionNumber}
                                </TooltipContent>
                              </Tooltip>
                            ) : (
                              button
                            )}
                          </li>
                        );
                      })}
                    </ul>
                    {d.locked && !sidebarCollapsed && (
                      <Link
                        to={d.editLink}
                        className="mt-2 ml-2 inline-flex items-center gap-1 text-xs text-ai hover:underline"
                      >
                        Edit in Dealership Settings
                        <ChevronRight className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </TooltipProvider>
        </aside>

        <main className="flex-1 min-w-0">
          <div className="px-6 py-6 space-y-6 bg-sidebar">
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="text-2xl font-semibold tracking-tight">{sectionInfo.title}</h2>
                  <p className="text-sm text-muted-foreground mt-1">{sectionInfo.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="relative w-full sm:w-64">
                    <Search className="h-4 w-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search questions"
                      className="pl-8 h-9 text-sm bg-card"
                    />
                  </div>
                  <Button
                    onClick={() => setShowTest(true)}
                    className="gap-2 h-9 bg-ai hover:bg-ai/90 text-ai-foreground"
                  >
                    <Play className="h-4 w-4" />
                    Test Sofia
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <CountChip active={statusFilter === "all"} onClick={() => setStatusFilter("all")} label="All" count={sectionTotal} />
                  <CountChip
                    active={statusFilter === "personalized"}
                    onClick={() => setStatusFilter("personalized")}
                    label="Personalized"
                    count={sectionPersonalized}
                  />
                  <CountChip
                    active={statusFilter === "defaults"}
                    onClick={() => setStatusFilter("defaults")}
                    label="Defaults"
                    count={sectionDefaults}
                  />
                </div>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {shownCount} of {sectionTotal} shown
                </span>
              </div>
            </div>

            {sectionLocked && currentSection && (
              <div className="rounded-xl border border-ai/40 bg-ai-soft/40 p-5 shadow-soft">
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-lg bg-ai flex items-center justify-center shrink-0">
                    <Lock className="h-4 w-4 text-ai-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-foreground">
                      Most of this section doesn't apply
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1 leading-snug">
                      You answered 'No' to {currentSection.gateQuestionNumber} —{" "}
                      {currentSection.gateQuestionLabel} Change your answer below to unlock these
                      questions.
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-3 gap-1.5 border-ai/40 text-ai hover:bg-ai-soft hover:text-ai"
                      onClick={() => {
                        const el = document.getElementById(
                          `q-${currentSection.gateQuestionNumber}`,
                        );
                        el?.scrollIntoView({ behavior: "smooth", block: "center" });
                      }}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                      Jump to gate question
                    </Button>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-3" key={`${phase}-${activeSection}`}>
              {parents.map((q, idx) => {
                const subs = displayQuestions.filter(
                  (s) => s.parentId === q.id && filtered.includes(s),
                );
                const isGate =
                  !!currentSection?.gateQuestionNumber &&
                  currentSection.gateQuestionNumber === q.number;
                const sectionLockDisable = sectionLocked && !isGate;
                const naturalDisable = isChildDisabled(q);
                const childDisabled = sectionLockDisable || naturalDisable;
                const reason = sectionLockDisable
                  ? `Locked — change ${currentSection!.gateQuestionNumber} to unlock`
                  : naturalDisable
                    ? disabledReason(q)
                    : "";
                const isContextOnly = phaseOf(q) !== phase;
                return (
                  <div
                    id={`q-${q.number}`}
                    key={q.id}
                    className={cn(
                      "scroll-mt-24 animate-fade-up motion-reduce:animate-none",
                      subs.length > 0 &&
                        "rounded-xl border border-border/70 border-l-[3px] border-l-ai bg-card/40 overflow-hidden",
                    )}
                    style={{ animationDelay: `${Math.min(idx, 8) * 40}ms` }}
                  >
                    {sectionLockDisable && (
                      <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-[11px] text-muted-foreground border border-border">
                        <Lock className="h-3 w-3" />
                        Locked — change {currentSection!.gateQuestionNumber} to unlock
                      </div>
                    )}
                    <div
                      className={cn(
                        sectionLockDisable && "opacity-40 pointer-events-none select-none",
                        highlightUnanswered &&
                          q.state === "unanswered" &&
                          "rounded-xl ring-2 ring-ai ring-offset-2 ring-offset-background transition-shadow",
                      )}
                    >
                      <QuestionCard
                        q={q}
                        readOnly={isContextOnly}
                        bare={subs.length > 0}
                        dirty={!!drafts[q.id]}
                        onChange={(patch) => updateQuestion(q.id, patch)}
                        onSave={() => saveQuestion(q.id)}
                        onDiscard={() => discardQuestion(q.id)}
                        nested={
                          subs.length > 0 && (
                            <div className="space-y-3">
                              {subs.map((sub) => (
                                <NestedCard
                                  key={sub.id}
                                  q={sub}
                                  disabled={childDisabled}
                                  disabledReason={reason}
                                  dirty={!!drafts[sub.id]}
                                  onChange={(patch) => updateQuestion(sub.id, patch)}
                                  onSave={() => saveQuestion(sub.id)}
                                  onDiscard={() => discardQuestion(sub.id)}
                                  parentNumber={q.number}
                                />
                              ))}
                            </div>
                          )
                        }
                      />
                    </div>
                  </div>
                );
              })}
              {parents.length > 0 &&
                (() => {
                  const stats = sectionStats[activeSection] ?? { total: 0, answered: 0 };
                  const pct =
                    stats.total > 0 ? Math.round((stats.answered / stats.total) * 100) : 0;
                  const allSections = domains.flatMap((d) => d.sections);
                  const currentIdx = allSections.findIndex((s) => s.id === activeSection);
                  const nextSection =
                    currentIdx >= 0 ? allSections[currentIdx + 1] : undefined;
                  return (
                    <div className="rounded-xl border border-border bg-card p-6 flex items-center justify-between gap-4 flex-wrap">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full bg-ai/10 text-ai flex items-center justify-center">
                            <Sparkles className="h-4 w-4" />
                          </div>
                          <p className="text-sm font-semibold">
                            End of {sectionInfo.title} — {pct}% complete
                          </p>
                        </div>
                        <p className="mt-1.5 text-xs text-muted-foreground">
                          {stats.answered} of {stats.total} answered.{" "}
                          {stats.answered < stats.total
                            ? "Fill remaining questions or apply industry defaults from the right panel."
                            : "Nice — this section is fully trained."}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setHighlightUnanswered(true);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                            window.setTimeout(() => setHighlightUnanswered(false), 4000);
                          }}
                          className="h-9"
                        >
                          Highlight Unanswered
                        </Button>
                        {nextSection && (
                          <Button
                            size="sm"
                            onClick={() => {
                              setActiveSection(nextSection.id);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className="h-9 bg-ai hover:opacity-90 text-ai-foreground border-0 gap-1.5"
                          >
                            Next: {nextSection.label}
                            <ChevronRight className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })()}
              {parents.length === 0 &&
                (() => {
                  const totalInSection = sectionStats[activeSection]?.total ?? 0;
                  return (
                    <div className="border border-dashed border-border rounded-lg p-10 text-center space-y-3">
                      <p className="text-sm text-muted-foreground">
                        No questions match the current filter in this section.
                      </p>
                      {totalInSection > 0 && statusFilter !== "all" && (
                        <button
                          onClick={() => setStatusFilter("all")}
                          className="inline-flex items-center gap-1.5 text-sm text-ai hover:underline"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Show all {totalInSection} questions in this section
                        </button>
                      )}
                      {totalInSection === 0 && (
                        <p className="text-xs text-muted-foreground">
                          This section is gated and currently has no questions configured.
                        </p>
                      )}
                    </div>
                  );
                })()}
            </div>
          </div>
        </main>

        <aside className="lg:w-[300px] lg:shrink-0 border-l border-panel-border bg-sidebar hidden lg:block">
          <div className="p-4 space-y-4 lg:sticky lg:top-14">
            {(() => {
              const stats = sectionStats[activeSection] ?? { total: 0, answered: 0 };
              return (
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Section progress
                  </p>
                  <p className="mt-2 text-[28px] font-semibold leading-none tabular-nums">
                    {stats.answered}
                    <span className="text-sm font-normal text-muted-foreground">
                      {" "}/ {stats.total} answered
                    </span>
                  </p>
                  <div className="mt-3 h-1 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-ai transition-all"
                      style={{
                        width: `${stats.total > 0 ? Math.round((stats.answered / stats.total) * 100) : 0}%`,
                      }}
                    />
                  </div>
                  <div className="mt-4 space-y-2.5">
                    {tierStats.map((t) => {
                      const pct = t.total > 0 ? Math.round((t.answered / t.total) * 100) : 0;
                      return (
                        <div key={t.tier}>
                          <div className="flex items-center justify-between text-[12px]">
                            <span className="text-foreground">{tierLabel[t.tier]}</span>
                            <span className="text-muted-foreground tabular-nums">
                              {t.answered}/{t.total}
                            </span>
                          </div>
                          <div className="mt-1 h-1 rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full rounded-full bg-ai/70"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {draftCount > 0 && (
              <div className="rounded-xl border border-ai/40 bg-ai-soft/40 p-3 space-y-2">
                <p className="text-xs text-warning font-medium">
                  {draftCount} unsaved {draftCount === 1 ? "change" : "changes"}
                </p>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={discardAllDrafts} className="h-8 flex-1">
                    Discard
                  </Button>
                  <Button
                    size="sm"
                    onClick={saveAllDrafts}
                    className="h-8 flex-1 bg-ai hover:bg-ai/90 text-ai-foreground border-0"
                  >
                    Save all
                  </Button>
                </div>
              </div>
            )}

            <Button
              onClick={applyIndustryDefaults}
              className="w-full h-10 gap-2 bg-ai hover:opacity-90 text-ai-foreground border-0"
            >
              <Sparkles className="h-4 w-4" />
              Apply industry defaults
            </Button>

            {previewQuestion && (
              <div className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-ai/10 text-ai text-[11px] font-semibold flex items-center justify-center">
                    S
                  </div>
                  <span className="text-sm font-medium">Sofia's reply</span>
                </div>
                <p className="mt-3 text-sm text-foreground/85 leading-snug">
                  {composeSofiaReply(previewQuestion)}
                </p>
                <p className="mt-3 text-[11px] text-muted-foreground">
                  {previewQuestion.number} · {tierLabel[previewQuestion.tier]}
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>

      <Dialog open={showTest} onOpenChange={setShowTest}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-ai flex items-center justify-center">
                <Brain className="h-4 w-4 text-ai-foreground" />
              </div>
              Test Sofia
            </DialogTitle>
            <DialogDescription>
              Chat with Sofia using your current knowledge base.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col h-[420px] border border-border/60 rounded-lg bg-card/40 overflow-hidden">
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {chatMessages.map((m, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex gap-2 animate-fade-up motion-reduce:animate-none",
                    m.role === "user" ? "justify-end" : "justify-start",
                  )}
                >
                  {m.role === "sofia" && (
                    <div className="h-6 w-6 rounded-full bg-ai flex items-center justify-center shrink-0 mt-0.5">
                      <Brain className="h-3 w-3 text-ai-foreground" />
                    </div>
                  )}
                  <div
                    className={cn(
                      "rounded-2xl px-3 py-1.5 text-sm max-w-[80%] leading-snug",
                      m.role === "user"
                        ? "bg-muted text-foreground"
                        : "bg-ai-soft text-foreground border border-ai/20",
                    )}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              {chatTyping && (
                <div className="flex gap-2 items-center">
                  <div className="h-6 w-6 rounded-full bg-ai flex items-center justify-center">
                    <Brain className="h-3 w-3 text-ai-foreground" />
                  </div>
                  <div className="flex gap-1 px-3 py-2 bg-card border border-border/60 rounded-2xl">
                    <span className="h-1.5 w-1.5 rounded-full bg-ai animate-typing-dot" />
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-ai animate-typing-dot"
                      style={{ animationDelay: "150ms" }}
                    />
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-ai animate-typing-dot"
                      style={{ animationDelay: "300ms" }}
                    />
                  </div>
                </div>
              )}
            </div>
            <div className="border-t border-border/60 p-2 space-y-2">
              <div className="flex flex-wrap gap-1">
                {suggestedPrompts.map((p) => (
                  <button
                    key={p}
                    onClick={() => sendChat(p)}
                    className="text-[11px] px-2 py-1 rounded-full bg-card border border-border hover:border-ai/40 hover:text-ai transition-colors"
                  >
                    {p}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <Input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") sendChat(chatInput);
                  }}
                  placeholder="Ask Sofia anything..."
                  className="h-9 text-sm bg-card"
                />
                <Button
                  size="sm"
                  onClick={() => sendChat(chatInput)}
                  className="bg-ai text-ai-foreground border-0 hover:opacity-90"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

/* ---------------- Subcomponents ---------------- */
const FilterChip = ({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    onClick={onClick}
    className={cn(
      "px-3 py-1.5 rounded-full text-xs border transition-all",
      active
        ? "bg-ai text-ai-foreground border-transparent"
        : "bg-card/60 text-muted-foreground border-border hover:text-foreground hover:border-ai/40",
    )}
  >
    {children}
  </button>
);

const CountChip = ({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
}) => (
  <button
    onClick={onClick}
    className={cn(
      "inline-flex items-center gap-1.5 px-3 h-8 rounded-full text-[13px] font-medium border transition-all",
      active
        ? "bg-foreground text-background border-transparent"
        : "bg-card text-foreground border-border hover:border-ai/50",
    )}
  >
    <span>{label}</span>
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full text-[11px] font-semibold px-1.5 min-w-[20px] h-[18px] tabular-nums",
        active ? "bg-background/20 text-background" : "bg-muted text-muted-foreground",
      )}
    >
      {count}
    </span>
  </button>
);

const StateIndicator = ({
  state,
  isIndustryDefault,
}: {
  state: AnswerState;
  isIndustryDefault?: boolean;
}) => {
  if (state === "answered") {
    if (isIndustryDefault) {
      return (
        <StatusBadge tone="neutral">
          <Info className="h-3 w-3" />
          Industry default
        </StatusBadge>
      );
    }
    return (
      <StatusBadge tone="ai">
        <Sparkles className="h-3 w-3" />
        Personalized
      </StatusBadge>
    );
  }
  if (state === "deferring")
    return (
      <StatusBadge tone="warning">
        <AlertTriangle className="h-3 w-3" />
        Deferring
      </StatusBadge>
    );
  return (
    <StatusBadge tone="neutral">
      <CircleDashed className="h-3 w-3" />
      Not answered
    </StatusBadge>
  );
};

const QuestionCard = ({
  q,
  onChange,
  nested,
  dirty = false,
  onSave,
  onDiscard,
  readOnly = false,
  bare = false,
}: {
  q: Question;
  onChange: (patch: Partial<Question>) => void;
  nested?: React.ReactNode;
  dirty?: boolean;
  onSave?: () => void;
  onDiscard?: () => void;
  readOnly?: boolean;
  bare?: boolean;
}) => {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const answerWrapId = `answer-${q.id}`;
  const togglePreview = () => {
    if (previewOpen) {
      setPreviewOpen(false);
      return;
    }
    setPreviewOpen(true);
    setPreviewLoading(true);
    window.setTimeout(() => setPreviewLoading(false), 600);
  };
  return (
    <div
      className={cn(
        "transition-all duration-200",
        bare
          ? "bg-transparent"
          : cn(
              "rounded-xl border bg-card shadow-soft",
              dirty ? "border-ai/50 ring-1 ring-ai/20" : "border-border hover:border-ai/30",
            ),
        readOnly && "opacity-80",
        bare && dirty && "ring-1 ring-ai/20 rounded-lg",
      )}
    >
      <div className="p-5">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <StatusBadge tone={tierTone[q.tier]}>{tierLabel[q.tier]}</StatusBadge>
              <span className="text-xs text-muted-foreground font-mono">{q.number}</span>
              {readOnly && (
                <StatusBadge tone="neutral">
                  <Lock className="h-3 w-3" />
                  Set during onboarding
                </StatusBadge>
              )}
            </div>
            <p className="text-[17px] text-foreground leading-snug font-medium">{q.question}</p>
            <div className="mt-3 lg:mt-4">
              <StateIndicator state={q.state} isIndustryDefault={q.isIndustryDefault} />
            </div>
          </div>
          <div className="min-w-0">
            <div className={cn(readOnly && "pointer-events-none")} id={answerWrapId}>
              <AnswerInput q={q} onChange={onChange} disabled={readOnly} />
            </div>
          {!readOnly && q.state === "answered" && q.isIndustryDefault && (
          <button
            onClick={() => {
              const el = document.getElementById(answerWrapId);
              el?.scrollIntoView({ behavior: "smooth", block: "center" });
              const focusable = el?.querySelector<HTMLElement>("input, textarea, button");
              focusable?.focus();
            }}
            className="mt-3 inline-flex items-center gap-1.5 text-xs text-ai hover:underline"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Customize for your dealership →
          </button>
          )}
          {!readOnly && q.state === "deferring" && (
          <DeferringBanner
            suggestion={q.industryStandard ?? ""}
            onUseStandard={() =>
              onChange({ value: q.industryStandard, state: "answered", isIndustryDefault: true })
            }
            onCustomize={() => onChange({ state: "unanswered" })}
          />
          )}
          {previewOpen && !readOnly && (
          <div className="mt-4 rounded-lg border border-ai/30 bg-ai-soft/40 p-3 animate-fade-up motion-reduce:animate-none">
            <div className="flex items-start gap-2">
              <div className="h-7 w-7 rounded-full bg-ai flex items-center justify-center shrink-0">
                <Brain className="h-3.5 w-3.5 text-ai-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-semibold mb-1">
                  Sofia would say
                </p>
                {previewLoading ? (
                  <div className="flex gap-1 items-center h-5">
                    <span className="h-1.5 w-1.5 rounded-full bg-ai animate-typing-dot" />
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-ai animate-typing-dot"
                      style={{ animationDelay: "150ms" }}
                    />
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-ai animate-typing-dot"
                      style={{ animationDelay: "300ms" }}
                    />
                  </div>
                ) : (
                  <p className="text-sm text-foreground leading-snug animate-shimmer-once">
                    {composeSofiaReply(q)}
                  </p>
                )}
                <p className="text-[11px] text-muted-foreground mt-1.5">
                  Preview based on your current answer.
                </p>
              </div>
            </div>
          </div>
          )}
          {!readOnly && (
          <div className="mt-4 flex items-center justify-between gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              className="gap-2 h-7 text-xs border-ai/30 text-ai hover:bg-ai-soft hover:text-ai"
              onClick={togglePreview}
            >
              <Eye className="h-3.5 w-3.5" />
              {previewOpen ? "Hide preview" : "Preview Sofia's reply"}
            </Button>
            {dirty && (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-warning font-medium">Unsaved</span>
                <Button size="sm" variant="outline" className="h-7 text-xs" onClick={onDiscard}>
                  Discard
                </Button>
                <Button
                  size="sm"
                  className="h-7 text-xs bg-ai hover:bg-ai/90 text-ai-foreground border-0"
                  onClick={onSave}
                >
                  Save
                </Button>
              </div>
            )}
          </div>
          )}
          </div>
        </div>
      </div>
      {nested && (
        <div className="px-5 pb-5">
          <div className={cn(!bare && "border-l-2 border-ai/60 pl-3.5")}>{nested}</div>
        </div>
      )}
    </div>
  );
};

const NestedCard = ({
  q,
  onChange,
  disabled = false,
  disabledReason,
  dirty = false,
  onSave,
  onDiscard,
  parentNumber,
}: {
  q: Question;
  onChange: (patch: Partial<Question>) => void;
  disabled?: boolean;
  disabledReason?: string;
  dirty?: boolean;
  onSave?: () => void;
  onDiscard?: () => void;
  parentNumber?: string;
}) => {
  return (
    <div
      aria-disabled={disabled}
      className={cn(
        "rounded-lg border bg-card p-4 transition-all",
        disabled
          ? "opacity-40 border-border pointer-events-none select-none"
          : dirty
            ? "border-ai/50 ring-1 ring-ai/20"
            : "border-border hover:border-ai/30",
      )}
    >
      {disabled && disabledReason && (
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-[11px] text-muted-foreground border border-border">
          <Lock className="h-3 w-3" />
          {disabledReason}
        </div>
      )}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-7">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <StatusBadge tone={tierTone[q.tier]}>{tierLabel[q.tier]}</StatusBadge>
            <span className="text-xs text-muted-foreground font-mono">{q.number}</span>
            {parentNumber && (
              <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground ml-auto">
                <CornerDownRight className="h-3 w-3" />
                Sub-question of {parentNumber}
              </span>
            )}
          </div>
          <p className="text-sm text-foreground leading-snug font-medium">{q.question}</p>
          {q.appearsBecause && (
            <p className="text-xs italic text-muted-foreground mt-2">{q.appearsBecause}</p>
          )}
          {!disabled && (
            <div className="mt-3">
              <StateIndicator state={q.state} isIndustryDefault={q.isIndustryDefault} />
            </div>
          )}
        </div>
        <div className="min-w-0">
          <div className={cn(disabled && "pointer-events-none")} id={`answer-${q.id}`}>
            <AnswerInput q={q} onChange={onChange} disabled={disabled} />
          </div>
          {!disabled && q.state === "answered" && q.isIndustryDefault && (
        <button
          onClick={() => {
            const el = document.getElementById(`answer-${q.id}`);
            el?.scrollIntoView({ behavior: "smooth", block: "center" });
            const focusable = el?.querySelector<HTMLElement>("input, textarea, button");
            focusable?.focus();
          }}
          className="mt-3 inline-flex items-center gap-1.5 text-xs text-ai hover:underline"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Customize for your dealership →
        </button>
          )}
          {!disabled && q.state === "deferring" && (
        <DeferringBanner
          suggestion={q.industryStandard ?? ""}
          onUseStandard={() =>
            onChange({ value: q.industryStandard, state: "answered", isIndustryDefault: true })
          }
          onCustomize={() => onChange({ state: "unanswered" })}
        />
          )}
          {!disabled && dirty && (
        <div className="mt-3 pt-3 border-t border-border/60 flex items-center justify-end gap-2">
          <span className="text-[11px] text-warning font-medium mr-auto">Unsaved</span>
          <Button size="sm" variant="outline" className="h-7 text-xs" onClick={onDiscard}>
            Discard
          </Button>
          <Button
            size="sm"
            className="h-7 text-xs bg-ai hover:bg-ai/90 text-ai-foreground border-0"
            onClick={onSave}
          >
            Save
          </Button>
        </div>
          )}
        </div>
      </div>
    </div>
  );
};

const DeferringBanner = ({
  suggestion,
  onUseStandard,
  onCustomize,
}: {
  suggestion: string;
  onUseStandard: () => void;
  onCustomize: () => void;
}) => (
  <div className="mt-4 rounded-lg border border-warning/40 p-4">
    <div className="flex items-center gap-2 text-warning">
      <AlertTriangle className="h-4 w-4" />
      <span className="text-sm font-medium">Currently deferring to dealer</span>
    </div>
    <p className="text-sm text-foreground/80 mt-2 leading-snug">
      Sofia will say "Let me connect you with our team" instead of answering. Most dealers in your
      market answer this directly.
    </p>
    {suggestion && (
      <p className="text-sm italic text-muted-foreground italic mt-2">
        Industry standard: "{suggestion}"
      </p>
    )}
    <div className="flex items-center gap-2 mt-3">
      <Button
        size="sm"
        onClick={() => {
          onUseStandard();
          toast.success("Applied industry standard");
        }}
        className="bg-ai text-ai-foreground border-0 hover:opacity-90"
      >
        Use industry standard
      </Button>
      <Button size="sm" variant="outline" onClick={onCustomize}>
        Customize
      </Button>
    </div>
  </div>
);

const AnswerInput = ({
  q,
  onChange,
  disabled = false,
}: {
  q: Question;
  onChange: (patch: Partial<Question>) => void;
  disabled?: boolean;
}) => {
  if (q.type === "yesno") {
    const current: YesNoReferValue =
      q.value === "yes" || q.value === "no"
        ? q.value
        : q.value === "refer" || q.state === "deferring"
          ? "refer"
          : "";
    return (
      <YesNoReferToggle
        value={current}
        disabled={disabled}
        onValueChange={(nv) => {
          if (nv === "refer") onChange({ value: "refer", state: "deferring" });
          else onChange({ value: nv, state: "answered" });
        }}
      />
    );
  }
  if (q.type === "button-group") {
    return (
      <ToggleGroup
        type="single"
        value={typeof q.value === "string" ? q.value : ""}
        onValueChange={(v: string) => {
          if (v) onChange({ value: v, state: "answered" });
        }}
        disabled={disabled}
        className="flex-wrap justify-start"
      >
        {q.options!.map((opt) => (
          <ToggleGroupItem
            key={opt}
            value={opt}
            variant="outline"
            className="data-[state=on]:bg-ai data-[state=on]:text-ai-foreground data-[state=on]:border-transparent"
          >
            {opt}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    );
  }
  if (q.type === "radio") {
    return (
      <RadioGroup
        value={typeof q.value === "string" ? q.value : ""}
        onValueChange={(v: string) => onChange({ value: v, state: "answered" })}
        disabled={disabled}
      >
        {q.options!.map((opt) => {
          const id = `${q.id}-${opt}`;
          return (
            <div key={opt} className="flex items-center gap-2.5">
              <RadioGroupItem value={opt} id={id} />
              <label htmlFor={id} className="text-sm cursor-pointer">
                {opt}
              </label>
            </div>
          );
        })}
      </RadioGroup>
    );
  }
  if (q.type === "range") {
    const v = q.value ?? { min: 0, max: 0 };
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1">
          <Input
            type="number"
            disabled={disabled}
            value={v.min}
            onChange={(e) =>
              onChange({ value: { ...v, min: parseFloat(e.target.value) || 0 }, state: "answered" })
            }
            className="h-9 w-24 text-sm bg-card"
          />
          {q.unit && <span className="text-sm text-muted-foreground">{q.unit}</span>}
        </div>
        <span className="text-xs text-muted-foreground">to</span>
        <div className="flex items-center gap-1">
          <Input
            type="number"
            disabled={disabled}
            value={v.max}
            onChange={(e) =>
              onChange({ value: { ...v, max: parseFloat(e.target.value) || 0 }, state: "answered" })
            }
            className="h-9 w-24 text-sm bg-card"
          />
          {q.unit && <span className="text-sm text-muted-foreground">{q.unit}</span>}
        </div>
      </div>
    );
  }
  if (q.type === "multi-select") {
    return <MultiSelect q={q} onChange={onChange} disabled={disabled} />;
  }
  return (
    <Input
      value={q.value ?? ""}
      disabled={disabled}
      onChange={(e) =>
        onChange({ value: e.target.value, state: e.target.value ? "answered" : "unanswered" })
      }
      placeholder={q.placeholder ?? "Type your answer..."}
      className="h-9 text-sm bg-card"
    />
  );
};

const MultiSelect = ({
  q,
  onChange,
  disabled = false,
}: {
  q: Question;
  onChange: (patch: Partial<Question>) => void;
  disabled?: boolean;
}) => {
  const selected: string[] = q.value ?? [];
  const baseOptions = q.options ?? [];
  const [meta, setMeta] = useState<
    Record<string, { answer: YesNoReferValue; detail: string }>
  >(() => {
    const m: Record<string, { answer: YesNoReferValue; detail: string }> = {};
    baseOptions.forEach((o) => {
      m[o] = { answer: selected.includes(o) ? "yes" : "", detail: "" };
    });
    return m;
  });
  const [customInput, setCustomInput] = useState("");
  const [extraOptions, setExtraOptions] = useState<string[]>(() =>
    selected.filter((s) => !baseOptions.includes(s)),
  );
  const allOptions = [...baseOptions, ...extraOptions];

  const commit = (nextMeta: typeof meta) => {
    const next = allOptions.filter((o) => nextMeta[o]?.answer === "yes");
    onChange({ value: next, state: next.length > 0 ? "answered" : "unanswered" });
  };
  const setAnswer = (opt: string, a: YesNoReferValue) => {
    setMeta((prev) => {
      const nm = { ...prev, [opt]: { ...(prev[opt] ?? { detail: "" }), answer: a } };
      commit(nm);
      return nm;
    });
  };
  const setDetail = (opt: string, d: string) => {
    setMeta((prev) => ({
      ...prev,
      [opt]: { ...(prev[opt] ?? { answer: "" as YesNoReferValue }), detail: d },
    }));
  };
  const addCustom = () => {
    const v = customInput.trim();
    if (!v || allOptions.includes(v)) return;
    setExtraOptions((e) => [...e, v]);
    setMeta((prev) => {
      const nm = { ...prev, [v]: { answer: "yes" as YesNoReferValue, detail: "" } };
      commit(nm);
      return nm;
    });
    setCustomInput("");
  };

  return (
    <div className="rounded-lg border border-border/70 overflow-hidden bg-card">
      <div className="divide-y divide-border/60">
        {allOptions.map((opt) => {
          const m = meta[opt] ?? { answer: "" as YesNoReferValue, detail: "" };
          const active = m.answer === "yes";
          return (
            <div
              key={opt}
              className="grid grid-cols-[30%_1fr] items-start gap-3 px-3.5 py-2.5"
            >
              <div className="text-sm font-medium text-foreground truncate pt-1.5">{opt}</div>
              <div className="flex flex-col gap-2">
                <YesNoReferToggle
                  value={m.answer}
                  disabled={disabled}
                  onValueChange={(v) => setAnswer(opt, v)}
                />
                <Input
                  value={m.detail}
                  disabled={disabled || !active}
                  onChange={(e) => setDetail(opt, e.target.value)}
                  placeholder={active ? "Add details (optional)" : "—"}
                  className="h-8 text-sm bg-background"
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-2 border-t border-border/60 px-3.5 py-2 bg-muted/20">
        <Plus className="h-3.5 w-3.5 text-muted-foreground" />
        <Input
          value={customInput}
          disabled={disabled}
          onChange={(e) => setCustomInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustom();
            }
          }}
          placeholder="Add custom option..."
          className="h-7 text-xs bg-background border-dashed"
        />
      </div>
    </div>
  );
};

/* ---------------- Yes / No / Refer segmented control ---------------- */
type YesNoReferValue = "yes" | "no" | "refer" | "";

const YesNoReferToggle = ({
  value,
  onValueChange,
  disabled = false,
}: {
  value: YesNoReferValue;
  onValueChange: (v: YesNoReferValue) => void;
  disabled?: boolean;
}) => {
  const options: { k: Exclude<YesNoReferValue, "">; l: string }[] = [
    { k: "yes", l: "Yes" },
    { k: "no", l: "No" },
    { k: "refer", l: "Refer to Dealer" },
  ];
  return (
    <div
      role="group"
      aria-label="Yes / No / Refer to Dealer"
      aria-disabled={disabled}
      className="flex items-center gap-2 text-xs font-medium shrink-0"
    >
      {options.map(({ k, l }) => {
        const active = value === k;
        return (
          <button
            key={k}
            type="button"
            disabled={disabled}
            onClick={() => onValueChange(k)}
            className={cn(
              "h-8 px-3.5 whitespace-nowrap rounded-md border transition-all",
              active
                ? "border-black bg-black text-white shadow-sm"
                : "border-border bg-card text-muted-foreground hover:border-black/40 hover:text-foreground hover:bg-black/5",
              disabled && "opacity-60 cursor-not-allowed",
            )}
          >
            {l}
          </button>
        );
      })}
    </div>
  );
};

export const Route = createFileRoute("/knowledge-base")({
  component: AIKnowledgeBase,
});
