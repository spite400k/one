import { parseActressNameList } from "@/lib/actress/formatActressNames";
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

/** PostgREST 既定上限を超えない範囲で、固定ジャンル内の候補を拾う */
const FACET_ROW_LIMIT = 10000;

/** 女優・監督 facet を取るフロア（videoa / videoc / photo） */
export function shouldIncludePeopleFacets(floor: string): boolean {
  return (
    floor === typeMapping.digital_videoa.floor ||
    floor === typeMapping.digital_videoc.floor ||
    floor === typeMapping.ebook_photo.floor
  );
}

function uniqueSortedStrings(
  values: Iterable<string | null | undefined>,
): string[] {
  const set = new Set<string>();
  for (const value of values) {
    if (value) set.add(value);
  }
  return [...set].sort((a, b) => a.localeCompare(b, "ja"));
}

/** actress/director は text[] ではなく JSON 文字列のことがある。文字列を for-of すると1文字ずつ候補になる */
function flattenPersonNameFacets(
  rows: Array<{ actress?: unknown; director?: unknown }>,
  key: "actress" | "director",
): string[] {
  const set = new Set<string>();
  for (const row of rows) {
    for (const name of parseActressNameList(row[key] as never)) {
      // 記号だけのゴミを除外（パース失敗時の断片対策）
      if (name.length <= 1) continue;
      set.add(name);
    }
  }
  return [...set].sort((a, b) => a.localeCompare(b, "ja"));
}

async function fetchScalarFacetFromItems(
  column: "maker" | "series",
  service: string,
  floor: string,
  genres: string[],
): Promise<string[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query: any = supabase
    .from("vw_posted_dmm_items")
    .select(column)
    .eq("service", service)
    .eq("floor", floor)
    .not(column, "is", null)
    .limit(FACET_ROW_LIMIT);

  if (genres.length > 0) {
    query = query.overlaps("genres", genres);
  }

  const { data, error } = await query;
  if (error) throw error;
  return uniqueSortedStrings(
    (data ?? []).map((row: Record<string, string | null>) => row[column]),
  );
}

async function fetchNameFacetFromItems(
  column: "actress" | "director",
  service: string,
  floor: string,
  genres: string[],
): Promise<string[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query: any = supabase
    .from("vw_posted_dmm_items")
    .select(column)
    .eq("service", service)
    .eq("floor", floor)
    .not(column, "is", null)
    .limit(FACET_ROW_LIMIT);

  if (genres.length > 0) {
    query = query.overlaps("genres", genres);
  }

  const { data, error } = await query;
  if (error) throw error;
  return flattenPersonNameFacets(data ?? [], column);
}

/** next build の prerender 中は重いファセット取得を省略する */
function defaultIncludeFacets(): boolean {
  return process.env.NEXT_PHASE !== "phase-production-build";
}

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
    /** false なら作品一覧のみ。未指定時は production build 中だけ false */
    includeFacets?: boolean;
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
  const includeFacets = filters?.includeFacets ?? defaultIncludeFacets();

  const empty: FetchItemsResult = {
    items: [],
    genres: [],
    makers: [],
    series: [],
    actresses: [],
    directors: [],
    hasMore: false,
  };

  try {
    const { service, floor } = typeMapping[type];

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
          .join(","),
      );
    }
    if (directors.length > 0) {
      query = query.or(
        directors
          .map((d) => sanitizeFilterName(d))
          .filter(Boolean)
          .map((d) => `director.ilike.%${d}%`)
          .join(","),
      );
    }

    const { data: itemData, error: itemError } = await query
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);
    if (itemError) throw itemError;

    if (!includeFacets) {
      return {
        items: withAffiliateUrlsList(itemData || []),
        genres: [],
        makers: [],
        series: [],
        actresses: [],
        directors: [],
        hasMore: (itemData?.length ?? 0) === limit,
      };
    }

    const includePeopleFacets = shouldIncludePeopleFacets(floor);

    const [genreRes, makerList, seriesList, actressList, directorList] =
      await Promise.all([
        supabase
          .from("vw_posted_dmm_genres")
          .select("genre")
          .eq("service", service)
          .eq("floor", floor),
        genres.length > 0
          ? fetchScalarFacetFromItems("maker", service, floor, genres)
          : supabase
              .from("vw_posted_dmm_makers")
              .select("maker")
              .eq("service", service)
              .eq("floor", floor)
              .then(({ data, error }) => {
                if (error) throw error;
                return uniqueSortedStrings((data ?? []).map((row) => row.maker));
              }),
        genres.length > 0
          ? fetchScalarFacetFromItems("series", service, floor, genres)
          : supabase
              .from("vw_posted_dmm_series")
              .select("series")
              .eq("service", service)
              .eq("floor", floor)
              .then(({ data, error }) => {
                if (error) throw error;
                return uniqueSortedStrings(
                  (data ?? []).map((row) => row.series),
                );
              }),
        includePeopleFacets
          ? genres.length > 0
            ? fetchNameFacetFromItems("actress", service, floor, genres)
            : supabase
                .from("mst_actress")
                .select("name")
                .order("name", { ascending: true })
                .then(({ data, error }) => {
                  if (error) throw error;
                  return uniqueSortedStrings(
                    (data ?? []).map((row) => row.name),
                  );
                })
          : Promise.resolve([] as string[]),
        includePeopleFacets
          ? genres.length > 0
            ? fetchNameFacetFromItems("director", service, floor, genres)
            : supabase
                .from("mst_director")
                .select("name")
                .order("name", { ascending: true })
                .then(({ data, error }) => {
                  if (error) throw error;
                  return uniqueSortedStrings(
                    (data ?? []).map((row) => row.name),
                  );
                })
          : Promise.resolve([] as string[]),
      ]);

    return {
      items: withAffiliateUrlsList(itemData || []),
      genres: (genreRes.data || []).map((g) => g.genre),
      makers: makerList,
      series: seriesList,
      actresses: actressList,
      directors: directorList,
      hasMore: (itemData?.length ?? 0) === limit,
    };
  } catch (e) {
    console.error(`[fetchItemsFromDb] ${type}:`, e);
    return empty;
  }
}
