import { supabaseServer as supabase } from "@/lib/supabaseServer";
import type { MstActress } from "@/types/mstActress";
import { filterActressesByKanaRow } from "./kana";
import { resolveActressImageUrl } from "./resolveActressImageUrl";

type PageOptions = {
  page?: number;
  hits?: number;
  kana?: string;
  q?: string;
};

export type ActressPageResult = {
  items: MstActress[];
  hasMore: boolean;
  total: number;
};

async function fetchAllActressesFromDb(): Promise<MstActress[]> {
  try {
    const { data, error } = await supabase
      .from("mst_actress")
      .select("*")
      .order("name", { ascending: true });

    if (error) {
      console.error("[fetchActresses] Supabase error:", error);
      return [];
    }

    return (data ?? []) as MstActress[];
  } catch (e) {
    console.error("[fetchActresses] Supabase fetch failed:", e);
    return [];
  }
}

function withResolvedImages(actresses: MstActress[]): MstActress[] {
  return actresses.map((actress) => ({
    ...actress,
    image_url: resolveActressImageUrl(actress.image_url, actress.actress_id),
  }));
}

function filterByQuery(actresses: MstActress[], q?: string): MstActress[] {
  const query = q?.trim().toLowerCase();
  if (!query) return actresses;

  return actresses.filter((a) => {
    const targets = [a.name, a.name_kana, a.name_en]
      .filter(Boolean)
      .map((v) => String(v).toLowerCase());
    return targets.some((t) => t.includes(query));
  });
}

export async function fetchActressesPage(
  options: PageOptions = {},
): Promise<ActressPageResult> {
  const page = Math.max(1, options.page ?? 1);
  const hits = Math.min(60, Math.max(1, options.hits ?? 30));

  let actresses = await fetchAllActressesFromDb();
  if (options.kana) {
    actresses = filterActressesByKanaRow(actresses, options.kana);
  }
  actresses = filterByQuery(actresses, options.q);

  const total = actresses.length;
  const start = (page - 1) * hits;
  const items = actresses.slice(start, start + hits);

  return {
    items: withResolvedImages(items),
    hasMore: start + hits < total,
    total,
  };
}

export async function fetchFeaturedActress(): Promise<MstActress | null> {
  const { data, error } = await supabase
    .from("mst_actress")
    .select("*")
    .not("ai_summary", "is", null)
    .not("image_url", "is", null)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    const fallback = await fetchAllActressesFromDb();
    const found = fallback.find((a) => a.image_url) ?? fallback[0] ?? null;
    return found ? withResolvedImages([found])[0] : null;
  }

  return withResolvedImages([data as MstActress])[0];
}

export async function fetchPickupActresses(limit = 12): Promise<MstActress[]> {
  const { data, error } = await supabase
    .from("mst_actress")
    .select("*")
    .not("ai_summary", "is", null)
    .not("image_url", "is", null)
    .order("updated_at", { ascending: false })
    .limit(limit);

  if (error) return [];
  return withResolvedImages((data ?? []) as MstActress[]);
}

export async function fetchNewActresses(limit = 12): Promise<MstActress[]> {
  const { data, error } = await supabase
    .from("mst_actress")
    .select("*")
    .not("image_url", "is", null)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return [];
  return withResolvedImages((data ?? []) as MstActress[]);
}

export async function fetchActressesByKana(slug: string): Promise<MstActress[]> {
  const all = await fetchAllActressesFromDb();
  return withResolvedImages(filterActressesByKanaRow(all, slug));
}
