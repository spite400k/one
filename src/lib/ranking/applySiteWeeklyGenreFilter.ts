import type { WeeklyRankingItem, WeeklyRankingResponse } from "@/lib/ranking";
import { filterWeeklyRankingByGenreScope } from "@/lib/ranking/filterWeeklyByGenre";
import {
  getRankingGenreNames,
  shouldFilterRankingByGenre,
} from "@/lib/ranking/siteRankingScope";
import { resolveSiteRankingGenreIds } from "@/lib/ranking/resolveRankingGenreIds";
import type { SiteConfig } from "@/types/siteConfig";
import { getSiteConfig } from "@/lib/siteConfig";

export type SiteWeeklyGenreFilterOptions = {
  config?: SiteConfig;
  /** Pre-resolved genre_ids (skips DB lookup when provided). */
  genreIds?: number[];
};

/** Genre-axis sites: filter + renumber. Floor-axis sites: passthrough. */
export function applySiteWeeklyGenreFilter(
  items: WeeklyRankingItem[],
  configOrOptions: SiteConfig | SiteWeeklyGenreFilterOptions = getSiteConfig(),
): WeeklyRankingItem[] {
  const options: SiteWeeklyGenreFilterOptions =
    configOrOptions && "filters" in configOrOptions
      ? { config: configOrOptions }
      : (configOrOptions as SiteWeeklyGenreFilterOptions);
  const config = options.config ?? getSiteConfig();
  if (!shouldFilterRankingByGenre(config)) return items;
  return filterWeeklyRankingByGenreScope(items, {
    genreIds: options.genreIds,
    genreNames: getRankingGenreNames(config),
  });
}

export function applySiteWeeklyGenreFilterToResponse(
  ranking: WeeklyRankingResponse | null,
  configOrOptions: SiteConfig | SiteWeeklyGenreFilterOptions = getSiteConfig(),
): WeeklyRankingResponse | null {
  if (!ranking) return null;
  return {
    ...ranking,
    items: applySiteWeeklyGenreFilter(ranking.items, configOrOptions),
  };
}

/** Async entry: resolve genre_ids then filter (preferred for genre-axis pages). */
export async function applySiteWeeklyGenreFilterAsync(
  items: WeeklyRankingItem[],
  config: SiteConfig = getSiteConfig(),
): Promise<WeeklyRankingItem[]> {
  if (!shouldFilterRankingByGenre(config)) return items;
  const genreIds = await resolveSiteRankingGenreIds(config);
  return applySiteWeeklyGenreFilter(items, { config, genreIds });
}

export async function applySiteWeeklyGenreFilterToResponseAsync(
  ranking: WeeklyRankingResponse | null,
  config: SiteConfig = getSiteConfig(),
): Promise<WeeklyRankingResponse | null> {
  if (!ranking) return null;
  return {
    ...ranking,
    items: await applySiteWeeklyGenreFilterAsync(ranking.items, config),
  };
}
