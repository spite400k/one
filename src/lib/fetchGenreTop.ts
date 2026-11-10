import type {
  GenreBlock,
  GenrePageData,
  GenreTopResponse,
  SiteAttentionResponse,
} from "@/types/mstGenreSort";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { typeMapping } from "@/lib/typeMapping";
import {
  resolveGenreTop,
  resolveWeeklyGenreTop,
} from "@/lib/genre/genreTopService";
import {
  resolveSiteAttentionGenres,
  SITE_ATTENTION_DAYS,
} from "@/lib/genre/siteAttentionService";
import { getWeekList } from "@/lib/ranking";
import { createCachedServerFn } from "@/lib/serverCache";

/** 旧API（配列）や欠損フィールドを吸収 */
export function normalizeGenreTopResponse(data: unknown): GenreTopResponse {
  if (Array.isArray(data)) {
    return {
      week: null,
      source: "manual",
      genres: data as GenreBlock[],
    };
  }

  const obj = (data ?? {}) as Partial<GenreTopResponse> & { days?: number };

  // site-attention API のレスポンスを genre top と誤認しない
  if (obj.days != null && obj.source == null) {
    return {
      week: null,
      source: "manual",
      genres: [],
    };
  }

  return {
    week: obj.week ?? null,
    source: obj.source ?? "manual",
    genres: Array.isArray(obj.genres) ? obj.genres : [],
    trending: obj.trending,
    prevDate: obj.prevDate,
    nextDate: obj.nextDate,
  };
}

async function fetchGenreTopUncached(category: string): Promise<GenreTopResponse> {
  if (!(category in typeMapping)) {
    throw new Error("Failed to fetch genre top");
  }
  const { service, floor } = typeMapping[category as keyof typeof typeMapping];
  return resolveGenreTop(supabase, service, floor);
}

/** 旧 fetch revalidate: 3600 */
export const fetchGenreTop = createCachedServerFn(
  fetchGenreTopUncached,
  "fetchGenreTop",
  { revalidate: 3600, tags: ["genre-top"] },
);

async function fetchSiteAttentionUncached(
  category: string,
): Promise<SiteAttentionResponse | null> {
  if (!(category in typeMapping)) return null;

  const { service, floor } = typeMapping[category as keyof typeof typeMapping];
  const result = await resolveSiteAttentionGenres(
    supabase,
    service,
    floor,
    SITE_ATTENTION_DAYS,
  );

  if (!result?.genres?.length) return null;
  return result;
}

/** 旧 fetch revalidate: 300 */
export const fetchSiteAttention = createCachedServerFn(
  fetchSiteAttentionUncached,
  "fetchSiteAttention",
  { revalidate: 300, tags: ["genre-site-attention"] },
);

export async function fetchGenrePageData(category: string): Promise<GenrePageData> {
  const [genreTop, siteAttention] = await Promise.all([
    fetchGenreTop(category),
    fetchSiteAttention(category).catch(() => null),
  ]);

  return {
    week: genreTop.week,
    source: genreTop.source,
    genres: genreTop.genres,
    trending: genreTop.trending,
    prevDate: genreTop.prevDate,
    nextDate: genreTop.nextDate,
    siteAttention,
  };
}

async function fetchGenreTopByDateUncached(
  category: string,
  year: string,
  week: string,
): Promise<GenreTopResponse | null> {
  if (!(category in typeMapping)) {
    throw new Error("Failed to fetch genre top by date");
  }

  const yearNum = Number(year);
  const weekNum = Number(week);
  if (!Number.isFinite(yearNum) || !Number.isFinite(weekNum)) {
    return null;
  }

  const { service, floor } = typeMapping[category as keyof typeof typeMapping];
  return resolveWeeklyGenreTop(supabase, service, floor, yearNum, weekNum);
}

/** 旧 fetch revalidate: 86400 */
export const fetchGenreTopByDate = createCachedServerFn(
  fetchGenreTopByDateUncached,
  "fetchGenreTopByDate",
  { revalidate: 86400, tags: ["genre-top-by-date"] },
);

export async function fetchGenreWeekList(
  service: string,
  floor: string,
  limit = 8,
): Promise<string[]> {
  return getWeekList(service, floor, limit);
}
