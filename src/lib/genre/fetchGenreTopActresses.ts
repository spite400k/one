import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { parseActressIds } from "@/lib/actress/parseActressIds";
import { filterLinkableActressIds } from "@/lib/actress/filterLinkableActressIds";
import { createCachedServerFn } from "@/lib/serverCache";

export type GenreActressLink = {
  actress_id: number;
  name: string;
  work_count: number;
};

/** ジャンル内の出演頻度が高い女優を返す（インデックス可能な女優のみ内部リンク） */
async function fetchGenreTopActressesUncached(
  genreId: string,
  service: string,
  floor: string,
  limit: number,
): Promise<GenreActressLink[]> {
  const { data, error } = await supabase
    .from("vw_posted_dmm_items")
    .select("actress_ids")
    .overlaps("genre_ids", [Number(genreId)])
    .eq("service", service)
    .eq("floor", floor)
    .not("actress_ids", "is", null)
    .limit(120);

  if (error) {
    console.error("[fetchGenreTopActresses] items error:", error);
    return [];
  }

  const counts = new Map<number, number>();
  for (const row of data ?? []) {
    for (const actressId of parseActressIds(row.actress_ids as string)) {
      counts.set(actressId, (counts.get(actressId) ?? 0) + 1);
    }
  }

  // 多めに取り、薄い女優を除いたうえで limit 件にする
  const candidateIds = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, Math.max(limit * 4, 24))
    .map(([actressId]) => actressId);

  if (candidateIds.length === 0) return [];

  const linkableIds = await filterLinkableActressIds(candidateIds);
  const linkableSet = new Set(linkableIds);
  const topIds = candidateIds
    .filter((id) => linkableSet.has(id))
    .slice(0, limit);

  if (topIds.length === 0) return [];

  const { data: actressRows, error: actressError } = await supabase
    .from("mst_actress")
    .select("actress_id, name")
    .in("actress_id", topIds);

  if (actressError) {
    console.error("[fetchGenreTopActresses] mst_actress error:", actressError);
    return [];
  }

  const nameById = new Map(
    (actressRows ?? []).map((row) => [row.actress_id as number, row.name as string]),
  );

  return topIds
    .map((actressId) => ({
      actress_id: actressId,
      name: nameById.get(actressId) ?? `女優ID ${actressId}`,
      work_count: counts.get(actressId) ?? 0,
    }))
    .filter((row) => row.name);
}

const fetchGenreTopActressesCached = createCachedServerFn(
  fetchGenreTopActressesUncached,
  "fetchGenreTopActresses",
  { revalidate: 3600, tags: ["genre-top-actresses"] },
);

export async function fetchGenreTopActresses(
  genreId: string,
  service: string,
  floor: string,
  limit = 8,
): Promise<GenreActressLink[]> {
  return fetchGenreTopActressesCached(genreId, service, floor, limit);
}
