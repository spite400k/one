import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { sanitizeFilterName } from "@/lib/apiValidation";
import { withAffiliateUrlsList } from "@/lib/dmmAffiliate";
import {
  getSiteConfig,
  isFloorAllowed,
  mergeDefaultGenres,
} from "@/lib/siteConfig";
import { typeMapping } from "@/lib/typeMapping";
import type { DMMItem } from "@/types/dmm";

export interface FetchItemsResult {
  items: DMMItem[];
  genres: string[];
  makers: string[];
  series: string[];
  actresses: string[];
  directors: string[];
  hasMore: boolean;
}

export type FetchItemsType = keyof typeof typeMapping;

export async function fetchItemsFromDb(
  type: FetchItemsType,
  filters?: {
    genres?: string[];
    makers?: string[];
    series?: string[];
    actresses?: string[];
    directors?: string[];
    limit?: number;
    page?: number;
  }
): Promise<FetchItemsResult> {
  const site = getSiteConfig();
  if (!isFloorAllowed(type, site)) {
    throw new Error(`Floor type "${type}" is not enabled for site "${site.id}"`);
  }

  const genres: string[] = mergeDefaultGenres(filters?.genres, site);
  const makers: string[] = filters?.makers ?? [];
  const series: string[] = filters?.series ?? [];
  const actresses: string[] = filters?.actresses ?? [];
  const directors: string[] = filters?.directors ?? [];
  const limit = filters?.limit ?? 30;
  const page = filters?.page ?? 1;
  const offset = (page - 1) * limit;

  const { service, floor } = typeMapping[type];

  const [{ data: genreData }, { data: makerData }, { data: seriesData }] =
    await Promise.all([
      supabase
        .from("vw_posted_dmm_genres")
        .select("genre")
        .eq("service", service)
        .eq("floor", floor),
      supabase
        .from("vw_posted_dmm_makers")
        .select("maker")
        .eq("service", service)
        .eq("floor", floor),
      supabase
        .from("vw_posted_dmm_series")
        .select("series")
        .eq("service", service)
        .eq("floor", floor),
    ]);

  let actressData: { name: string }[] = [];
  let directorData: { name: string }[] = [];

  if (
    floor === typeMapping.digital_videoa.floor ||
    floor === typeMapping.ebook_photo.floor
  ) {
    const [actressRes, directorRes] = await Promise.all([
      supabase.from("mst_actress").select("name").order("name", { ascending: true }),
      supabase.from("mst_director").select("name").order("name", { ascending: true }),
    ]);

    actressData = actressRes.data ?? [];
    directorData = directorRes.data ?? [];
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query: any = supabase
    .from("vw_posted_dmm_items")
    .select("*")
    .eq("service", service)
    .eq("floor", floor);

  if (genres.length > 0) query = query.overlaps("genres", genres);
  if (makers.length > 0) query = query.in("maker", makers);
  if (series.length > 0) query = query.in("series", series);

  if (actresses.length > 0) {
    query = query.or(
      actresses
        .map((a) => sanitizeFilterName(a))
        .filter(Boolean)
        .map((a) => `actress.ilike.%${a}%`)
        .join(",")
    );
  }
  if (directors.length > 0) {
    query = query.or(
      directors
        .map((d) => sanitizeFilterName(d))
        .filter(Boolean)
        .map((d) => `director.ilike.%${d}%`)
        .join(",")
    );
  }

  const { data: itemData, error: itemError } = await query
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);
  if (itemError) throw itemError;

  return {
    items: withAffiliateUrlsList(itemData || []),
    genres: (genreData || []).map((g) => g.genre),
    makers: (makerData || []).map((m) => m.maker),
    series: (seriesData || []).map((s) => s.series),
    actresses: actressData.map((a) => a.name),
    directors: directorData.map((d) => d.name),
    hasMore: (itemData?.length ?? 0) === limit,
  };
}
