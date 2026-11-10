import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { parseDmmImageField } from "@/lib/dmm/resolveDmmImageUrl";

export type ActressWork = {
  id: string;
  content_id: string;
  floor: string;
  title: string;
  image_large_url: string | null;
  image_small_url?: string | null;
  release_date?: string | null;
  review_average?: number | null;
  review_count?: number | null;
};

export async function fetchActressWorks(
  actorId: string | number,
  limit = 50,
): Promise<ActressWork[]> {
  const actorIdStr = String(actorId);

  const { data, error } = await supabase
    .from("trn_dmm_items")
    .select(
      "id, content_id, floor, title, image_large_url, image_small_url, release_date, review_average, review_count",
    )
    .ilike("actress_ids", `%${actorIdStr}%`)
    .order("release_date", { ascending: false, nullsFirst: false })
    .limit(limit);

  if (error) {
    console.error("[fetchActressWorks] Supabase error:", error);
    return [];
  }

  return ((data ?? []) as ActressWork[]).map((work) => ({
    ...work,
    image_small_url: parseDmmImageField(work.image_small_url),
    image_large_url: parseDmmImageField(work.image_large_url),
  }));
}
