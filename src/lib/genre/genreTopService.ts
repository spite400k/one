import type { SupabaseClient } from "@supabase/supabase-js";
import {
  buildTrendingGenres,
  computeRankDiff,
  EXCLUDED_SORT_THRESHOLD,
  GENRE_ITEMS_LIMIT,
  GENRE_RANKING_LIMIT,
  pickRankingItemsForGenre,
  scoreGenreFromRankings,
  topGenresFromScores,
  type RankingItemRow,
} from "@/lib/genre/weeklyGenreRanking";
import type { GenreBlock, GenreItem, GenreTopResponse } from "@/types/mstGenreSort";

type GenreSortRow = {
  genre_id: number;
  genres_name: string;
  sort: number | null;
  genre_ruby: string | null;
};

type WeeklyRankingItem = {
  title: string;
  image_small_url: string | null;
  image_large_url: string | null;
  release_date: string | null;
  genre_ids: number[] | null;
};

type WeeklyRankingRow = {
  rank: number;
  content_id: string;
  item: WeeklyRankingItem | null;
};

type SupabaseWeeklyRankingRow = {
  rank: number;
  content_id: string;
  item: WeeklyRankingItem | WeeklyRankingItem[] | null;
};

function normalizeWeeklyRankingRow(row: SupabaseWeeklyRankingRow): WeeklyRankingRow {
  const item = Array.isArray(row.item) ? (row.item[0] ?? null) : row.item;
  return { rank: row.rank, content_id: row.content_id, item };
}

type StoredGenreRankingRow = {
  genre_id: number;
  sort: number;
  score: number;
  prev_sort: number | null;
  rank_diff: number | null;
  is_new: boolean;
  genres_name: string;
  genre_ruby: string | null;
  items_json: GenreItem[];
};

function toRankingItemRows(rankings: WeeklyRankingRow[]): RankingItemRow[] {
  return rankings.map((row) => ({
    rank: row.rank,
    content_id: row.content_id,
    genre_ids: row.item?.genre_ids ?? null,
    title: row.item?.title ?? "",
    image_small_url: row.item?.image_small_url ?? null,
    image_large_url: row.item?.image_large_url ?? null,
    release_date: row.item?.release_date ?? null,
  }));
}

function toGenreItems(items: RankingItemRow[]): GenreItem[] {
  return items.map((item) => ({
    content_id: item.content_id,
    title: item.title,
    image_small_url: item.image_small_url ?? "",
    image_large_url: item.image_large_url ?? "",
    release_date: item.release_date ?? "",
    genre_ids: item.genre_ids ?? [],
  }));
}

async function fetchGenreSortRows(
  supabase: SupabaseClient,
  service: string,
  floor: string
): Promise<GenreSortRow[]> {
  const { data, error } = await supabase
    .from("mst_genre_sort")
    .select("genre_id, genres_name, sort, genre_ruby")
    .eq("service_code", service)
    .eq("floor_code", floor);

  if (error) throw error;
  return (data ?? []) as GenreSortRow[];
}

async function fetchWeeklyRankings(
  supabase: SupabaseClient,
  service: string,
  floor: string,
  year: number,
  week: number
): Promise<WeeklyRankingRow[]> {
  const { data, error } = await supabase
    .from("dmm_weekly_rankings")
    .select(
      `
      rank,
      content_id,
      item:vw_posted_dmm_items (
        title,
        image_small_url,
        image_large_url,
        release_date,
        genre_ids
      )
    `
    )
    .eq("service", service)
    .eq("floor", floor)
    .eq("year", year)
    .eq("week", week)
    .order("rank", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) =>
    normalizeWeeklyRankingRow(row as SupabaseWeeklyRankingRow)
  );
}

