import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { z } from "zod";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { ComingSoon } from "@/components/coming-soon";
import {
  SettingsNav,
  findSettingsItem,
  type SettingsSectionId,
} from "@/components/settings/settings-nav";
import { DealershipProfilePage } from "@/components/settings/pages/dealership-profile";
import { ChannelsPage } from "@/components/settings/pages/channels";
import { AiCustomizationPage } from "@/components/settings/pages/ai-customization";
import { EmailMessagePage } from "@/components/settings/pages/email-message";
import { EmailSignaturePage } from "@/components/settings/pages/email-signature";
import { SmsMessagePage } from "@/components/settings/pages/sms-message";
import { SpecialRulesPage } from "@/components/settings/pages/special-rules";
import { UserManagementPage } from "@/components/settings/pages/user-management";
import { CustomFollowUpPage } from "@/components/settings/pages/custom-follow-up";
import { BillingPage } from "@/components/settings/pages/billing";

const VALID_SECTIONS: SettingsSectionId[] = [
  "dealership-profile",
  "channels",
  "user-management",
  "billing",
  "ai-customization",
  "email-message",
  "email-signature",
  "sms-message",
  "technical-questions",
  "special-rules",
  "custom-follow-up",
];

const searchSchema = z.object({
  section: fallback(z.string(), "").default(""),
});

export const Route = createFileRoute("/settings")({
  validateSearch: zodValidator(searchSchema),
  component: SettingsPage,
});

function SettingsPage() {
  const search = Route.useSearch();
  const initial = (
    search.section && VALID_SECTIONS.includes(search.section as SettingsSectionId)
      ? (search.section as SettingsSectionId)
      : "dealership-profile"
  ) as SettingsSectionId;
  const [section, setSection] = useState<SettingsSectionId>(initial);

  useEffect(() => {
    if (search.section && VALID_SECTIONS.includes(search.section as SettingsSectionId)) {
      setSection(search.section as SettingsSectionId);
    }
  }, [search.section]);

  const renderContent = () => {
    switch (section) {
      case "dealership-profile":
        return <DealershipProfilePage onNavigate={setSection} />;
      case "channels":
        return <ChannelsPage />;
      case "billing":
        return <BillingPage />;
      case "ai-customization":
        return <AiCustomizationPage />;
      case "email-message":
        return <EmailMessagePage />;
      case "email-signature":
        return <EmailSignaturePage />;
      case "sms-message":
        return <SmsMessagePage />;
      case "special-rules":
        return <SpecialRulesPage />;
      case "user-management":
        return <UserManagementPage />;
      case "custom-follow-up":
        return <CustomFollowUpPage />;
      default: {
        const item = findSettingsItem(section);
        return (
          <ComingSoon
            title={item?.label ?? "Coming soon"}
            description="We're building this next."
          />
        );
      }
    }
  };

  return (
    <main className="min-h-[calc(100dvh-3.5rem)] bg-background">
      <div className="mx-auto max-w-[1400px] px-6 py-8">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Settings</h1>
        </header>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr]">
          <aside className="lg:sticky lg:top-[4.5rem] lg:h-[calc(100dvh-6rem)] lg:overflow-y-auto lg:pr-1">
            <SettingsNav active={section} onSelect={setSection} />
          </aside>

          <section className="min-w-0">
            <div className={section === "email-message" ? "max-w-[1200px]" : "max-w-[880px]"}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={section}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                >
                  {renderContent()}
                </motion.div>
              </AnimatePresence>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
