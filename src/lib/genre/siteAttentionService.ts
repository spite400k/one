import type { SupabaseClient } from "@supabase/supabase-js";
import { EXCLUDED_SORT_THRESHOLD } from "@/lib/genre/weeklyGenreRanking";
import type { GenreItem, SiteAttentionGenre, SiteAttentionResponse } from "@/types/mstGenreSort";

export const SITE_ATTENTION_DAYS = 7;
export const SITE_ATTENTION_GENRE_LIMIT = 5;
export const SITE_ATTENTION_ITEMS_LIMIT = 3;
export const SITE_ATTENTION_ACCESS_ITEM_POOL = 100;

type AccessRankingRow = {
  content_id: string;
  count?: number;
  access_count?: number;
};

type GenreAccessRow = {
  genre_id: number;
  access_count: number;
};

type ItemRow = {
  content_id: string;
  title: string;
  image_small_url: string | null;
  image_large_url: string | null;
  release_date: string | null;
  genre_ids: number[] | null;
};

type GenreSortRow = {
  genre_id: number;
  genres_name: string;
  sort: number | null;
  genre_ruby: string | null;
};

function toGenreItem(item: ItemRow): GenreItem {
  return {
    content_id: item.content_id,
    title: item.title,
    image_small_url: item.image_small_url ?? "",
    image_large_url: item.image_large_url ?? "",
    release_date: item.release_date ?? "",
    genre_ids: item.genre_ids ?? [],
  };
}

async function fetchExcludedGenreIds(
  supabase: SupabaseClient,
  service: string,
  floor: string
): Promise<Set<number>> {
  const { data } = await supabase
    .from("mst_genre_sort")
    .select("genre_id, sort")
    .eq("service_code", service)
    .eq("floor_code", floor);

  return new Set(
    (data ?? [])
      .filter((row) => row.sort == null || row.sort >= EXCLUDED_SORT_THRESHOLD)
      .map((row) => row.genre_id)
  );
}

async function fetchGenreMeta(
  supabase: SupabaseClient,
  service: string,
  floor: string,
  genreIds: number[]
): Promise<Map<number, { genres_name: string; genre_ruby: string | null }>> {
  const meta = new Map<number, { genres_name: string; genre_ruby: string | null }>();

  const { data: sortRows } = await supabase
    .from("mst_genre_sort")
    .select("genre_id, genres_name, genre_ruby")
    .eq("service_code", service)
    .eq("floor_code", floor)
    .in("genre_id", genreIds);

  for (const row of sortRows ?? []) {
    meta.set(row.genre_id, {
      genres_name: row.genres_name,
      genre_ruby: row.genre_ruby ?? null,
    });
  }

  const missingIds = genreIds.filter((id) => !meta.has(id));
  if (missingIds.length) {
    const { data: mstGenres } = await supabase
      .from("mst_genre")
      .select("genre_id, genres_name, genre_ruby")
      .in("genre_id", missingIds);

    for (const row of mstGenres ?? []) {
      meta.set(row.genre_id, {
        genres_name: row.genres_name,
        genre_ruby: row.genre_ruby ?? null,
      });
    }
  }

  return meta;
}

async function fetchAccessRankingRows(
  supabase: SupabaseClient,
  service: string,
  floor: string,
  days: number
): Promise<AccessRankingRow[]> {
  const { data, error } = await supabase.rpc("get_access_ranking_service_floor", {
    p_service: service,
    p_floor: floor,
    p_days: days,
    p_limit: SITE_ATTENTION_ACCESS_ITEM_POOL,
  });

  if (error) throw error;
  return (data ?? []) as AccessRankingRow[];
}

async function fetchGenreAccessRows(
  supabase: SupabaseClient,
  service: string,
  floor: string,
  days: number
): Promise<GenreAccessRow[]> {
  const { data, error } = await supabase.rpc(
    "get_genre_access_ranking_service_floor",
    {
      p_service: service,
      p_floor: floor,
      p_days: days,
      p_limit: SITE_ATTENTION_GENRE_LIMIT + 10,
    }
  );

  if (error) throw error;
  return (data ?? []) as GenreAccessRow[];
}

function pickItemsForGenre(
  genreId: number,
  accessRows: AccessRankingRow[],
  itemMap: Map<string, ItemRow>,
  limit: number
): GenreItem[] {
  const items: GenreItem[] = [];

  for (const row of accessRows) {
    const item = itemMap.get(row.content_id);
    if (!item?.genre_ids?.includes(genreId)) continue;
    items.push(toGenreItem(item));
    if (items.length >= limit) break;
  }

  return items;
}

export async function resolveSiteAttentionGenres(
  supabase: SupabaseClient,
  service: string,
  floor: string,
  days: number = SITE_ATTENTION_DAYS
): Promise<SiteAttentionResponse | null> {
  const excludedIds = await fetchExcludedGenreIds(supabase, service, floor);

  let genreAccessRows: GenreAccessRow[] = [];
  try {
    genreAccessRows = await fetchGenreAccessRows(supabase, service, floor, days);
  } catch {
    genreAccessRows = [];
  }

  genreAccessRows = genreAccessRows.filter((row) => !excludedIds.has(row.genre_id));
  if (!genreAccessRows.length) {
    return null;
  }

  let accessRows: AccessRankingRow[] = [];
  try {
    accessRows = await fetchAccessRankingRows(supabase, service, floor, days);
  } catch {
    return null;
  }

  if (!accessRows.length) {
    return null;
  }

  const contentIds = accessRows.map((row) => row.content_id);
  const { data: itemRows, error: itemError } = await supabase
    .from("vw_posted_dmm_items")
    .select(
      "content_id, title, image_small_url, image_large_url, release_date, genre_ids"
    )
    .in("content_id", contentIds)
    .eq("service", service)
    .eq("floor", floor);

  if (itemError || !itemRows?.length) {
    return null;
  }

  const itemMap = new Map(
    (itemRows as ItemRow[]).map((item) => [item.content_id, item])
  );

  const topGenreRows = genreAccessRows.slice(0, SITE_ATTENTION_GENRE_LIMIT);
  const genreIds = topGenreRows.map((row) => row.genre_id);
  const meta = await fetchGenreMeta(supabase, service, floor, genreIds);

  const genres: SiteAttentionGenre[] = [];

  topGenreRows.forEach((row, index) => {
    const genreMeta = meta.get(row.genre_id);
    if (!genreMeta) return;

    const items = pickItemsForGenre(
      row.genre_id,
      accessRows,
      itemMap,
      SITE_ATTENTION_ITEMS_LIMIT
    );
    if (!items.length) return;

    genres.push({
      genre_id: row.genre_id,
      genres_name: genreMeta.genres_name,
      sort: index + 1,
      access_count: Number(row.access_count),
      genre_ruby: genreMeta.genre_ruby,
      items,
    });
  });

  if (!genres.length) {
    return null;
  }

  return { days, genres };
}
