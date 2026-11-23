import type { SupabaseClient } from "@supabase/supabase-js";
import type { WeeklyRankingItem } from "@/lib/ranking";
import {
  withAffiliateUrls,
  type AffiliateUrlFields,
} from "@/lib/dmmAffiliate";

const MATERIALIZED_ITEM_SELECT = `
  rank,
  content_id,
  floor_rank,
  is_new,
  rank_diff,
  genre_id,
  item:vw_posted_dmm_items!inner (
    title,
    maker,
    price,
    campaign,
    review_average,
    review_count,
    release_date,
    item_url,
    affiliate_url,
    image_small_url,
    image_large_url,
    sample_images,
    genres,
    genre_ids
  )
`;

type MaterializedRow = {
  rank: number;
  content_id: string;
  floor_rank?: number | null;
  is_new?: boolean | null;
  rank_diff?: number | null;
  genre_id: number;
  item?: Record<string, unknown> | Record<string, unknown>[] | null;
};

function normalizeItem(
  item: MaterializedRow["item"],
): Record<string, unknown> | null {
  if (!item) return null;
  if (Array.isArray(item)) {
    const first = item[0];
    return first && typeof first === "object"
      ? (first as Record<string, unknown>)
      : null;
  }
  return item;
}

/**
 * Load genre-axis weekly chart from dmm_weekly_genre_item_rankings.
 * When multiple genre_ids are requested, merges by best (lowest) floor_rank
 * then renumbers 1..n.
 * Returns null when the materialization has no rows (caller should fall back).
 */
export async function fetchMaterializedGenreItemRanking(
  supabase: SupabaseClient,
  service: string,
  floor: string,
  year: number,
  week: number,
  genreIds: number[],
): Promise<WeeklyRankingItem[] | null> {
  if (!genreIds.length) return null;

  const { data, error } = await supabase
    .from("dmm_weekly_genre_item_rankings")
    .select(MATERIALIZED_ITEM_SELECT)
    .eq("service", service)
    .eq("floor", floor)
    .eq("year", year)
    .eq("week", week)
    .in("genre_id", genreIds)
    .order("rank", { ascending: true });

  if (error) {
    console.error(
      "[fetchMaterializedGenreItemRanking]",
      error.message,
    );
    return null;
  }

  // Supabase join typing can infer `item` as an array; normalize via unknown.
  const rows = (data ?? []) as unknown as MaterializedRow[];
  if (!rows.length) return null;

  // Dedupe content_id across genre_ids: keep earliest floor_rank / rank
  const best = new Map<string, MaterializedRow>();
  for (const row of rows) {
    const id = String(row.content_id ?? "");
    if (!id) continue;
    const prev = best.get(id);
    const score = Number(row.floor_rank ?? row.rank) || Number(row.rank);
    const prevScore = prev
      ? Number(prev.floor_rank ?? prev.rank) || Number(prev.rank)
      : Infinity;
    if (!prev || score < prevScore) {
      best.set(id, row);
    }
  }

  const merged = [...best.values()].sort((a, b) => {
    const sa = Number(a.floor_rank ?? a.rank) || Number(a.rank);
    const sb = Number(b.floor_rank ?? b.rank) || Number(b.rank);
    return sa - sb;
  });

  return merged.map((row, index) => {
    const item = normalizeItem(row.item);
    const enriched = withAffiliateUrls({
      ...row,
      ...item,
      content_id: row.content_id,
      rank: index + 1,
      is_new: Boolean(row.is_new),
      rank_diff: row.rank_diff == null ? null : Number(row.rank_diff),
      final_score: 0,
      avg_rating: Number(item?.review_average) || 0,
      review_count: Number(item?.review_count) || 0,
    } as AffiliateUrlFields) as WeeklyRankingItem;
    return enriched;
  });
}
