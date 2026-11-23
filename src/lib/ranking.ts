// src/lib/ranking.ts
import { getSiteUrl } from "@/lib/siteUrl";
import { createCachedServerFn } from "@/lib/serverCache";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import {
  resolveLatestWeeklyRanking,
  resolveWeeklyRankingByYearWeek,
  resolveWeeklyRankingWeekList,
  WeeklyRankingNotFoundError,
} from "@/lib/ranking/weeklyRankingService";
import { getRankingAxis } from "@/lib/ranking/siteRankingScope";
import { rankingWeeklyDatedHref } from "@/lib/ranking/rankingHubLinks";

/* =========================
   Types
========================= */

export type WeeklyRankingItem = {
  content_id: string;
  rank: number;
  title: string;
  is_new: boolean;
  rank_diff: number | null;
  final_score: number;
  avg_rating: number;
  maker?: string;
  price?: number;
  campaign?: { title: string }[];
  review_count: number;
  review_average?: number;
  release_date?: string;
  affiliate_url?: string;
  image_small_url?: string | null;
  image_large_url?: string | null;
  /** サムネ複数（ビューにより JSON 文字列の場合あり） */
  sample_images?: string[] | string | null;
  /** ジャンル名（サイト固定ジャンルのサブチャート用） */
  genres?: string[] | null;
  /** FANZA genre_ids（ジャンル軸フィルタの正） */
  genre_ids?: number[] | null;
};

export type WeeklyRankingResponse = {
  page: {
    year: string;
    week: string;
    prevDate: string | null;
    nextDate: string | null;
    summary: string | null;
    created_at: string;
  };
  items: WeeklyRankingItem[];
};

/* =========================
   Date Parser
========================= */

export function parseDate(date: string) {
  const match = date.match(/^(\d{4})-w?(\d{1,2})$/);
  if (!match) return null;

  return {
    year: match[1],
    week: match[2].padStart(2, "0"),
  };
}

/* =========================
   最新週取得
========================= */

async function getLatestWeekRankingUncached(
  service: string,
  floor: string,
): Promise<WeeklyRankingResponse | null> {
  try {
    return (await resolveLatestWeeklyRanking(
      supabase,
      service,
      floor,
    )) as WeeklyRankingResponse;
  } catch (e) {
    if (!(e instanceof WeeklyRankingNotFoundError)) {
      console.error("[getLatestWeekRanking]", e);
    }
    return null;
  }
}

/**
 * 旧実装は fetch no-store。トップ ISR(3600s) に合わせた Data Cache。
 */
export const getLatestWeekRanking = createCachedServerFn(
  getLatestWeekRankingUncached,
  "getLatestWeekRanking",
  { revalidate: 3600, tags: ["weekly-ranking-latest"] },
);

/* =========================
   指定週取得
========================= */

async function getWeeklyRankingByDateUncached(
  service: string,
  floor: string,
  date: string,
): Promise<WeeklyRankingResponse | null> {
  const parsed = parseDate(date);
  if (!parsed) return null;

  try {
    return (await resolveWeeklyRankingByYearWeek(
      supabase,
      service,
      floor,
      Number(parsed.year),
      Number(parsed.week),
    )) as WeeklyRankingResponse;
  } catch (e) {
    console.error("[getWeeklyRankingByDate]", e);
    return null;
  }
}

/** 旧 fetch revalidate: 86400 */
export const getWeeklyRankingByDate = createCachedServerFn(
  getWeeklyRankingByDateUncached,
  "getWeeklyRankingByDate",
  { revalidate: 86400, tags: ["weekly-ranking-by-date"] },
);

/* =========================
   週一覧取得
========================= */

async function getWeekListUncached(
  service: string,
  floor: string,
  limit: number,
): Promise<string[]> {
  try {
    return await resolveWeeklyRankingWeekList(supabase, service, floor, limit);
  } catch (e) {
    console.error("[getWeekList]", e);
    return [];
  }
}

const getWeekListCached = createCachedServerFn(
  getWeekListUncached,
  "getWeekList",
  { revalidate: 86400, tags: ["weekly-ranking-weeks"] },
);

/** 旧 fetch revalidate: 86400 */
export async function getWeekList(
  service: string,
  floor: string,
  limit: number = 10,
): Promise<string[]> {
  return getWeekListCached(service, floor, limit);
}

/* =========================
   JSON-LD Builder
========================= */

export function buildItemListJsonLd(
  ranking: WeeklyRankingItem[],
  title: string,
  service: string,
  floor: string,
  year: string,
  week: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: title,
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    numberOfItems: ranking.length,
    itemListElement: ranking.map((item) => ({
      "@type": "ListItem",
      position: item.rank,
      name: item.title,
      url: `${getSiteUrl()}${rankingWeeklyDatedHref(
        floor,
        `${year}-w${week}`,
        getRankingAxis(),
      )}#rank-${item.rank}`,
    })),
  };
}
