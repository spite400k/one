import type { WeeklyRankingItem } from "@/lib/ranking";

/** 急上昇として表示する先週比の最小上昇幅 */
export const RISING_RANK_DIFF_MIN = 3;

/** ハイライト対象から除外する順位（TOP3 は表彰台で表示） */
export const HIGHLIGHT_EXCLUDE_RANK_MAX = 3;

export type HighlightPickOptions = {
  /** false のとき TOP3 もハイライト対象（ランキングハブ向け） */
  excludeTop3?: boolean;
};

function passesRankFilter(rank: number, excludeTop3: boolean): boolean {
  return excludeTop3 ? rank > HIGHLIGHT_EXCLUDE_RANK_MAX : rank >= 1;
}

export function pickRisingItems(
  items: WeeklyRankingItem[],
  minDiff = RISING_RANK_DIFF_MIN,
  options: HighlightPickOptions = {},
): WeeklyRankingItem[] {
  const excludeTop3 = options.excludeTop3 ?? true;
  return items
    .filter(
      (item) =>
        passesRankFilter(item.rank, excludeTop3) &&
        !item.is_new &&
        item.rank_diff != null &&
        item.rank_diff >= minDiff,
    )
    .sort((a, b) => (b.rank_diff ?? 0) - (a.rank_diff ?? 0));
}

export function pickNewEntryItems(
  items: WeeklyRankingItem[],
  options: HighlightPickOptions = {},
): WeeklyRankingItem[] {
  const excludeTop3 = options.excludeTop3 ?? true;
  return items
    .filter(
      (item) => passesRankFilter(item.rank, excludeTop3) && item.is_new,
    )
    .sort((a, b) => a.rank - b.rank);
}
