import {
  getManualCampaigns,
  type FetchManualCampaignsParams,
} from "@/lib/manualCampaigns";

export type { FetchManualCampaignsParams };

/** サーバーコンポーネント用：Supabase から直接取得（自己 HTTP 呼び出し不要） */
export async function fetchManualCampaigns(params?: FetchManualCampaignsParams) {
  return getManualCampaigns(params);
}
