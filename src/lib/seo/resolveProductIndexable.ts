import { supabaseServer } from "@/lib/supabaseServer";
import { isRecentWeeklyRankingRow } from "@/lib/seo/indexingPolicy";
import { isIndexablePublicPath } from "@/lib/seo/indexablePaths";

/** 直近の週間ランキング掲載作品か（DB照会） */
export async function isInWeeklyRanking(contentId: string): Promise<boolean> {
  const { data, error } = await supabaseServer
    .from("dmm_weekly_rankings")
    .select("content_id, year, week")
    .eq("content_id", contentId);

  if (error) {
    console.error("isInWeeklyRanking error:", error);
    return false;
  }

  return (data ?? []).some((row) => isRecentWeeklyRankingRow(row));
}

/** 商品詳細をインデックス対象とするか（sitemap パス集合と同期） */
export async function isIndexableProduct(
  _item: { content_id: string },
  pathname: string,
): Promise<boolean> {
  return isIndexablePublicPath(pathname);
}
