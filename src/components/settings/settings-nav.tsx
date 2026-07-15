import { useState } from "react";
import {
  Building2,
  Bot,
  Radio,
  Users,
  SlidersHorizontal,
  Mail,
  MessageSquare,
  ListChecks,
  ListTodo,
  Repeat,
  ChevronDown,
  CreditCard,
  type LucideIcon,
} from "lucide-react";
import { motion } from "framer-motion";

export type SettingsSectionId =
  | "dealership-profile"
  | "channels"
  | "user-management"
  | "billing"
  | "ai-customization"
  | "email-message"
  | "email-signature"
  | "sms-message"
  | "technical-questions"
  | "special-rules"
  | "custom-follow-up";

export type SettingsNavItem = {
  id: SettingsSectionId;
  label: string;
  icon: LucideIcon;
};

export type SettingsNavGroup = {
  id: string;
  label: string;
  icon: LucideIcon;
  items: SettingsNavItem[];
};

export const settingsGroups: SettingsNavGroup[] = [
  {
    id: "dealership",
    label: "Dealership",
    icon: Building2,
    items: [
      { id: "dealership-profile", label: "Dealership Profile", icon: Building2 },
      { id: "channels", label: "Channels", icon: Radio },
      { id: "user-management", label: "User Management", icon: Users },
    ],
  },
  {
    id: "account",
    label: "Account",
    icon: CreditCard,
    items: [{ id: "billing", label: "Billing & Subscription", icon: CreditCard }],
  },
  {
    id: "ai-settings",
    label: "AI Settings",
    icon: Bot,
    items: [
      { id: "ai-customization", label: "AI Customization", icon: SlidersHorizontal },
      { id: "email-message", label: "Email Message", icon: Mail },
      { id: "email-signature", label: "Email Signature", icon: Mail },
      { id: "sms-message", label: "SMS Message", icon: MessageSquare },
      { id: "technical-questions", label: "Technical Questions", icon: ListChecks },
      { id: "special-rules", label: "Special Rules", icon: ListTodo },
      { id: "custom-follow-up", label: "Custom Follow Up", icon: Repeat },
    ],
  },
];

export function findSettingsItem(id: SettingsSectionId): SettingsNavItem | undefined {
  for (const g of settingsGroups) {
    const hit = g.items.find((i) => i.id === id);
    if (hit) return hit;
  }
  return undefined;
}

type Props = {
  active: SettingsSectionId;
  onSelect: (id: SettingsSectionId) => void;
};

export function SettingsNav({ active, onSelect }: Props) {
  const [open, setOpen] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(settingsGroups.map((g) => [g.id, true])),
  );

  return (
    <nav className="space-y-4 rounded-xl border border-panel-border bg-panel p-2">
      {settingsGroups.map((group) => {
        const GroupIcon = group.icon;
        const isOpen = open[group.id];
        return (
          <div key={group.id}>
            <button
              type="button"
              onClick={() => setOpen((s) => ({ ...s, [group.id]: !s[group.id] }))}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground hover:text-foreground"
            >
              <span className="flex items-center gap-2">
                <GroupIcon className="h-3.5 w-3.5" />
                {group.label}
              </span>
              <motion.span animate={{ rotate: isOpen ? 0 : -90 }} transition={{ duration: 0.18 }}>
                <ChevronDown className="h-3.5 w-3.5" />
              </motion.span>
            </button>
            {isOpen && (
              <ul className="mt-1 space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = active === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onSelect(item.id)}
                        className={`group flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] transition-all ${
                          isActive
                            ? "bg-gradient-to-r from-ai-soft to-ai-soft/40 text-ai font-semibold shadow-sm"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${isActive ? "text-ai" : ""}`}
                          strokeWidth={isActive ? 2.25 : 1.75}
                        />
                        <span className="truncate">{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}
