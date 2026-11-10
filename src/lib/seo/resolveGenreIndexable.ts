import { supabaseServer } from "@/lib/supabaseServer";
import {
  INDEXING_POLICY,
  isRecentWeeklyRankingRow,
} from "@/lib/seo/indexingPolicy";

/** 直近の週間ジャンルランキング掲載か（DB照会） */
export async function isInWeeklyGenreRanking(
  genreId: string | number,
): Promise<boolean> {
  const id = Number(genreId);
  if (!Number.isFinite(id)) return false;

  const { data, error } = await supabaseServer
    .from("dmm_weekly_genre_rankings")
    .select("genre_id, year, week")
    .eq("genre_id", id)
    .order("year", { ascending: false })
    .order("week", { ascending: false })
    .limit(50);

  if (error) {
    console.error("isInWeeklyGenreRanking error:", error);
    return false;
  }

  return (data ?? []).some((row) => isRecentWeeklyRankingRow(row));
}

/**
 * ジャンル詳細をインデックス対象とするか。
 * sitemap（GENRE_ACTIVE_DAYS=0 → 週間掲載のみ）と同期。
 */
export async function isIndexableGenreDetail(
  genreId: string | number,
): Promise<boolean> {
  if (INDEXING_POLICY.GENRE_ACTIVE_DAYS <= 0) {
    return isInWeeklyGenreRanking(genreId);
  }
  // GENRE_ACTIVE_DAYS > 0 のときは将来 last_updated 判定を追加する
  return isInWeeklyGenreRanking(genreId);
}