async function fetchPrevGenreSorts(
  supabase: SupabaseClient,
  service: string,
  floor: string,
  year: number,
  week: number
): Promise<Map<number, number>> {
  const { data: pages } = await supabase
    .from("dmm_weekly_ranking_pages")
    .select("year, week")
    .eq("service", service)
    .eq("floor", floor)
    .order("year", { ascending: true })
    .order("week", { ascending: true });

  if (!pages?.length) return new Map();

  const currentIndex = pages.findIndex(
    (page) => page.year === year && page.week === week
  );
  if (currentIndex <= 0) return new Map();

  const prevPage = pages[currentIndex - 1];
  const { data } = await supabase
    .from("dmm_weekly_genre_rankings")
    .select("genre_id, sort")
    .eq("service", service)
    .eq("floor", floor)
    .eq("year", prevPage.year)
    .eq("week", prevPage.week);

  return new Map((data ?? []).map((row) => [row.genre_id, row.sort]));
}

async function fetchWeekNavigation(
  supabase: SupabaseClient,
  service: string,
  floor: string,
  year: number,
  week: number
): Promise<{ prevDate: string | null; nextDate: string | null }> {
  const { data } = await supabase
    .from("dmm_weekly_ranking_pages")
    .select("prevDate, nextDate")
    .eq("service", service)
    .eq("floor", floor)
    .eq("year", year)
    .eq("week", week)
    .maybeSingle();

  return {
    prevDate: data?.prevDate ?? null,
    nextDate: data?.nextDate ?? null,
  };
}

export async function computeWeeklyGenreTop(
  supabase: SupabaseClient,
  service: string,
  floor: string,
  year: number,
  week: number,
  prevSorts?: Map<number, number>
): Promise<GenreBlock[]> {
  const rankings = await fetchWeeklyRankings(supabase, service, floor, year, week);
  if (!rankings.length) return [];

  const sortRows = await fetchGenreSortRows(supabase, service, floor);
  const excludedIds = new Set(
    sortRows
      .filter((g) => g.sort == null || g.sort >= EXCLUDED_SORT_THRESHOLD)
      .map((g) => g.genre_id)
  );
  const sortMeta = new Map(
    sortRows
      .filter((g) => g.sort != null && g.sort < EXCLUDED_SORT_THRESHOLD)
      .map((g) => [g.genre_id, g])
  );

  const rankingRows = toRankingItemRows(rankings);
  const scores = scoreGenreFromRankings(
    rankingRows,
    (genreId) => !excludedIds.has(genreId)
  );
  const topGenres = topGenresFromScores(scores, GENRE_RANKING_LIMIT);
  if (!topGenres.length) return [];

  const previousSorts =
    prevSorts ?? (await fetchPrevGenreSorts(supabase, service, floor, year, week));

  const missingIds = topGenres
    .map((g) => g.genre_id)
    .filter((id) => !sortMeta.has(id));

  const mstGenreNames = new Map<
    number,
    { genres_name: string; genre_ruby: string | null }
  >();

  if (missingIds.length) {
    const { data: mstGenres } = await supabase
      .from("mst_genre")
      .select("genre_id, genres_name, genre_ruby")
      .in("genre_id", missingIds);

    for (const genre of mstGenres ?? []) {
      mstGenreNames.set(genre.genre_id, genre);
    }
  }

  const genres: GenreBlock[] = [];

  for (const topGenre of topGenres) {
    const meta =
      sortMeta.get(topGenre.genre_id) ?? mstGenreNames.get(topGenre.genre_id);
    if (!meta) continue;

    const prevSort = previousSorts.get(topGenre.genre_id) ?? null;
    const rankDiff = computeRankDiff(topGenre.sort, prevSort);
    const picked = pickRankingItemsForGenre(
      topGenre.genre_id,
      rankingRows,
      GENRE_ITEMS_LIMIT
    );

    genres.push({
      genre: {
        genre_id: topGenre.genre_id,
        genres_name: meta.genres_name,
        sort: topGenre.sort,
        genre_ruby: meta.genre_ruby ?? null,
        prev_sort: prevSort,
        rank_diff: rankDiff,
        is_new: prevSort == null,
      },
      items: toGenreItems(picked),
    });
  }

  return genres;
}

