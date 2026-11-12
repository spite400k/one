import type { WeeklyRankingItem } from "@/lib/ranking";
import { itemMatchesGenreNames } from "@/lib/ranking/siteRankingScope";

/**
 * Keep weekly ranking rows that match any of the site genre names,
 * then renumber rank to 1..n in chart order.
 */
export function filterWeeklyRankingByGenreNames(
  items: WeeklyRankingItem[],
  genreNames: string[],
): WeeklyRankingItem[] {
  if (!genreNames.length) return items;

  const matched = items
    .filter((item) => itemMatchesGenreNames(item.genres, genreNames))
    .sort((a, b) => a.rank - b.rank);

  return matched.map((item, index) => ({
    ...item,
    rank: index + 1,
  }));
}
