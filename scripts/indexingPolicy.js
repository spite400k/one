/**
 * サイトマップ生成用インデックス判定（src/lib/seo/indexingPolicy.ts / isoWeek.ts と同期）。
 * 作品・ジャンルは GSC インデックス済み URL を残し、未登録の新規掲載は MAX_DISCOVERY_URLS 件まで。
 * 女優は質ゲート必須（GSC 祖父化なし）。件数は MAX_ACTRESS_URLS で上限。
 */
export const INDEXING_POLICY = {
  MIN_REVIEW_COUNT: 10,
  MIN_REVIEW_AVERAGE: 3.5,
  NEW_ITEM_DAYS: 3,
  NEW_ITEM_MIN_REVIEW_COUNT: 8,
  /** 女優: 薄いページのクロール浪費を抑えるため作品数を引き上げ */
  MIN_ACTRESS_WORK_COUNT: 15,
  /** 女優 AI 本文（summary+career+appeal）の最低文字数 */
  MIN_ACTRESS_AI_CHARS: 200,
  GENRE_ACTIVE_DAYS: 0,
  WEEKLY_RANKING_LOOKBACK_WEEKS: 12,
  ARCHIVE_INDEX_WEEKS: 2,
  /** 条件を満たす作品・女優が 50 件で切れないようにする上限 */
  MAX_DISCOVERY_URLS: 4000,
  /** 女優詳細の sitemap / allowlist 上限（スコア上位） */
  MAX_ACTRESS_URLS: 80,
};

export const SUPABASE_PAGE_SIZE = 1000;
const SUPABASE_MAX_ROWS = 100000;

/** Supabase のデフォルト 1000 件上限を超えて全件取得する */
export async function fetchAllRows(
  buildQuery,
  { pageSize = SUPABASE_PAGE_SIZE, maxRows = SUPABASE_MAX_ROWS, label } = {},
) {
  const all = [];
  let offset = 0;

  while (offset < maxRows) {
    const { data, error } = await buildQuery().range(offset, offset + pageSize - 1);
    if (error) {
      throw error;
    }
    const rows = data || [];
    all.push(...rows);
    if (rows.length < pageSize) {
      break;
    }
    offset += pageSize;
  }

  if (label) {
    console.log(`${label}: fetched ${all.length} rows (pageSize ${pageSize})`);
  }

  return all;
}

export function mondayOfIsoWeek(year, week) {
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const day = jan4.getUTCDay() || 7;
  const monday = new Date(jan4);
  monday.setUTCDate(jan4.getUTCDate() - day + 1 + (week - 1) * 7);
  return monday;
}

