import { createFileRoute } from "@tanstack/react-router";
import { useRole } from "@/components/role-context";
import { BdcView } from "@/components/views/bdc-view";
import { ManagerView } from "@/components/views/manager-view";
import { OwnerView } from "@/components/views/owner-view";
import { SofiaHuddle } from "@/components/sofia-huddle";
import { WalkthroughLauncher } from "@/components/walkthrough/walkthrough";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Today — Drive Command" },
      {
        name: "description",
        content: "Your daily command center for leads, appointments, and AI-driven priorities.",
      },
    ],
  }),
  component: TodayPage,
});

function TodayPage() {
  const { role } = useRole();
  return (
    <main>
      {/* Full-bleed immersive hero */}
      <SofiaHuddle />
      <div className="mx-auto max-w-[1400px] px-6 pb-8">
        {role === "bdc" && <BdcView />}
        {role === "manager" && <ManagerView />}
        {role === "owner" && <OwnerView />}
      </div>
      <WalkthroughLauncher />
    </main>
  );
}
