import type { WeeklyRankingItem, WeeklyRankingResponse } from "@/lib/ranking";
import { filterWeeklyRankingByGenreNames } from "@/lib/ranking/filterWeeklyByGenre";
import {
  getRankingGenreNames,
  shouldFilterRankingByGenre,
} from "@/lib/ranking/siteRankingScope";
import type { SiteConfig } from "@/types/siteConfig";
import { getSiteConfig } from "@/lib/siteConfig";

/** Genre-axis sites: filter + renumber. Floor-axis sites: passthrough. */
export function applySiteWeeklyGenreFilter(
  items: WeeklyRankingItem[],
  config: SiteConfig = getSiteConfig(),
): WeeklyRankingItem[] {
  if (!shouldFilterRankingByGenre(config)) return items;
  return filterWeeklyRankingByGenreNames(items, getRankingGenreNames(config));
}

export function applySiteWeeklyGenreFilterToResponse(
  ranking: WeeklyRankingResponse | null,
  config: SiteConfig = getSiteConfig(),
): WeeklyRankingResponse | null {
  if (!ranking) return null;
  return {
    ...ranking,
    items: applySiteWeeklyGenreFilter(ranking.items, config),
  };
}
