import type { SupabaseClient } from "@supabase/supabase-js";
import {
  withAffiliateUrls,
  type AffiliateUrlFields,
} from "@/lib/dmmAffiliate";
import type { WeeklyRankingItem, WeeklyRankingResponse } from "@/lib/ranking";

const RANKING_ITEM_SELECT = `
  *,
  item:vw_posted_dmm_items (
    title,
    maker,
    price,
    campaign,
    review_average,
    review_count,
    release_date,
    item_url,
    affiliate_url,
    image_small_url,
    image_large_url,
    sample_images,
    genres,
    genre_ids
  )
`;

export class WeeklyRankingPageFetchError extends Error {
  constructor(public detail: unknown) {
    super("page fetch failed");
    this.name = "WeeklyRankingPageFetchError";
  }
}

export class WeeklyRankingNotFoundError extends Error {
  constructor(message = "not found") {
    super(message);
    this.name = "WeeklyRankingNotFoundError";
  }
}

export class WeeklyRankingItemsFetchError extends Error {
  constructor() {
    super("ranking fetch failed");
    this.name = "WeeklyRankingItemsFetchError";
  }
}

type RankingRow = Record<string, unknown> & {
  item?: Record<string, unknown> | null;
};

function enrichRankingRows(items: RankingRow[] | null | undefined): WeeklyRankingItem[] {
  return (items ?? []).map((row) =>
    withAffiliateUrls({ ...row, ...row.item } as AffiliateUrlFields),
  ) as WeeklyRankingItem[];
}

async function fetchRankingItems(
  supabase: SupabaseClient,
  service: string,
  floor: string,
  year: number | string,
  week: number | string,
): Promise<WeeklyRankingItem[]> {
  const { data: items, error: itemsError } = await supabase
    .from("dmm_weekly_rankings")
    .select(RANKING_ITEM_SELECT)
    .eq("service", service)
    .eq("floor", floor)
    .eq("year", year)
    .eq("week", week)
    .order("rank", { ascending: true });

  if (itemsError) {
    throw new WeeklyRankingItemsFetchError();
  }

  return enrichRankingRows(items as RankingRow[] | null);
}

/** 最新週の週間ランキング（無ければ NotFound / DB 失敗は専用 Error） */
export async function resolveLatestWeeklyRanking(
  supabase: SupabaseClient,
  service: string,
  floor: string,
): Promise<WeeklyRankingResponse> {
  const { data: page, error: pageError } = await supabase
    .from("dmm_weekly_ranking_pages")
    .select("*")
    .eq("service", service)
    .eq("floor", floor)
    .order("year", { ascending: false })
    .order("week", { ascending: false })
    .limit(1)
    .single();

  if (pageError) {
    if (pageError.code === "PGRST116") {
      throw new WeeklyRankingNotFoundError("no ranking data found");
    }
    throw new WeeklyRankingPageFetchError(pageError);
  }
  if (!page) {
    throw new WeeklyRankingNotFoundError("no ranking data found");
  }

  const items = await fetchRankingItems(
    supabase,
    service,
    floor,
    page.year,
    page.week,
  );

  return { page, items };
}

/** 指定年・週の週間ランキング */
export async function resolveWeeklyRankingByYearWeek(
  supabase: SupabaseClient,
  service: string,
  floor: string,
  year: number,
  week: number,
): Promise<WeeklyRankingResponse> {
  const { data: page, error: pageError } = await supabase
    .from("dmm_weekly_ranking_pages")
    .select("*")
    .eq("service", service)
    .eq("floor", floor)
    .eq("year", year)
    .eq("week", week)
    .single();

  if (pageError || !page) {
    throw new WeeklyRankingNotFoundError("not found");
  }

  // 既存 API と同様、items クエリは path 由来の文字列も受け付ける
  const items = await fetchRankingItems(
    supabase,
    service,
    floor,
    String(year),
    String(week),
  );

  return { page, items };
}

/** 週キー一覧（例: 2026-w13） */
export async function resolveWeeklyRankingWeekList(
  supabase: SupabaseClient,
  service: string,
  floor: string,
  limit = 10,
): Promise<string[]> {
  const { data, error } = await supabase
    .from("dmm_weekly_ranking_pages")
    .select("year, week")
    .eq("service", service)
    .eq("floor", floor)
    .order("year", { ascending: false })
    .order("week", { ascending: false })
    .limit(limit);

  if (error || !data) {
    throw error ?? new Error("week list fetch failed");
  }

  return data.map(
    (row) => `${row.year}-w${String(row.week).padStart(2, "0")}`,
  );
}
