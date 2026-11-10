import { supabaseServer } from "@/lib/supabaseServer";
import {
  INDEXING_POLICY,
  isRecentWeeklyRankingRow,
} from "@/lib/seo/indexingPolicy";

/**
 * sitemap / noindex と同基準で、内部リンクしてよいジャンル ID を返す。
 * （現状 GENRE_ACTIVE_DAYS=0 → 週間ジャンルランキング掲載のみ）
 */
export async function filterLinkableGenreIds(
  ids: readonly (string | number)[],
): Promise<number[]> {
  const unique = [
    ...new Set(
      ids
        .map((id) => Number(id))
        .filter((n) => Number.isFinite(n) && n > 0),
    ),
  ];
  if (unique.length === 0) return [];

  if (INDEXING_POLICY.GENRE_ACTIVE_DAYS > 0) {
    // 将来: last_updated 判定を追加。現状は週間のみ。
  }

  const { data, error } = await supabaseServer
    .from("dmm_weekly_genre_rankings")
    .select("genre_id, year, week")
    .in("genre_id", unique);

  if (error) {
    console.error("[filterLinkableGenreIds] error:", error);
    return [];
  }

  return [
    ...new Set(
      (data ?? [])
        .filter((row) => isRecentWeeklyRankingRow(row))
        .map((row) => Number(row.genre_id))
        .filter((n) => Number.isFinite(n) && n > 0),
    ),
  ];
}