export async function loadStoredGenreTop(
  supabase: SupabaseClient,
  service: string,
  floor: string,
  year?: number,
  week?: number
): Promise<GenreTopResponse | null> {
  let targetYear: number;
  let targetWeek: number;

  if (year != null && week != null) {
    targetYear = year;
    targetWeek = week;
  } else {
    const { data: latest } = await supabase
      .from("dmm_weekly_genre_rankings")
      .select("year, week")
      .eq("service", service)
      .eq("floor", floor)
      .order("year", { ascending: false })
      .order("week", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!latest) return null;
    targetYear = latest.year;
    targetWeek = latest.week;
  }

  const { data: rows, error } = await supabase
    .from("dmm_weekly_genre_rankings")
    .select(
      "genre_id, sort, score, prev_sort, rank_diff, is_new, genres_name, genre_ruby, items_json"
    )
    .eq("service", service)
    .eq("floor", floor)
    .eq("year", targetYear)
    .eq("week", targetWeek)
    .order("sort", { ascending: true });

  if (error || !rows?.length) return null;

  const storedRows = rows as StoredGenreRankingRow[];
  const genres: GenreBlock[] = storedRows.map((row) => ({
    genre: {
      genre_id: row.genre_id,
      genres_name: row.genres_name,
      sort: row.sort,
      genre_ruby: row.genre_ruby,
      prev_sort: row.prev_sort,
      rank_diff: row.rank_diff,
      is_new: row.is_new,
    },
    items: row.items_json ?? [],
  }));

  const navigation = await fetchWeekNavigation(
    supabase,
    service,
    floor,
    targetYear,
    targetWeek
  );

  return {
    week: { year: targetYear, week: targetWeek },
    source: "weekly_ranking",
    genres,
    trending: buildTrendingGenres(genres),
    ...navigation,
  };
}

type ManualDmmItem = {
  content_id: string;
  title: string;
  image_small_url: string | null;
  image_large_url: string | null;
  release_date: string | null;
  genre_ids: number[] | null;
};

/** 週次ランキングが無いときの手動ソート TOP */
export async function resolveManualGenreTop(
  supabase: SupabaseClient,
  service: string,
  floor: string,
): Promise<GenreBlock[]> {
  const { data: genres, error: genreError } = await supabase
    .from("mst_genre_sort")
    .select("genre_id, genres_name, sort, genre_ruby")
    .eq("service_code", service)
    .eq("floor_code", floor)
    .not("sort", "is", null)
    .lt("sort", EXCLUDED_SORT_THRESHOLD)
    .order("sort", { ascending: true })
    .limit(GENRE_RANKING_LIMIT);

  if (genreError || !genres?.length) {
    throw genreError ?? new Error("No genres found");
  }

  const genreIds = genres.map((g) => g.genre_id);

  const { data: items, error: itemError } = await supabase
    .from("vw_posted_dmm_items")
    .select(
      "content_id,title,image_small_url,image_large_url,release_date,genre_ids",
    )
    .overlaps("genre_ids", genreIds)
    .eq("service", service)
    .eq("floor", floor)
    .order("created_at", { ascending: false })
    .limit(300);

  if (itemError) {
    throw itemError;
  }

  const typedItems = (items ?? []) as ManualDmmItem[];
  const itemsByGenre: Record<number, ManualDmmItem[]> = {};
  const usedContentIds = new Set<string>();

  for (const genre of genres) {
    const gid = genre.genre_id;
    itemsByGenre[gid] = [];

    for (const item of typedItems) {
      if (usedContentIds.has(item.content_id)) continue;
      if (!item.genre_ids?.includes(gid)) continue;

      itemsByGenre[gid].push(item);
      usedContentIds.add(item.content_id);

      if (itemsByGenre[gid].length >= GENRE_ITEMS_LIMIT) break;
    }
  }

  return genres.map((genre) => ({
    genre: {
      genre_id: genre.genre_id,
      genres_name: genre.genres_name,
      sort: genre.sort as number,
      genre_ruby: genre.genre_ruby,
    },
    items: (itemsByGenre[genre.genre_id] ?? []).map((item) => ({
      content_id: item.content_id,
      title: item.title,
      image_small_url: item.image_small_url ?? "",
      image_large_url: item.image_large_url ?? "",
      release_date: item.release_date ?? "",
      genre_ids: item.genre_ids ?? [],
    })),
  }));
}

