import { formatWeeklyRankingLabel } from "@/lib/formatWeeklyRankingLabel";
import type { WeeklyRankingItem } from "@/lib/ranking";
import { filterWeeklyRankingByGenreScope } from "@/lib/ranking/filterWeeklyByGenre";
import {
  getRankingAxis,
  getRankingGenreNames,
} from "@/lib/ranking/siteRankingScope";
import {
  isWeeklyRankingUiFloor,
  rankingWeeklyDatedHref,
} from "@/lib/ranking/rankingHubLinks";
import { toWeeklySlug } from "@/lib/ranking/weeklyNav";
import {
  resolveWeeklyRankingByYearWeek,
  WeeklyRankingNotFoundError,
} from "@/lib/ranking/weeklyRankingService";
import { createCachedServerFn } from "@/lib/serverCache";
import { isRecentWeeklyRankingRow } from "@/lib/seo/indexingPolicy";
import { supabaseServer } from "@/lib/supabaseServer";
import { getGridType, typeMapping } from "@/lib/typeMapping";

export type ProductWeeklyRank = {
  rank: number;
  year: number;
  week: number;
  weekSlug: string;
  weekLabel: string;
  /** Chart display label (genre name when site is genre-axis, else floor label). */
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

function parseRankDiff(raw: RankRow["rank_diff"]): number | null {
  if (raw == null || raw === "") return null;
  return Number(raw);
}

/**
 * Build product badge payload from a floor ranking row and optional week chart.
 * When `genreNames` is non-empty, genre-internal renumbered rank is canonical;
 * floor `rank_diff` is dropped (misleading on a genre chart).
 */
export function resolveSiteProductWeeklyRank(input: {
  contentId: string;
  service: string;
  floor: string;
  row: RankRow;
  weekItems: WeeklyRankingItem[] | null;
  genreNames: string[];
  genreIds?: number[];
}): ProductWeeklyRank | null {
  const {
    contentId,
    service,
    floor,
    row,
    weekItems,
    genreNames,
    genreIds = [],
  } = input;
  if (!isWeeklyRankingUiFloor(floor)) return null;

  const gridType = getGridType(service, floor);
  if (!gridType) return null;

  const year = Number(row.year);
  const week = Number(row.week);
  if (!isRecentWeeklyRankingRow({ year, week })) return null;

  const weekSlug = toWeeklySlug(year, week);
  const weekLabel = formatWeeklyRankingLabel(year, week);
  const floorLabelJa = typeMapping[gridType].label.ja;
  const floorSegment = typeMapping[gridType].floor;
  const useGenreScope = genreIds.length > 0 || genreNames.length > 0;
  const chartLabel = genreNames.length ? genreNames.join("・") : floorLabelJa;
  const axis = useGenreScope ? "genre" : "floor";

  let rank: number;
  let rankDiff: number | null;
  let isNew: boolean;

  if (useGenreScope) {
    const filtered = filterWeeklyRankingByGenreScope(weekItems ?? [], {
      genreIds,
      genreNames,
    });
    const match = filtered.find((item) => item.content_id === contentId);
    if (!match) return null;
    rank = match.rank;
    rankDiff = null;
    isNew = Boolean(match.is_new);
  } else {
    rank = Number(row.rank);
    rankDiff = parseRankDiff(row.rank_diff);
    isNew = Boolean(row.is_new);
  }

  return {
    rank,
    year,
    week,
    weekSlug,
    weekLabel,
    floorLabel: chartLabel,
    floorSegment,
    rankDiff,
    isNew,
    weeklyHref: rankingWeeklyDatedHref(floorSegment, weekSlug, axis),
    portalRankLabel: `${chartLabel} 週間ランキング ${rank}位（${weekLabel}）`,
  };
}

async function fetchRecentWeeklyRankUncached(
  contentId: string,
  service: string,
  floor: string,
  genreKey: string,
  genreIdsKey: string,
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
  const genreNames = genreKey
    ? genreKey.split("|").map((s) => s.trim()).filter(Boolean)
    : [];
  const genreIds = genreIdsKey
    ? genreIdsKey.split("|").map(Number).filter(Number.isFinite)
    : [];

  let weekItems: WeeklyRankingItem[] | null = null;
  if (genreNames.length || genreIds.length) {
    try {
      const weekRanking = await resolveWeeklyRankingByYearWeek(
        supabaseServer,
        service,
        floor,
        Number(row.year),
        Number(row.week),
      );
      weekItems = weekRanking.items;
    } catch (e) {
      if (!(e instanceof WeeklyRankingNotFoundError)) {
        console.error("[fetchRecentWeeklyRankForProduct] week chart:", e);
      }
      weekItems = [];
    }
  }

  return resolveSiteProductWeeklyRank({
    contentId,
    service,
    floor,
    row,
    weekItems,
    genreNames,
    genreIds,
  });
}

const fetchRecentWeeklyRankCached = createCachedServerFn(
  fetchRecentWeeklyRankUncached,
  "fetchRecentWeeklyRankForProduct",
  { revalidate: 3600, tags: ["weekly-ranking-product-rank"] },
);

/** Site-aware: genre-axis sites use genre-internal rank (cache key includes genres). */
export async function fetchRecentWeeklyRankForProduct(
  contentId: string,
  service: string,
  floor: string,
): Promise<ProductWeeklyRank | null> {
  const { resolveSiteRankingGenreIds } = await import(
    "@/lib/ranking/resolveRankingGenreIds"
  );
  const genreNames = getRankingGenreNames();
  const genreIds =
    getRankingAxis() === "genre" ? await resolveSiteRankingGenreIds() : [];
  return fetchRecentWeeklyRankCached(
    contentId,
    service,
    floor,
    genreNames.join("|"),
    genreIds.join("|"),
  );
}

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
