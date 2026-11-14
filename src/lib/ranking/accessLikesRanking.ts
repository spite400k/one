import { getSiteConfig } from "@/lib/siteConfig";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { getServiceFloorFromSegment } from "@/lib/typeMapping";
import {
  filterItemsByGenreNames,
  getRankingGenreNames,
  getSitePrimaryRankingFloor,
  isSingleFloorRankingSite,
  shouldFilterRankingByGenre,
} from "@/lib/ranking/siteRankingScope";
import type { SiteConfig } from "@/types/siteConfig";

export type AccessLikesKind = "access" | "likes";

export type AccessLikesRankingItem = {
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
  service: string;
  floor: string;
  affiliate_url?: string;
  /** ジャンル名（enrich 後に付与。サイト固定ジャンル絞り込み用） */
  genres?: string[] | null;
};

export const ACCESS_LIKES_DEFAULT_DAYS = 7;
export const ACCESS_LIKES_DEFAULT_LIMIT = 30;
/** Over-fetch before genre filter so niche genres still fill the chart. */
export const ACCESS_LIKES_GENRE_FETCH_LIMIT = 200;

function normalizeCount(raw: Record<string, unknown>): number {
  const n = raw.count ?? raw.access_count ?? raw.like_count;
  return typeof n === "number" ? n : Number(n) || 0;
}

function normalizeItem(raw: Record<string, unknown>): AccessLikesRankingItem {
  const genresRaw = raw.genres;
  const genres = Array.isArray(genresRaw)
    ? genresRaw.map(String).filter(Boolean)
    : undefined;
  return {
    content_id: String(raw.content_id ?? ""),
    title: String(raw.title ?? ""),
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
    count: normalizeCount(raw),
    service: String(raw.service ?? ""),
    floor: String(raw.floor ?? ""),
    affiliate_url: raw.affiliate_url ? String(raw.affiliate_url) : undefined,
    genres,
  };
}

export function filterValidAccessLikesItems(
  items: AccessLikesRankingItem[],
): AccessLikesRankingItem[] {
  return items.filter((it) => it.content_id && it.content_id !== "none");
}

/** Attach genres from vw_posted_dmm_items for post-RPC genre filtering. */
export async function enrichAccessLikesWithGenres(
  items: AccessLikesRankingItem[],
): Promise<AccessLikesRankingItem[]> {
  if (!items.length) return items;
  const ids = [...new Set(items.map((i) => i.content_id).filter(Boolean))];
  if (!ids.length) return items;

  try {
    const { data, error } = await supabase
      .from("vw_posted_dmm_items")
      .select("content_id, genres")
      .in("content_id", ids);
    if (error) {
      console.error("[enrichAccessLikesWithGenres]", error.message);
      return items.map((item) => ({ ...item, genres: item.genres ?? null }));
    }
    const byId = new Map<string, string[] | null>();
    for (const row of data ?? []) {
      const id = String(row.content_id ?? "");
      if (!id) continue;
      byId.set(
        id,
        Array.isArray(row.genres) ? row.genres.map(String) : null,
      );
    }
    return items.map((item) => ({
      ...item,
      genres: byId.get(item.content_id) ?? item.genres ?? null,
    }));
  } catch (e) {
    console.error("[enrichAccessLikesWithGenres]", e);
    return items;
  }
}

export function filterAccessLikesByGenreNames(
  items: AccessLikesRankingItem[],
  genreNames: string[],
  limit = ACCESS_LIKES_DEFAULT_LIMIT,
): AccessLikesRankingItem[] {
  if (!genreNames.length) return items.slice(0, limit);
  return filterItemsByGenreNames(items, genreNames).slice(0, limit);
}

