import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { isValidFanzaUrl } from "@/lib/apiValidation";
import { replaceAffiliateIdInUrl } from "@/lib/dmmAffiliate";

export type ManualCampaignRow = {
  id: number | string;
  title: string;
  description?: string | null;
  feature_url: string;
  picture_url?: string | null;
  service?: string | null;
  floor?: string | null;
  priority?: number | null;
  is_active?: boolean;
  start_at?: string;
  end_at?: string;
};

export type FetchManualCampaignsParams = {
  service?: string;
  floor?: string;
};

/** trn_campaigns から有効な手動キャンペーンを取得（API / サーバーコンポーネント共通） */
export async function getManualCampaigns(
  params?: FetchManualCampaignsParams,
): Promise<ManualCampaignRow[]> {
  const now = new Date().toISOString();

  let query = supabase
    .from("trn_campaigns")
    .select("*")
    .eq("is_active", true)
    .lte("start_at", now)
    .gte("end_at", now)
    .order("priority", { ascending: true });

  if (params?.service && params.service !== "all") {
    query = query.eq("service", params.service);
  }

  if (params?.floor && params.floor !== "all") {
    query = query.eq("floor", params.floor);
  }

  const { data, error } = await query;

  if (error) {
    console.error("[getManualCampaigns] supabase error", { error, params });
    throw new Error("Failed to fetch manual campaigns");
  }

  return (data ?? [])
    .filter((row) => isValidFanzaUrl(row.feature_url))
    .map((row) => {
      const affiliateUrl = replaceAffiliateIdInUrl(row.feature_url);
      return {
        ...(row as ManualCampaignRow),
        feature_url: affiliateUrl ?? row.feature_url,
      };
    });
}
