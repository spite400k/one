import type { WeeklyRankingItem } from "@/lib/ranking";
import { getWeeklyRankingByDate } from "@/lib/ranking";
import { applySiteWeeklyGenreFilter } from "@/lib/ranking/applySiteWeeklyGenreFilter";
import {
  fetchBatchRankingHistory,
  type RankingHistoryEntry,
} from "@/lib/ranking/rankingHistory";
import {
  computeWeeklyRankingStats,
  type WeeklyRankingStats,
} from "@/lib/ranking/weeklyRankingStats";

export type WeeklyRankingPageExtras = {
  historyByContentId: Record<string, RankingHistoryEntry[]>;
  stats: WeeklyRankingStats;
};

export async function loadWeeklyRankingPageExtras(
  items: WeeklyRankingItem[],
  service: string,
  floor: string,
  prevDate: string | null,
  historyLimit = 4,
): Promise<WeeklyRankingPageExtras> {
  const contentIds = items.map((i) => i.content_id);

  const [historyByContentId, prevWeek] = await Promise.all([
    fetchBatchRankingHistory(contentIds, historyLimit).catch(
      () => ({} as Record<string, RankingHistoryEntry[]>),
    ),
    prevDate
      ? getWeeklyRankingByDate(service, floor, prevDate).catch(() => null)
      : Promise.resolve(null),
  ]);

  const prevItems = applySiteWeeklyGenreFilter(prevWeek?.items ?? []);
  const prevChampion = prevItems.find((i) => i.rank === 1) ?? null;
  const stats = computeWeeklyRankingStats(items, prevChampion?.content_id ?? null);

  if (prevChampion) {
    stats.prevChampionTitle = prevChampion.title;
  }

  return { historyByContentId, stats };
}
