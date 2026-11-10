export type AffiliateClickRankingItem = {
  content_id: string;
  title: string;
  price: number;
  list_price?: number;
  image_large_url?: string;
  image_small_url?: string;
  actress?: string;
  author?: string;
  review_average?: number;
  review_count?: number;
  release_date?: string;
  count: number;
  prev_count: number | null;
  rank: number;
  prev_rank: number | null;
  rank_diff: number | null;
  change_rate: number | null;
  service: string;
  floor: string;
};

export type AffiliateClickDailyRow = {
  day: string;
  content_id: string;
  title: string;
  click_count: number;
};

export const AFFILIATE_CLICK_DEFAULT_DAYS = 7;
export const AFFILIATE_CLICK_DEFAULT_LIMIT = 30;
export const AFFILIATE_CLICK_TREND_DEFAULT_DAYS = 14;
/** 0 = 期間内にクリックがあった全作品（制限なし） */
export const AFFILIATE_CLICK_TREND_DEFAULT_TOP_N = 0;

export function toNumberOrNull(value: unknown): number | null {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function normalizeAffiliateClickItem(
  raw: Record<string, unknown>,
): AffiliateClickRankingItem {
  return {
    content_id: String(raw.content_id ?? ""),
    title: String(raw.title ?? raw.content_id ?? ""),
    price: Number(raw.price) || 0,
    list_price: raw.list_price != null ? Number(raw.list_price) : undefined,
    image_large_url: raw.image_large_url ? String(raw.image_large_url) : undefined,
    image_small_url: raw.image_small_url ? String(raw.image_small_url) : undefined,
    actress: raw.actress ? String(raw.actress) : undefined,
    author: raw.author ? String(raw.author) : undefined,
    review_average:
      raw.review_average != null ? Number(raw.review_average) : undefined,
    review_count:
      raw.review_count != null ? Number(raw.review_count) : undefined,
    release_date: raw.release_date ? String(raw.release_date) : undefined,
    count: Number(raw.count) || 0,
    prev_count: toNumberOrNull(raw.prev_count),
    rank: Number(raw.rank) || 0,
    prev_rank: toNumberOrNull(raw.prev_rank),
    rank_diff: toNumberOrNull(raw.rank_diff),
    change_rate: toNumberOrNull(raw.change_rate),
    service: String(raw.service ?? ""),
    floor: String(raw.floor ?? ""),
  };
}

export function filterValidAffiliateClickItems(
  items: AffiliateClickRankingItem[],
): AffiliateClickRankingItem[] {
  return items.filter((it) => it.content_id && it.content_id !== "none");
}

export function normalizeDailyTrendRow(
  raw: Record<string, unknown>,
): AffiliateClickDailyRow {
  const dayRaw = raw.day;
  const day =
    typeof dayRaw === "string"
      ? dayRaw.slice(0, 10)
      : dayRaw instanceof Date
        ? dayRaw.toISOString().slice(0, 10)
        : String(dayRaw ?? "").slice(0, 10);

  return {
    day,
    content_id: String(raw.content_id ?? ""),
    title: String(raw.title ?? raw.content_id ?? ""),
    click_count: Number(raw.click_count) || 0,
  };
}

/**
 * recharts LineChart 用: 日付キー + 作品ごとのクリック数列へ整形。
 * 欠けた日付は 0 埋め（RPC 側でも 0 埋めするが、クライアントでも保証）。
 */
export function buildAffiliateClickDailyChartData(
  rows: AffiliateClickDailyRow[],
): {
  series: { content_id: string; title: string }[];
  points: Record<string, string | number>[];
} {
  if (rows.length === 0) {
    return { series: [], points: [] };
  }

  const seriesMap = new Map<string, string>();
  const days = new Set<string>();

  for (const row of rows) {
    days.add(row.day);
    if (!seriesMap.has(row.content_id)) {
      seriesMap.set(row.content_id, row.title);
    }
  }

  const series = [...seriesMap.entries()].map(([content_id, title]) => ({
    content_id,
    title,
  }));

  const countByDayItem = new Map<string, number>();
  for (const row of rows) {
    countByDayItem.set(`${row.day}::${row.content_id}`, row.click_count);
  }

  const sortedDays = [...days].sort();
  const points = sortedDays.map((day) => {
    const point: Record<string, string | number> = { day };
    for (const s of series) {
      point[s.content_id] =
        countByDayItem.get(`${day}::${s.content_id}`) ?? 0;
    }
    return point;
  });

  return { series, points };
}
