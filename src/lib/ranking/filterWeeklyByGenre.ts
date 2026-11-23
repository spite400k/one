import type { WeeklyRankingItem } from "@/lib/ranking";
import {
  itemMatchesGenreIds,
  itemMatchesGenreNames,
} from "@/lib/ranking/siteRankingScope";

function renumberRanks(items: WeeklyRankingItem[]): WeeklyRankingItem[] {
  const sorted = [...items].sort((a, b) => a.rank - b.rank);
  return sorted.map((item, index) => ({
    ...item,
    rank: index + 1,
  }));
}

/**
 * Keep weekly ranking rows that match any of the site genre names,
 * then renumber rank to 1..n in chart order.
 */
export function filterWeeklyRankingByGenreNames(
  items: WeeklyRankingItem[],
  genreNames: string[],
): WeeklyRankingItem[] {
  if (!genreNames.length) return items;

  const matched = items.filter((item) =>
    itemMatchesGenreNames(item.genres, genreNames),
  );
  return renumberRanks(matched);
}

/**
 * Keep weekly ranking rows that match any of the required genre_ids,
 * then renumber rank to 1..n in chart order.
 */
export function filterWeeklyRankingByGenreIds(
  items: WeeklyRankingItem[],
  genreIds: number[],
): WeeklyRankingItem[] {
  if (!genreIds.length) return items;

  const matched = items.filter((item) =>
    itemMatchesGenreIds(item.genre_ids, genreIds),
  );
  return renumberRanks(matched);
}

/**
 * Prefer genre_id filter when IDs are available; fall back to names.
 */
export function filterWeeklyRankingByGenreScope(
  items: WeeklyRankingItem[],
  scope: { genreIds?: number[]; genreNames?: string[] },
): WeeklyRankingItem[] {
  const ids = scope.genreIds ?? [];
  if (ids.length) {
    return filterWeeklyRankingByGenreIds(items, ids);
  }
  return filterWeeklyRankingByGenreNames(items, scope.genreNames ?? []);
}