export async function fetchGlobalAccessLikesRanking(
  kind: AccessLikesKind,
  days = ACCESS_LIKES_DEFAULT_DAYS,
  limit = ACCESS_LIKES_DEFAULT_LIMIT,
): Promise<AccessLikesRankingItem[]> {
  const rpc = kind === "access" ? "get_access_ranking" : "get_like_ranking";
  const args =
    kind === "access"
      ? { days, limit_count: limit }
      : { days, limit_count: limit };

  try {
    const { data, error } = await supabase.rpc(rpc, args);
    if (error) {
      console.error(`[fetchGlobalAccessLikesRanking] ${rpc}:`, error.message);
      return [];
    }
    return filterValidAccessLikesItems(
      ((data ?? []) as Record<string, unknown>[]).map(normalizeItem),
    );
  } catch (e) {
    // SSG/ビルド中のネットワーク障害で next build を落とさない
    console.error(`[fetchGlobalAccessLikesRanking] ${rpc}:`, e);
    return [];
  }
}

export async function fetchFloorAccessLikesRanking(
  kind: AccessLikesKind,
  service: string,
  floor: string,
  days = ACCESS_LIKES_DEFAULT_DAYS,
  limit = ACCESS_LIKES_DEFAULT_LIMIT,
): Promise<AccessLikesRankingItem[]> {
  const rpc =
    kind === "access"
      ? "get_access_ranking_service_floor"
      : "get_like_ranking_service_floor";
  try {
    const { data, error } = await supabase.rpc(rpc, {
      p_service: service,
      p_floor: floor,
      p_days: days,
      p_limit: limit,
    });
    if (error) {
      console.error(`[fetchFloorAccessLikesRanking] ${rpc}:`, error.message);
      return [];
    }
    return filterValidAccessLikesItems(
      ((data ?? []) as Record<string, unknown>[]).map(normalizeItem),
    );
  } catch (e) {
    console.error(`[fetchFloorAccessLikesRanking] ${rpc}:`, e);
    return [];
  }
}

/**
 * Site-aware access/likes ranking:
 * - single-floor sites use primary floor RPC
 * - when defaultGenreNames are set (genre axis), over-fetch → enrich genres → filter → slice
 * - if fewer than `limit` match after filter, returns the thinner list as-is
 *   (RPC genre predicate is a follow-up; v1 uses ACCESS_LIKES_GENRE_FETCH_LIMIT)
 */
export async function fetchSiteAccessLikesRanking(
  kind: AccessLikesKind,
  options: {
    days?: number;
    limit?: number;
    floorSegment?: string;
    config?: SiteConfig;
  } = {},
): Promise<AccessLikesRankingItem[]> {
  const config = options.config ?? getSiteConfig();
  const days = options.days ?? ACCESS_LIKES_DEFAULT_DAYS;
  const limit = options.limit ?? ACCESS_LIKES_DEFAULT_LIMIT;
  const genreFilter = shouldFilterRankingByGenre(config);
  const fetchLimit = genreFilter
    ? Math.max(limit, ACCESS_LIKES_GENRE_FETCH_LIMIT)
    : limit;

  const floorSegment =
    options.floorSegment ??
    (isSingleFloorRankingSite(config)
      ? getSitePrimaryRankingFloor(config)
      : undefined);

  let items: AccessLikesRankingItem[];
  if (floorSegment) {
    const resolved = getServiceFloorFromSegment(floorSegment);
    items = resolved
      ? await fetchFloorAccessLikesRanking(
          kind,
          resolved.service,
          resolved.floor,
          days,
          fetchLimit,
        )
      : await fetchGlobalAccessLikesRanking(kind, days, fetchLimit);
  } else {
    items = await fetchGlobalAccessLikesRanking(kind, days, fetchLimit);
  }

  if (!genreFilter) return items.slice(0, limit);

  const enriched = await enrichAccessLikesWithGenres(items);
  return filterAccessLikesByGenreNames(
    enriched,
    getRankingGenreNames(config),
    limit,
  );
}

export function accessLikesCountLabel(kind: AccessLikesKind): string {
  return kind === "access" ? "アクセス数" : "いいね数";
}
