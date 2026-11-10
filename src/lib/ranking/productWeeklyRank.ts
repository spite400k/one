import { formatWeeklyRankingLabel } from "@/lib/formatWeeklyRankingLabel";
import { createCachedServerFn } from "@/lib/serverCache";
import { supabaseServer } from "@/lib/supabaseServer";
import { isRecentWeeklyRankingRow } from "@/lib/seo/indexingPolicy";
import { isWeeklyRankingUiFloor } from "@/lib/ranking/rankingHubLinks";
import { getGridType, typeMapping } from "@/lib/typeMapping";
import { toWeeklySlug } from "@/lib/ranking/weeklyNav";

export type ProductWeeklyRank = {
  rank: number;
  year: number;
  week: number;
  weekSlug: string;
  weekLabel: string;
  floorLabel: string;
  floorSegment: string;
  rankDiff: number | null;
  isNew: boolean;
  weeklyHref: string;
  portalRankLabel: string;
};

type RankRow = {
  rank: number | string;
  year: number | string;
  week: number | string;
  rank_diff?: number | string | null;
  is_new?: boolean | null;
};

async function fetchRecentWeeklyRankUncached(
  contentId: string,
  service: string,
  floor: string,
): Promise<ProductWeeklyRank | null> {
  if (!isWeeklyRankingUiFloor(floor)) return null;

  const { data, error } = await supabaseServer
    .from("dmm_weekly_rankings")
    .select("rank, year, week, rank_diff, is_new")
    .eq("content_id", contentId)
    .eq("service", service)
    .eq("floor", floor)
    .order("year", { ascending: false })
    .order("week", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;

  const row = data as RankRow;
  if (!isRecentWeeklyRankingRow({ year: row.year, week: row.week })) {
    return null;
  }

  const gridType = getGridType(service, floor);
  if (!gridType) return null;

  const year = Number(row.year);
  const week = Number(row.week);
  const rank = Number(row.rank);
  const weekSlug = toWeeklySlug(year, week);
  const weekLabel = formatWeeklyRankingLabel(year, week);
  const floorLabel = typeMapping[gridType].label.ja;
  const floorSegment = typeMapping[gridType].floor;

  return {
    rank,
    year,
    week,
    weekSlug,
    weekLabel,
    floorLabel,
    floorSegment,
    rankDiff:
      row.rank_diff == null || row.rank_diff === ""
        ? null
        : Number(row.rank_diff),
    isNew: Boolean(row.is_new),
    weeklyHref: `/ranking/${floorSegment}/weekly/${weekSlug}`,
    portalRankLabel: `${floorLabel} 週間ランキング ${rank}位（${weekLabel}）`,
  };
}

export const fetchRecentWeeklyRankForProduct = createCachedServerFn(
  fetchRecentWeeklyRankUncached,
  "fetchRecentWeeklyRankForProduct",
  { revalidate: 3600, tags: ["weekly-ranking-product-rank"] },
);

/** TOP10 のみ meta description に週間順位を追記 */
export function appendWeeklyRankToMetaDescription(
  description: string,
  rank: ProductWeeklyRank | null,
  topN = 10,
): string {
  if (!rank || rank.rank > topN) return description;
  const suffix = `${rank.floorLabel}週間ランキング${rank.rank}位。`;
  if (description.includes(suffix) || description.includes("週間ランキング")) {
    return description;
  }
  return `${description}${suffix}`;
}