/** 週次があればそれ、なければ手動 TOP */
export async function resolveGenreTop(
  supabase: SupabaseClient,
  service: string,
  floor: string,
): Promise<GenreTopResponse> {
  const weekly = await resolveWeeklyGenreTop(supabase, service, floor);
  if (weekly) return weekly;

  const genres = await resolveManualGenreTop(supabase, service, floor);
  return {
    week: null,
    source: "manual",
    genres,
  };
}

export async function resolveWeeklyGenreTop(
  supabase: SupabaseClient,
  service: string,
  floor: string,
  year?: number,
  week?: number
): Promise<GenreTopResponse | null> {
  const stored = await loadStoredGenreTop(supabase, service, floor, year, week);
  if (stored) return stored;

  let targetYear: number;
  let targetWeek: number;

  if (year != null && week != null) {
    targetYear = year;
    targetWeek = week;
  } else {
    const { data: page } = await supabase
      .from("dmm_weekly_ranking_pages")
      .select("year, week")
      .eq("service", service)
      .eq("floor", floor)
      .order("year", { ascending: false })
      .order("week", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!page) return null;
    targetYear = page.year;
    targetWeek = page.week;
  }

  const genres = await computeWeeklyGenreTop(
    supabase,
    service,
    floor,
    targetYear,
    targetWeek
  );

  if (!genres.length) return null;

  const navigation = await fetchWeekNavigation(
    supabase,
    service,
    floor,
    targetYear,
    targetWeek
  );

  return {
    week: { year: targetYear, week: targetWeek },
    source: "weekly_ranking",
    genres,
    trending: buildTrendingGenres(genres),
    ...navigation,
  };
}

export type PersistedGenreRankingRow = {
  service: string;
  floor: string;
  year: number;
  week: number;
  genre_id: number;
  sort: number;
  score: number;
  prev_sort: number | null;
  rank_diff: number | null;
  is_new: boolean;
  genres_name: string;
  genre_ruby: string | null;
  items_json: GenreItem[];
};

export async function buildPersistedGenreRankings(
  supabase: SupabaseClient,
  service: string,
  floor: string,
  year: number,
  week: number
): Promise<PersistedGenreRankingRow[]> {
  const genres = await computeWeeklyGenreTop(supabase, service, floor, year, week);
  if (!genres.length) return [];

  const rankings = await fetchWeeklyRankings(supabase, service, floor, year, week);
  const sortRows = await fetchGenreSortRows(supabase, service, floor);
  const excludedIds = new Set(
    sortRows
      .filter((g) => g.sort == null || g.sort >= EXCLUDED_SORT_THRESHOLD)
      .map((g) => g.genre_id)
  );
  const scores = scoreGenreFromRankings(
    toRankingItemRows(rankings),
    (genreId) => !excludedIds.has(genreId)
  );

  return genres.map((block) => ({
    service,
    floor,
    year,
    week,
    genre_id: block.genre.genre_id,
    sort: block.genre.sort,
    score: scores.get(block.genre.genre_id) ?? 0,
    prev_sort: block.genre.prev_sort ?? null,
    rank_diff: block.genre.rank_diff ?? null,
    is_new: block.genre.is_new ?? false,
    genres_name: block.genre.genres_name,
    genre_ruby: block.genre.genre_ruby,
    items_json: block.items,
  }));
}
