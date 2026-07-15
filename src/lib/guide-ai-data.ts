import type { QuestionPrompt } from "@/components/conversations2/guide-ai-sheet";

export const CAR_QUESTION_PROMPTS: QuestionPrompt[] = [
  {
    id: "car-1",
    question: "Does this vehicle come with a factory warranty?",
    hint: "If extended, mention duration and what's covered.",
  },
  {
    id: "car-2",
    question: "Has this vehicle ever been in an accident?",
    hint: "Be specific — minor cosmetic vs. structural.",
  },
  { id: "car-3", question: "Are there any open recalls on this vehicle?" },
  { id: "car-4", question: "Is there a tow package or aftermarket equipment installed?" },
  {
    id: "car-5",
    question: "What's the firmest out-the-door price you can offer?",
    hint: "Include doc fees if applicable. Sofia will not negotiate below this.",
  },
  { id: "car-6", question: "Are you open to trade-ins on this vehicle?" },
  { id: "car-7", question: "Can the customer arrange shipping or out-of-state delivery?" },
  { id: "car-8", question: "Are pre-purchase inspections allowed at our dealership?" },
];

export const GENERAL_QUESTION_PROMPTS: QuestionPrompt[] = [
  {
    id: "gen-1",
    question: "What financing options should Sofia mention for this lead?",
    hint: "Bank preference, credit-tier flexibility, sub-prime partners.",
  },
  { id: "gen-2", question: "Does this customer have a trade-in we already discussed?" },
  {
    id: "gen-3",
    question: "What's the customer's typical response window?",
    hint: "e.g. only after 6pm, prefers weekends.",
  },
  {
    id: "gen-4",
    question: "Should Sofia hand off immediately if the customer asks about pricing?",
  },
  { id: "gen-5", question: "Are there any topics Sofia should avoid with this lead?" },
  { id: "gen-6", question: "Has the customer test-driven anything yet?" },
  { id: "gen-7", question: "Which sales rep is the primary contact for this lead?" },
];

export function getCarQuestionPrompts(): QuestionPrompt[] {
  return CAR_QUESTION_PROMPTS;
}

export function getGeneralQuestionPrompts(): QuestionPrompt[] {
  return GENERAL_QUESTION_PROMPTS;
}
