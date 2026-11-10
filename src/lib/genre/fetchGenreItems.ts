import { createCachedServerFn } from "@/lib/serverCache";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import type { GenreItem } from "@/types/mstGenreSort";

export type GenreItemsResult = {
  genreId: string;
  items: GenreItem[];
};

/**
 * ジャンル配下の作品一覧。
 * 公開 URL への自己 HTTP（Cloudflare / middleware 403）を避けるため、Supabase を直接参照する。
 * DB エラー時は throw（呼び出し側で空配列フォールバック可）。
 */
async function fetchGenreItemsUncached(
  genreId: string,
  service: string,
  floor: string,
  limit: number,
): Promise<GenreItemsResult> {
  if (!genreId || !service || !floor) {
    throw new Error("Invalid genre items params");
  }

  const genreIdNum = Number(genreId);
  if (!Number.isFinite(genreIdNum)) {
    throw new Error("Invalid genreId");
  }

  const { data: items, error } = await supabase
    .from("vw_posted_dmm_items")
    .select(
      "content_id,title,image_small_url,image_large_url,release_date,genre_ids",
    )
    .overlaps("genre_ids", [genreIdNum])
    .eq("service", service)
    .eq("floor", floor)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw error;
  }

  return {
    genreId,
    items: (items ?? []) as GenreItem[],
  };
}

const fetchGenreItemsCached = createCachedServerFn(
  fetchGenreItemsUncached,
  "fetchGenreItems",
  { revalidate: 3600, tags: ["genre-items"] },
);

/** 旧 fetch revalidate: 3600 */
export async function fetchGenreItems(
  genreId: string,
  service: string,
  floor: string,
  limit = 300,
): Promise<GenreItemsResult> {
  return fetchGenreItemsCached(genreId, service, floor, limit);
}

/** ページ用: 失敗時は空一覧 */
export async function fetchGenreItemsSafe(
  genreId: string,
  service: string,
  floor: string,
  limit = 300,
): Promise<GenreItemsResult> {
  try {
    return await fetchGenreItems(genreId, service, floor, limit);
  } catch (e) {
    console.error("[fetchGenreItemsSafe]", e);
    return { genreId, items: [] };
  }
}
