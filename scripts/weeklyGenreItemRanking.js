/**
 * フロア週間ランキングからジャンル内作品順位をマテリアライズするバッチ。
 * 出力: dmm_weekly_genre_item_rankings
 *
 * 使い方:
 *   node scripts/weeklyGenreItemRanking.js          # 最新週のみ
 *   node scripts/weeklyGenreItemRanking.js --all    # 全週
 *   node scripts/weeklyGenreItemRanking.js --force  # 既存週も再投入
 */
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { withSupabaseRetry } from "./lib/retrySupabase.mjs";

dotenv.config();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY",
  );
  process.exit(1);
}

const supabase = createClient(url, key);

const EXCLUDED_SORT_THRESHOLD = 999;
const RETRY = { retries: 5, baseDelayMs: 2000, maxDelayMs: 30000 };

const typeMapping = {
  digital_videoa: { service: "digital", floor: "videoa" },
  digital_videoc: { service: "digital", floor: "videoc" },
  ebook_comic: { service: "ebook", floor: "comic" },
  doujin_digital_doujin: { service: "doujin", floor: "digital_doujin" },
};

async function fetchWeeklyRankings(service, floor, year, week) {
  const { data } = await withSupabaseRetry(
    `fetchWeeklyRankings ${service}/${floor} ${year}-w${week}`,
    () =>
      supabase
        .from("dmm_weekly_rankings")
        .select(
          `
      rank,
      content_id,
      is_new,
      rank_diff,
      item:vw_posted_dmm_items (
        genre_ids
      )
    `,
        )
        .eq("service", service)
        .eq("floor", floor)
        .eq("year", year)
        .eq("week", week)
        .order("rank", { ascending: true }),
    RETRY,
  );
  return data ?? [];
}

async function fetchEligibleGenreIds(service, floor) {
  const { data } = await withSupabaseRetry(
    `fetchEligibleGenreIds ${service}/${floor}`,
    () =>
      supabase
        .from("mst_genre_sort")
        .select("genre_id, sort")
        .eq("service_code", service)
        .eq("floor_code", floor),
    RETRY,
  );
  return new Set(
    (data ?? [])
      .filter((g) => g.sort != null && g.sort < EXCLUDED_SORT_THRESHOLD)
      .map((g) => Number(g.genre_id))
      .filter(Number.isFinite),
  );
}

function buildGenreItemRows(service, floor, year, week, rankings, eligibleIds) {
  /** @type {Map<number, Array<{ content_id: string, floor_rank: number, is_new: boolean, rank_diff: number|null }>>} */
  const byGenre = new Map();

  for (const row of rankings) {
    const floorRank = Number(row.rank);
    const contentId = String(row.content_id ?? "");
    if (!contentId || !Number.isFinite(floorRank)) continue;
    const genreIds = Array.isArray(row.item?.genre_ids)
      ? row.item.genre_ids.map(Number).filter(Number.isFinite)
      : [];

    for (const genreId of genreIds) {
      if (!eligibleIds.has(genreId)) continue;
      if (!byGenre.has(genreId)) byGenre.set(genreId, []);
      byGenre.get(genreId).push({
        content_id: contentId,
        floor_rank: floorRank,
        is_new: Boolean(row.is_new),
        rank_diff: row.rank_diff == null ? null : Number(row.rank_diff),
      });
    }
  }

  const out = [];
  for (const [genreId, items] of byGenre.entries()) {
    items.sort((a, b) => a.floor_rank - b.floor_rank);
    items.forEach((item, index) => {
      out.push({
        service,
        floor,
        year,
        week,
        genre_id: genreId,
        rank: index + 1,
        content_id: item.content_id,
        floor_rank: item.floor_rank,
        is_new: item.is_new,
        rank_diff: item.rank_diff,
      });
    });
  }
  return out;
}

async function listWeeksToSync(service, floor) {
  const { data } = await withSupabaseRetry(
    `listWeeksToSync ${service}/${floor}`,
    () =>
      supabase
        .from("dmm_weekly_ranking_pages")
        .select("year, week")
        .eq("service", service)
        .eq("floor", floor)
        .order("year", { ascending: true })
        .order("week", { ascending: true }),
    RETRY,
  );
  return data ?? [];
}

async function hasStoredWeek(service, floor, year, week) {
  const { count } = await withSupabaseRetry(
    `hasStoredWeek ${service}/${floor} ${year}-w${week}`,
    () =>
      supabase
        .from("dmm_weekly_genre_item_rankings")
        .select("content_id", { count: "exact", head: true })
        .eq("service", service)
        .eq("floor", floor)
        .eq("year", year)
        .eq("week", week),
    RETRY,
  );
  return (count ?? 0) > 0;
}

async function upsertWeek(service, floor, year, week, rows) {
  await withSupabaseRetry(
    `deleteWeek ${service}/${floor} ${year}-w${week}`,
    () =>
      supabase
        .from("dmm_weekly_genre_item_rankings")
        .delete()
        .eq("service", service)
        .eq("floor", floor)
        .eq("year", year)
        .eq("week", week),
    RETRY,
  );
  if (!rows.length) return;

  const chunkSize = 500;
  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize);
    await withSupabaseRetry(
      `insertWeek ${service}/${floor} ${year}-w${week} chunk=${i / chunkSize}`,
      () => supabase.from("dmm_weekly_genre_item_rankings").insert(chunk),
      RETRY,
    );
  }
}

async function syncCategory(categoryKey, { force = false, latestOnly = false } = {}) {
  const { service, floor } = typeMapping[categoryKey];
  const weeks = await listWeeksToSync(service, floor);
  const targetWeeks = latestOnly ? weeks.slice(-1) : weeks;
  const eligibleIds = await fetchEligibleGenreIds(service, floor);

  let synced = 0;
  for (const { year, week } of targetWeeks) {
    if (!force && (await hasStoredWeek(service, floor, year, week))) {
      continue;
    }

    const rankings = await fetchWeeklyRankings(service, floor, year, week);
    if (!rankings.length) {
      console.warn(`Skip empty week: ${categoryKey} ${year}-w${week}`);
      continue;
    }

    const rows = buildGenreItemRows(
      service,
      floor,
      year,
      week,
      rankings,
      eligibleIds,
    );
    await upsertWeek(service, floor, year, week, rows);
    synced += 1;
    console.log(
      `Synced genre-item ${categoryKey} ${year}-w${String(week).padStart(2, "0")} (${rows.length} rows)`,
    );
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
