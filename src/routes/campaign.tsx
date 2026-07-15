import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CreateCampaignDrawer } from "@/components/campaign/create-campaign-drawer";
import type { Campaign } from "@/components/campaign/campaign-data";
import type { StatusKey, KindKey } from "@/components/campaign/campaign-filter-rail";
import { CampaignList } from "@/components/campaign/campaign-list";
import { CampaignDetailPane } from "@/components/campaign/campaign-detail-pane";
import { CampaignSidePanel } from "@/components/campaign/campaign-side-panel";
import { CAMPAIGNS } from "@/components/campaign/campaign-data";

export const Route = createFileRoute("/campaign")({
  component: CampaignWorkspace,
  head: () => ({
    meta: [
      { title: "Campaigns — Drivee" },
      { name: "description", content: "Manage your email and text campaigns." },
    ],
  }),
});

function CampaignWorkspace() {
  const [status, setStatus] = useState<StatusKey>("all");
  const [kind, setKind] = useState<KindKey>(null);
  const [selectedId, setSelectedId] = useState<string | null>(CAMPAIGNS[0]?.id ?? null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editCampaign, setEditCampaign] = useState<Campaign | null>(null);

  const visible = useMemo(() => {
    return CAMPAIGNS.filter((c) => {
      if (status !== "all" && c.status !== status) return false;
      if (kind && c.kind !== kind) return false;
      return true;
    });
  }, [status, kind]);

  const selected = useMemo(() => CAMPAIGNS.find((c) => c.id === selectedId) ?? null, [selectedId]);

  return (
    <div className="relative h-[calc(100dvh-3.5rem)] w-full overflow-hidden bg-background">
      <div className="flex h-full min-h-0">
        <CampaignList
          campaigns={visible}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onCreate={() => setCreateOpen(true)}
          status={status}
          onStatus={setStatus}
          kind={kind}
          onKind={setKind}
        />
        <CampaignDetailPane campaign={selected} onEdit={(c) => setEditCampaign(c)} />
        <CampaignSidePanel campaigns={CAMPAIGNS} selected={selected} />
      </div>

      <CreateCampaignDrawer open={createOpen} onOpenChange={setCreateOpen} />
      <CreateCampaignDrawer
        open={!!editCampaign}
        onOpenChange={(v) => !v && setEditCampaign(null)}
        editCampaign={editCampaign ?? undefined}
      />
    </div>
  );
}
