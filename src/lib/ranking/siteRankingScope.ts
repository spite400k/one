import { getSiteConfig, isFloorAllowed } from "@/lib/siteConfig";
import {
  getGridType,
  getServiceFloorFromSegment,
  typeMapping,
} from "@/lib/typeMapping";
import type { SiteConfig } from "@/types/siteConfig";
import {
  RANKING_HUB_DISPLAY_FLOORS,
  RANKING_HUB_FLOORS,
  RANKING_HUB_WEEKLY_UI_FLOORS,
  isWeeklyRankingUiFloor,
  type RankingHubFloor,
} from "@/lib/ranking/rankingHubLinks";

export type RankingHubFloorEntry = (typeof RANKING_HUB_FLOORS)[number];

/**
 * Ranking axis for this site.
 * - `genre`: defaultGenreNames あり → ジャンル内再採番を正とする（フロア生順位は出さない）
 * - `floor`: 空 → 従来どおりフロア週間／アクセス順位
 */
export type RankingAxis = "genre" | "floor";

/** Site fixed genres used for genre-axis charts (empty = floor axis). */
export function getRankingGenreNames(
  config: SiteConfig = getSiteConfig(),
): string[] {
  return (config.filters.defaultGenreNames ?? []).filter(Boolean);
}

/**
 * True when ranking surfaces must apply genre filter + renumber.
 * Contract: specialty sites (`defaultGenreNames`) treat genre-internal ranks as canonical.
 */
export function shouldFilterRankingByGenre(
  config: SiteConfig = getSiteConfig(),
): boolean {
  return getRankingGenreNames(config).length > 0;
}

export function getRankingAxis(
  config: SiteConfig = getSiteConfig(),
): RankingAxis {
  return shouldFilterRankingByGenre(config) ? "genre" : "floor";
}

/**
 * Floor weekly `summary` is written for the full-floor chart.
 * Hide on genre-axis sites to avoid mismatched commentary.
 */
export function shouldShowWeeklyRankingSummary(
  config: SiteConfig = getSiteConfig(),
): boolean {
  return getRankingAxis(config) === "floor";
}

/** Human-readable genre label for titles/meta (e.g. "巨乳" / "寝取り・寝取られ・NTR"). */
export function getRankingGenreLabel(
  config: SiteConfig = getSiteConfig(),
): string {
  const names = getRankingGenreNames(config);
  return names.length ? names.join("・") : "";
}

/**
 * Whether a ranking URL floor segment is enabled for this site.
 * Maps segment (videoa) → gridType (digital_videoa) via typeMapping.
 */
export function isRankingFloorAllowed(
  floorSegment: string,
  config: SiteConfig = getSiteConfig(),
): boolean {
  const resolved = getServiceFloorFromSegment(floorSegment);
  if (!resolved) return false;
  const gridType = getGridType(resolved.service, resolved.floor);
  if (!gridType || gridType === "actress") return false;
  return isFloorAllowed(gridType, config);
}

function hubEntryForSegment(
  floorSegment: string,
): RankingHubFloorEntry | undefined {
  return RANKING_HUB_FLOORS.find((entry) => entry.floor === floorSegment);
}

/** Hub floor entries enabled by features.floors (all display floors). */
export function getSiteRankingDisplayFloors(
  config: SiteConfig = getSiteConfig(),
): RankingHubFloorEntry[] {
  return RANKING_HUB_DISPLAY_FLOORS.filter((entry) =>
    isRankingFloorAllowed(entry.floor, config),
  );
}

/** Hub weekly UI floors enabled by features.floors. */
export function getSiteRankingWeeklyUiFloors(
  config: SiteConfig = getSiteConfig(),
): RankingHubFloorEntry[] {
  return RANKING_HUB_WEEKLY_UI_FLOORS.filter((entry) =>
    isRankingFloorAllowed(entry.floor, config),
  );
}

/** Primary ranking floor segment from site.dmm.floor (fallback: first enabled). */
export function getSitePrimaryRankingFloor(
  config: SiteConfig = getSiteConfig(),
): RankingHubFloor {
  const primary = config.dmm.floor;
  if (isRankingFloorAllowed(primary, config)) {
    return primary as RankingHubFloor;
  }
  const first = getSiteRankingDisplayFloors(config)[0];
  return (first?.floor ?? "videoa") as RankingHubFloor;
}

export function getSitePrimaryWeeklyHref(
  config: SiteConfig = getSiteConfig(),
): string {
  const floor = getSitePrimaryRankingFloor(config);
  if (!isWeeklyRankingUiFloor(floor)) {
    return `/ranking/${floor}/access`;
  }
  return `/ranking/${floor}/weekly`;
}

/** True when the site exposes only one product floor in ranking UI. */
export function isSingleFloorRankingSite(
  config: SiteConfig = getSiteConfig(),
): boolean {
  return getSiteRankingDisplayFloors(config).length <= 1;
}

export function getSitePrimaryFloorLabel(
  config: SiteConfig = getSiteConfig(),
): string {
  const floor = getSitePrimaryRankingFloor(config);
  const entry = hubEntryForSegment(floor);
  if (entry) return entry.title;
  const gridType = config.dmm.gridType;
  return typeMapping[gridType]?.label.ja ?? floor;
}

/**
 * Chart label for weekly/access titles.
 * Prefer fixed genre name when set; otherwise floor label (e.g. 動画(AV)).
 */
export function getRankingChartLabel(
  floorLabel: string,
  config: SiteConfig = getSiteConfig(),
): string {
  const genreLabel = getRankingGenreLabel(config);
  return genreLabel || floorLabel;
}

/**
 * Item has at least one of the required genre names.
 * Uses the same string `genres` field as listing filters (overlaps).
 */
export function itemMatchesGenreNames(
  genres: string[] | null | undefined,
  requiredNames: string[],
): boolean {
  if (!requiredNames.length) return true;
  if (!genres?.length) return false;
  const set = new Set(genres);
  return requiredNames.some((name) => set.has(name));
}

export function filterItemsByGenreNames<T extends { genres?: string[] | null }>(
  items: T[],
  requiredNames: string[],
): T[] {
  if (!requiredNames.length) return items;
  return items.filter((item) => itemMatchesGenreNames(item.genres, requiredNames));
}
