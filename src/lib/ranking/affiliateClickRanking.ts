import "server-only";

import { supabaseServer as supabase } from "@/lib/supabaseServer";
import {
  AFFILIATE_CLICK_DEFAULT_DAYS,
  AFFILIATE_CLICK_DEFAULT_LIMIT,
  AFFILIATE_CLICK_TREND_DEFAULT_DAYS,
  AFFILIATE_CLICK_TREND_DEFAULT_TOP_N,
  filterValidAffiliateClickItems,
  normalizeAffiliateClickItem,
  normalizeDailyTrendRow,
  type AffiliateClickDailyRow,
  type AffiliateClickRankingItem,
} from "@/lib/ranking/affiliateClickRankingShared";

export type {
  AffiliateClickDailyRow,
  AffiliateClickRankingItem,
} from "@/lib/ranking/affiliateClickRankingShared";

export {
  AFFILIATE_CLICK_DEFAULT_DAYS,
  AFFILIATE_CLICK_DEFAULT_LIMIT,
  AFFILIATE_CLICK_TREND_DEFAULT_DAYS,
  AFFILIATE_CLICK_TREND_DEFAULT_TOP_N,
  buildAffiliateClickDailyChartData,
  filterValidAffiliateClickItems,
  normalizeDailyTrendRow,
} from "@/lib/ranking/affiliateClickRankingShared";

export async function fetchAffiliateClickRanking(
  days = AFFILIATE_CLICK_DEFAULT_DAYS,
  limit = AFFILIATE_CLICK_DEFAULT_LIMIT,
): Promise<AffiliateClickRankingItem[]> {
  const { data, error } = await supabase.rpc("get_affiliate_click_ranking", {
    days,
    limit_count: limit,
  });
  if (error) throw new Error(error.message);
  return filterValidAffiliateClickItems(
    ((data ?? []) as Record<string, unknown>[]).map(normalizeAffiliateClickItem),
  );
}

export async function fetchAffiliateClickDailyTrend(
  days = AFFILIATE_CLICK_TREND_DEFAULT_DAYS,
  topN = AFFILIATE_CLICK_TREND_DEFAULT_TOP_N,
): Promise<AffiliateClickDailyRow[]> {
  const { data, error } = await supabase.rpc(
    "get_affiliate_click_daily_trend",
    {
      days,
      top_n: topN,
    },
  );
  if (error) throw new Error(error.message);
  return ((data ?? []) as Record<string, unknown>[]).map(normalizeDailyTrendRow);
}
