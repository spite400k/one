import { supabaseServer as supabase } from "@/lib/supabaseServer";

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
};

export const ACCESS_LIKES_DEFAULT_DAYS = 7;
export const ACCESS_LIKES_DEFAULT_LIMIT = 30;

function normalizeCount(raw: Record<string, unknown>): number {
  const n = raw.count ?? raw.access_count ?? raw.like_count;
  return typeof n === "number" ? n : Number(n) || 0;
}

function normalizeItem(raw: Record<string, unknown>): AccessLikesRankingItem {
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
  };
}

export function filterValidAccessLikesItems(
  items: AccessLikesRankingItem[],
): AccessLikesRankingItem[] {
  return items.filter((it) => it.content_id && it.content_id !== "none");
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

export function accessLikesCountLabel(kind: AccessLikesKind): string {
  return kind === "access" ? "アクセス数" : "いいね数";
}
