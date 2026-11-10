/**
 * 週次ジャンルランキングを dmm_weekly_genre_rankings に投入するバッチ。
 * ロジックは src/lib/genre/weeklyGenreRanking.ts と同期すること。
 */
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const GENRE_RANKING_LIMIT = 10;
const GENRE_ITEMS_LIMIT = 6;
const EXCLUDED_SORT_THRESHOLD = 999;

const typeMapping = {
  digital_videoa: { service: "digital", floor: "videoa" },
  digital_videoc: { service: "digital", floor: "videoc" },
  ebook_comic: { service: "ebook", floor: "comic" },
  doujin_digital_doujin: { service: "doujin", floor: "digital_doujin" },
};

function scoreGenreFromRankings(rankings, isEligible = () => true) {
  const scores = new Map();
  for (const row of rankings) {
    for (const genreId of row.genre_ids ?? []) {
      if (!isEligible(genreId)) continue;
      scores.set(genreId, (scores.get(genreId) ?? 0) + (101 - row.rank));
    }
  }
  return scores;
}

function topGenresFromScores(scores, limit = GENRE_RANKING_LIMIT) {
  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([genre_id, score], index) => ({ genre_id, score, sort: index + 1 }));
}

function pickRankingItemsForGenre(genreId, rankings, limit = GENRE_ITEMS_LIMIT) {
  return rankings
    .filter((row) => row.genre_ids?.includes(genreId))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, limit)
    .map((row) => ({
      content_id: row.content_id,
      title: row.title,
      image_small_url: row.image_small_url ?? "",
      image_large_url: row.image_large_url ?? "",
      release_date: row.release_date ?? "",
      genre_ids: row.genre_ids ?? [],
    }));
}

function computeRankDiff(currentSort, prevSort) {
  if (prevSort == null) return null;
  return prevSort - currentSort;
}

function toRankingItemRows(rankings) {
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

async function fetchWeeklyRankings(service, floor, year, week) {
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
  return data ?? [];
}

async function fetchGenreSortRows(service, floor) {
  const { data, error } = await supabase
    .from("mst_genre_sort")
    .select("genre_id, genres_name, sort, genre_ruby")
    .eq("service_code", service)
    .eq("floor_code", floor);

  if (error) throw error;
  return data ?? [];
}

async function fetchPrevGenreSorts(service, floor, year, week) {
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

async function buildGenreRankingsForWeek(service, floor, year, week) {
  const rankings = await fetchWeeklyRankings(service, floor, year, week);
  if (!rankings.length) return [];

  const sortRows = await fetchGenreSortRows(service, floor);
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

  const prevSorts = await fetchPrevGenreSorts(service, floor, year, week);
  const missingIds = topGenres
    .map((g) => g.genre_id)
    .filter((id) => !sortMeta.has(id));

  const mstGenreNames = new Map();
  if (missingIds.length) {
    const { data: mstGenres } = await supabase
      .from("mst_genre")
      .select("genre_id, genres_name, genre_ruby")
      .in("genre_id", missingIds);

    for (const genre of mstGenres ?? []) {
      mstGenreNames.set(genre.genre_id, genre);
    }
  }

  const rows = [];
  for (const topGenre of topGenres) {
    const meta = sortMeta.get(topGenre.genre_id) ?? mstGenreNames.get(topGenre.genre_id);
    if (!meta) continue;

    const prevSort = prevSorts.get(topGenre.genre_id) ?? null;
    const rankDiff = computeRankDiff(topGenre.sort, prevSort);
    const items = pickRankingItemsForGenre(topGenre.genre_id, rankingRows, GENRE_ITEMS_LIMIT);

    rows.push({
      service,
      floor,
      year,
      week,
      genre_id: topGenre.genre_id,
      sort: topGenre.sort,
      score: topGenre.score,
      prev_sort: prevSort,
      rank_diff: rankDiff,
      is_new: prevSort == null,
      genres_name: meta.genres_name,
      genre_ruby: meta.genre_ruby ?? null,
      items_json: items,
    });
  }

  return rows;
}

async function listWeeksToSync(service, floor) {
  const { data: pages, error } = await supabase
    .from("dmm_weekly_ranking_pages")
    .select("year, week")
    .eq("service", service)
    .eq("floor", floor)
    .order("year", { ascending: true })
    .order("week", { ascending: true });

  if (error) throw error;
  return pages ?? [];
}

async function hasStoredWeek(service, floor, year, week) {
  const { count, error } = await supabase
    .from("dmm_weekly_genre_rankings")
    .select("genre_id", { count: "exact", head: true })
    .eq("service", service)
    .eq("floor", floor)
    .eq("year", year)
    .eq("week", week);

  if (error) throw error;
  return (count ?? 0) > 0;
}

async function upsertWeek(rows) {
  if (!rows.length) return;

  const { error: deleteError } = await supabase
    .from("dmm_weekly_genre_rankings")
    .delete()
    .eq("service", rows[0].service)
    .eq("floor", rows[0].floor)
    .eq("year", rows[0].year)
    .eq("week", rows[0].week);

  if (deleteError) throw deleteError;

  const { error } = await supabase.from("dmm_weekly_genre_rankings").insert(rows);
  if (error) throw error;
}

async function syncCategory(categoryKey, { force = false, latestOnly = false } = {}) {
  const { service, floor } = typeMapping[categoryKey];
  const weeks = await listWeeksToSync(service, floor);
  const targetWeeks = latestOnly ? weeks.slice(-1) : weeks;

  let synced = 0;
  for (const { year, week } of targetWeeks) {
    if (!force && (await hasStoredWeek(service, floor, year, week))) {
      continue;
    }

    const rows = await buildGenreRankingsForWeek(service, floor, year, week);
    if (!rows.length) {
      console.warn(`Skip empty week: ${categoryKey} ${year}-w${week}`);
      continue;
    }

    await upsertWeek(rows);
    synced += 1;
    console.log(`Synced ${categoryKey} ${year}-w${String(week).padStart(2, "0")} (${rows.length} genres)`);
  }

  return synced;
}

async function main() {
  const force = process.argv.includes("--force");
  const latestOnly = !process.argv.includes("--all");

  let total = 0;
  for (const categoryKey of Object.keys(typeMapping)) {
    total += await syncCategory(categoryKey, { force, latestOnly });
  }

  console.log(`Done. Synced ${total} week(s).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