export function isWithinLookbackWeeks(year, week, lookbackWeeks, now = new Date()) {
  const y = Number(year);
  const w = Number(week);
  if (!Number.isFinite(y) || !Number.isFinite(w) || w < 1 || w > 53) {
    return false;
  }
  const start = mondayOfIsoWeek(y, w);
  const ageDays = (now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
  return ageDays >= -7 && ageDays <= lookbackWeeks * 7 + 6;
}

export function isIndexableProductRecord(item, weeklyRankingIds) {
  if (weeklyRankingIds?.has(item.content_id)) {
    return true;
  }

  const reviewCount = item.review_count ?? 0;
  const reviewAverage = item.review_average ?? 0;

  if (
    reviewCount >= INDEXING_POLICY.MIN_REVIEW_COUNT &&
    reviewAverage >= INDEXING_POLICY.MIN_REVIEW_AVERAGE
  ) {
    return true;
  }

  if (
    item.created_at &&
    reviewCount >= INDEXING_POLICY.NEW_ITEM_MIN_REVIEW_COUNT
  ) {
    const ageDays =
      (Date.now() - new Date(item.created_at).getTime()) / (1000 * 60 * 60 * 24);
    if (ageDays <= INDEXING_POLICY.NEW_ITEM_DAYS) {
      return true;
    }
  }

  return false;
}

export function normalizePathname(pathname) {
  const trimmed = typeof pathname === "string" ? pathname.trim() : "";
  if (!trimmed || trimmed === "/") return "/";
  const withSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withSlash.replace(/\/+$/, "") || "/";
}

export function selectIndexableEntries(
  entries,
  keptPaths,
  limit = INDEXING_POLICY.MAX_DISCOVERY_URLS,
) {
  const kept = new Set([...keptPaths].map(normalizePathname));
  const selected = [];
  const selectedPaths = new Set();

  for (const entry of entries) {
    const entryPath = normalizePathname(entry.path);
    if (!kept.has(entryPath) && !entry.keep) continue;
    if (selectedPaths.has(entryPath)) continue;
    selectedPaths.add(entryPath);
    selected.push({ ...entry, path: entryPath, keep: true });
  }

  const discovery = [...entries]
    .filter((entry) => !selectedPaths.has(normalizePathname(entry.path)))
    .sort(
      (a, b) =>
        (b.score ?? 0) - (a.score ?? 0) ||
        normalizePathname(a.path).localeCompare(normalizePathname(b.path)),
    )
    .slice(0, Math.max(0, limit));

  for (const entry of discovery) {
    const entryPath = normalizePathname(entry.path);
    if (selectedPaths.has(entryPath)) continue;
    selectedPaths.add(entryPath);
    selected.push({ ...entry, path: entryPath, keep: false });
  }

  return selected;
}

export function actressAiCharCount(actress) {
  return [actress?.ai_summary, actress?.ai_career, actress?.ai_appeal]
    .map((v) => (typeof v === "string" ? v.trim() : ""))
    .join("").length;
}

export function hasActressAiContent(actress) {
  return actressAiCharCount(actress) >= INDEXING_POLICY.MIN_ACTRESS_AI_CHARS;
}

/**
 * 十分な AI 解説あり、かつ出演作品がしきい値以上 → sitemap / noindex 判定
 */
export function isIndexableActressRecord(actress, actressWorkCounts) {
  if (!hasActressAiContent(actress)) return false;
  const count = actressWorkCounts?.get(String(actress.actress_id)) ?? 0;
  return count >= INDEXING_POLICY.MIN_ACTRESS_WORK_COUNT;
}

/**
 * カテゴリ候補を sitemap / allowlist に残すか。
 * 女優は質ゲート必須（GSC keep でも薄ければ落とす）。
 * 作品等は従来どおり keep OR indexable。
 */
export function shouldRetainCategoryEntry({ filetype, keep, indexable }) {
  if (filetype === "actress") return Boolean(indexable);
  return Boolean(keep || indexable);
}

/**
 * ジャンル詳細: 紐づく作品があり、かつ週間ランキング掲載
 * （GENRE_ACTIVE_DAYS > 0 なら直近更新も可）。
 * ジャンル TOP / weekly 一覧は呼び出し側で常に含める。
 */
export function isIndexableGenreRecord(genre, weeklyGenreIds, now = Date.now()) {
  if (!genre?.last_updated) return false;

  const id = Number(genre.genre_id);
  if (Number.isFinite(id) && weeklyGenreIds?.has(id)) {
    return true;
  }

  if (INDEXING_POLICY.GENRE_ACTIVE_DAYS <= 0) {
    return false;
  }

  const updatedAt = new Date(genre.last_updated).getTime();
  if (Number.isNaN(updatedAt)) return false;

  const ageDays = (now - updatedAt) / (1000 * 60 * 60 * 24);
  return ageDays <= INDEXING_POLICY.GENRE_ACTIVE_DAYS;
}

/** trn / view の actress_ids から ID を抽出 */
export function parseActressIds(raw) {
  if (!raw || typeof raw !== "string" || !raw.trim()) return [];
  const matches = raw.match(/\d+/g);
  if (!matches) return [];
  return [
    ...new Set(
      matches.map(Number).filter((n) => Number.isFinite(n) && n > 0),
    ),
  ];
}

/** 直近 WEEKLY_RANKING_LOOKBACK_WEEKS 週に登場した content_id の Set */
export async function fetchWeeklyRankingContentIds(supabase) {
  try {
    const data = await fetchAllRows(
      () => supabase.from("dmm_weekly_rankings").select("content_id, year, week"),
      { label: "weekly ranking rows" },
    );

    const now = new Date();
    return new Set(
      data
        .filter((row) =>
          isWithinLookbackWeeks(
            row.year,
            row.week,
            INDEXING_POLICY.WEEKLY_RANKING_LOOKBACK_WEEKS,
            now,
          ),
        )
        .map((row) => row.content_id)
        .filter(Boolean),
    );
  } catch (error) {
    console.error("fetchWeeklyRankingContentIds error:", error);
    return new Set();
  }
}

/**
 * 掲載作品ごとの女優出演本数 Map（actress_id 文字列 → 件数）。
 * genreNames 指定時は固定ジャンル作品のみを数える（ジャンル特化サイト用）。
 * @param {import("@supabase/supabase-js").SupabaseClient} supabase
 * @param {{ genreNames?: string[] }} [options]
 */
export async function fetchActressWorkCounts(supabase, options = {}) {
  const genreNames = (options.genreNames ?? []).filter(Boolean);
  try {
    const data = await fetchAllRows(
      () => {
        let q = supabase
          .from("vw_posted_dmm_items")
          .select("actress_ids")
          .not("actress_ids", "is", null);
        if (genreNames.length > 0) {
          q = q.overlaps("genres", genreNames);
        }
        return q;
      },
      {
        label:
          genreNames.length > 0
            ? `posted items with actress_ids (genres: ${genreNames.join(",")})`
            : "posted items with actress_ids",
      },
    );

    const counts = new Map();
    for (const row of data) {
      for (const id of parseActressIds(row.actress_ids)) {
        const key = String(id);
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }
    return counts;
  } catch (error) {
    console.error("fetchActressWorkCounts error:", error);
    return new Map();
  }
}

/** 直近 WEEKLY_RANKING_LOOKBACK_WEEKS 週のジャンルランキングに登場した genre_id の Set */
export async function fetchWeeklyGenreIds(supabase) {
  try {
    const data = await fetchAllRows(
      () =>
        supabase
          .from("dmm_weekly_genre_rankings")
          .select("genre_id, year, week"),
      { label: "weekly genre ranking rows" },
    );

    const now = new Date();
    return new Set(
      data
        .filter((row) =>
          isWithinLookbackWeeks(
            row.year,
            row.week,
            INDEXING_POLICY.WEEKLY_RANKING_LOOKBACK_WEEKS,
            now,
          ),
        )
        .map((row) => Number(row.genre_id))
        .filter((id) => Number.isFinite(id)),
    );
  } catch (error) {
    console.error("fetchWeeklyGenreIds error:", error);
    return new Set();
  }
}
