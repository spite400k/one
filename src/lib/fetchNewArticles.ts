import { withAffiliateUrlsList } from "@/lib/dmmAffiliate";
import {
  getNewListFloors,
  getNewListGenreNames,
} from "@/lib/newListScope";
import { getSiteConfig } from "@/lib/siteConfig";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import type { SiteConfig } from "@/types/siteConfig";
import { DMMItem } from "@/types/dmm";

export type NewDailyCount = {
  date: string;
  period: string;
  count: number;
};

type FetchNewArticlesOptions = {
  page?: number;
  limit?: number;
  period?: string;
  category?: string;
};

export { getNewListFloors, getNewListGenreNames } from "@/lib/newListScope";

/** 新着一覧のサーバー取得（/api/new と同等）。サイト固定ジャンル・有効フロアで絞り込む。 */
export async function fetchNewArticles(
  options: FetchNewArticlesOptions = {},
): Promise<DMMItem[]> {
  const { page = 1, limit = 5, period, category } = options;
  const offset = (page - 1) * limit;
  const site = getSiteConfig();
  const genres = getNewListGenreNames(site);
  const floors = getNewListFloors(site);

  if (category && floors.length > 0 && !floors.includes(category)) {
    return [];
  }

  let query = supabase
    .from("vw_posted_dmm_items")
    .select(
      `
      content_id,
      floor,
      title,
      auto_comment,
      created_at,
      sample_images,
      sample_movie_url,
      item_url,
      affiliate_url
      `,
    )
    .order("created_at", { ascending: false });

  if (genres.length > 0) {
    query = query.overlaps("genres", genres);
  }

  if (category) {
    query = query.eq("floor", category);
  } else if (floors.length > 0) {
    query = query.in("floor", floors);
  }

  if (period) {
    if (period.length === 10) {
      query = query
        .gte("created_at", `${period}T00:00:00+09:00`)
        .lt("created_at", `${period}T23:59:59+09:00`);
    } else if (period.length === 7) {
      const [year, month] = period.split("-");
      const nextMonth =
        Number(month) === 12 ? "01" : String(Number(month) + 1).padStart(2, "0");
      const nextYear = Number(month) === 12 ? Number(year) + 1 : Number(year);

      query = query
        .gte("created_at", `${year}-${month}-01T00:00:00+09:00`)
        .lt("created_at", `${nextYear}-${nextMonth}-01T00:00:00+09:00`);
    }
  }

  query = query.range(offset, offset + limit - 1);

  const { data, error } = await query;
  if (error) {
    console.error("fetchNewArticles error:", error);
    throw new Error(error.message);
  }

  return withAffiliateUrlsList(data ?? []) as DMMItem[];
}

function toJstDateKey(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

/**
 * 日別投稿数（固定ジャンル・有効フロア適用）。
 * vw_new_item_counts はジャンル非対応のため、投稿から集計する。
 */
export async function fetchNewDailyCounts(
  config: SiteConfig = getSiteConfig(),
): Promise<NewDailyCount[]> {
  const genres = getNewListGenreNames(config);
  const floors = getNewListFloors(config);

  let query = supabase
    .from("vw_posted_dmm_items")
    .select("created_at")
    .order("created_at", { ascending: false })
    .limit(5000);

  if (genres.length > 0) {
    query = query.overlaps("genres", genres);
  }
  if (floors.length > 0) {
    query = query.in("floor", floors);
  }

  const { data, error } = await query;
  if (error) {
    console.error("fetchNewDailyCounts error:", error);
    throw new Error(error.message);
  }

  const counts = new Map<string, number>();
  for (const row of data ?? []) {
    const createdAt = (row as { created_at?: string }).created_at;
    if (!createdAt) continue;
    const date = toJstDateKey(createdAt);
    counts.set(date, (counts.get(date) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([date, count]) => ({
      date,
      period: date.slice(0, 7),
      count,
    }))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}
