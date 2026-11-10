import type { WeeklyRankingItem } from "@/lib/ranking";
import { RISING_RANK_DIFF_MIN } from "@/lib/ranking/weeklyRankingHighlights";

export type WeeklyRankingStats = {
  newEntryCount: number;
  risingCount: number;
  avgRankDiff: number | null;
  maxRise: { rank: number; title: string; diff: number } | null;
  throneChanged: boolean;
  currentChampionTitle: string | null;
  prevChampionTitle: string | null;
};

export function computeWeeklyRankingStats(
  items: WeeklyRankingItem[],
  prevChampionContentId: string | null = null,
): WeeklyRankingStats {
  const currentChampion = items.find((i) => i.rank === 1) ?? null;
  const newEntryCount = items.filter((i) => i.is_new).length;

  const diffs = items
    .filter((i) => !i.is_new && i.rank_diff != null)
    .map((i) => i.rank_diff as number);

  const avgRankDiff =
    diffs.length > 0
      ? Math.round((diffs.reduce((a, b) => a + b, 0) / diffs.length) * 10) / 10
      : null;

  const risingCount = items.filter(
    (i) =>
      !i.is_new &&
      i.rank_diff != null &&
      i.rank_diff >= RISING_RANK_DIFF_MIN,
  ).length;

  const maxRiseItem = items
    .filter((i) => !i.is_new && i.rank_diff != null && i.rank_diff > 0)
    .sort((a, b) => (b.rank_diff ?? 0) - (a.rank_diff ?? 0))[0];

  const throneChanged =
    !!currentChampion &&
    !!prevChampionContentId &&
    currentChampion.content_id !== prevChampionContentId;

  return {
    newEntryCount,
    risingCount,
    avgRankDiff,
    maxRise: maxRiseItem
      ? {
          rank: maxRiseItem.rank,
          title: maxRiseItem.title,
          diff: maxRiseItem.rank_diff ?? 0,
        }
      : null,
    throneChanged,
    currentChampionTitle: currentChampion?.title ?? null,
    prevChampionTitle: null,
  };
}
