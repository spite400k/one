import AccessLogger from "@/components/AccessLogger";
import CampaignDiscountSection from "@/components/campaigns/CampaignDiscountSection";
import ManualCampaignsSection from "@/components/campaigns/ManualCampaignsSection";
import { fetchAutoCampaigns } from "@/lib/fetchAutoCampaigns";
import { fetchManualCampaigns } from "@/lib/fetchCampaigns";

export default async function CampaignsPage() {
  const [manualCampaigns, autoCampaigns] = await Promise.all([
    fetchManualCampaigns().catch(() => []),
    fetchAutoCampaigns().catch(() => null),
  ]);

  return (
    <div className="space-y-8 px-4 py-8 md:px-8 lg:px-16">
      {manualCampaigns.length > 0 && (
        <>
          <AccessLogger accessType="display" screenId="ManualCampaign" />
          <ManualCampaignsSection
            campaigns={manualCampaigns}
            headingId="campaigns-manual-heading"
          />
        </>
      )}

      {autoCampaigns ? (
        <CampaignDiscountSection campaigns={autoCampaigns} />
      ) : (
        <p className="py-6 text-center text-sm text-site-accent">
          割引キャンペーン情報の取得に失敗しました。しばらくしてから再度お試しください。
        </p>
      )}
    </div>
  );
}
