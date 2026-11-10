import { supabaseServer as supabase } from "@/lib/supabaseServer";
import type { MstActress } from "@/types/mstActress";
import { parseActressIds } from "./parseActressIds";
import { resolveActressImageUrl } from "./resolveActressImageUrl";

export type ActressRankingEntry = {
  actress_id: number;
  name: string;
  name_kana?: string | null;
  image_url?: string | null;
  access_score: number;
  top_work_title?: string;
  top_work_image?: string | null;
  top_work_content_id?: string;
  top_work_floor?: string;
};

type AccessRankingItem = {
  content_id: string;
  count?: number;
  access_count?: number;
};

type ItemRow = {
  content_id: string;
  actress_ids: string | null;
  title: string;
  image_large_url: string | null;
  image_small_url?: string | null;
  floor: string;
};

function getAccessCount(item: AccessRankingItem): number {
  return item.access_count ?? item.count ?? 0;
}

async function fetchActressMasterMap(
  ids: number[],
): Promise<Map<number, MstActress>> {
  if (ids.length === 0) return new Map();

  const { data, error } = await supabase
    .from("mst_actress")
    .select("*")
    .in("actress_id", ids);

  if (error) {
    console.error("[fetchActressRanking] mst_actress error:", error);
    return new Map();
  }

  return new Map(
    ((data ?? []) as MstActress[]).map((row) => [row.actress_id, row]),
  );
}

/** 人気作品のアクセス数を女優ごとに集計したランキング */
export async function fetchActressAccessRanking(
  days = 7,
  limit = 30,
): Promise<ActressRankingEntry[]> {
  const { data: accessData, error: accessError } = await supabase.rpc(
    "get_access_ranking",
    { days, limit_count: 150 },
  );

  if (accessError) {
    console.error("[fetchActressRanking] RPC error:", accessError);
    return fetchActressWorkCountRanking(limit);
  }

  const accessItems = (accessData ?? []) as AccessRankingItem[];
  const accessMap = new Map<string, number>();
  for (const item of accessItems) {
    if (!item.content_id || item.content_id === "none") continue;
    accessMap.set(item.content_id, getAccessCount(item));
  }

  const contentIds = [...accessMap.keys()];
  if (contentIds.length === 0) {
    return fetchActressWorkCountRanking(limit);
  }

  const { data: itemRows, error: itemsError } = await supabase
    .from("trn_dmm_items")
    .select("content_id, actress_ids, title, image_large_url, image_small_url, floor")
    .in("content_id", contentIds);

  if (itemsError) {
    console.error("[fetchActressRanking] items error:", itemsError);
    return fetchActressWorkCountRanking(limit);
  }

  const scoreMap = new Map<
    number,
    { score: number; topWork?: ItemRow; topAccess: number }
  >();

  for (const row of (itemRows ?? []) as ItemRow[]) {
    const access = accessMap.get(row.content_id) ?? 0;
    if (access <= 0) continue;

    for (const actressId of parseActressIds(row.actress_ids)) {
      const current = scoreMap.get(actressId) ?? {
        score: 0,
        topAccess: 0,
      };
      current.score += access;
      if (access > current.topAccess) {
        current.topAccess = access;
        current.topWork = row;
      }
      scoreMap.set(actressId, current);
    }
  }

  const ranked = [...scoreMap.entries()]
    .sort((a, b) => b[1].score - a[1].score)
    .slice(0, limit);

  const masterMap = await fetchActressMasterMap(ranked.map(([id]) => id));

  return ranked.map(([actressId, { score, topWork }]) => {
    const master = masterMap.get(actressId);
    return {
      actress_id: actressId,
      name: master?.name ?? `女優ID:${actressId}`,
      name_kana: master?.name_kana,
      image_url: resolveActressImageUrl(master?.image_url, actressId),
      access_score: score,
      top_work_title: topWork?.title,
      top_work_image: topWork?.image_large_url ?? topWork?.image_small_url,
      top_work_content_id: topWork?.content_id,
      top_work_floor: topWork?.floor,
    };
  });
}

/** RPC失敗時のフォールバック：出演作品数でランキング */
async function fetchActressWorkCountRanking(
  limit: number,
): Promise<ActressRankingEntry[]> {
  const { data, error } = await supabase
    .from("trn_dmm_items")
    .select("content_id, actress_ids, title, image_large_url, image_small_url, floor")
    .not("actress_ids", "is", null)
    .limit(500);

  if (error) {
    console.error("[fetchActressWorkCountRanking] error:", error);
    return [];
  }

  const scoreMap = new Map<
    number,
    { score: number; topWork?: ItemRow }
  >();

  for (const row of (data ?? []) as ItemRow[]) {
    for (const actressId of parseActressIds(row.actress_ids)) {
      const current = scoreMap.get(actressId) ?? { score: 0 };
      current.score += 1;
      if (!current.topWork) current.topWork = row;
      scoreMap.set(actressId, current);
    }
  }

  const ranked = [...scoreMap.entries()]
    .sort((a, b) => b[1].score - a[1].score)
    .slice(0, limit);

  const masterMap = await fetchActressMasterMap(ranked.map(([id]) => id));

  return ranked.map(([actressId, { score, topWork }]) => {
    const master = masterMap.get(actressId);
    return {
      actress_id: actressId,
      name: master?.name ?? `女優ID:${actressId}`,
      name_kana: master?.name_kana,
      image_url: resolveActressImageUrl(master?.image_url, actressId),
      access_score: score,
      top_work_title: topWork?.title,
      top_work_image: topWork?.image_large_url ?? topWork?.image_small_url,
      top_work_content_id: topWork?.content_id,
      top_work_floor: topWork?.floor,
    };
  });
}
