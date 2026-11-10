import { describe, expect, it } from "vitest";
import {
  pickNewEntryItems,
  pickRisingItems,
  RISING_RANK_DIFF_MIN,
} from "@/lib/ranking/weeklyRankingHighlights";
import type { WeeklyRankingItem } from "@/lib/ranking";

function mk(partial: Partial<WeeklyRankingItem> & Pick<WeeklyRankingItem, "rank">): WeeklyRankingItem {
  return {
    content_id: `c${partial.rank}`,
    title: `t${partial.rank}`,
    is_new: false,
    rank_diff: 0,
    final_score: 10,
    avg_rating: 4,
    review_count: 5,
    ...partial,
  };
}

describe("weeklyRankingHighlights", () => {
  it("pickRisingItems filters by min diff and excludes top3", () => {
    const items = [
      mk({ rank: 1, rank_diff: 10 }),
      mk({ rank: 4, rank_diff: 5 }),
      mk({ rank: 5, rank_diff: 2 }),
      mk({ rank: 6, is_new: true, rank_diff: 8 }),
    ];
    const rising = pickRisingItems(items);
    expect(rising.map((i) => i.rank)).toEqual([4]);
  });

  it("pickRisingItems sorts by rank_diff descending", () => {
    const items = [
      mk({ rank: 10, rank_diff: 4 }),
      mk({ rank: 8, rank_diff: 9 }),
      mk({ rank: 7, rank_diff: 6 }),
    ];
    expect(pickRisingItems(items).map((i) => i.rank)).toEqual([8, 7, 10]);
  });

  it("pickNewEntryItems excludes top3 and sorts by rank", () => {
    const items = [
      mk({ rank: 2, is_new: true }),
      mk({ rank: 8, is_new: true }),
      mk({ rank: 5, is_new: true }),
      mk({ rank: 6, is_new: false }),
    ];
    expect(pickNewEntryItems(items).map((i) => i.rank)).toEqual([5, 8]);
  });

  it("uses default rising threshold", () => {
    expect(RISING_RANK_DIFF_MIN).toBe(3);
    const items = [mk({ rank: 4, rank_diff: 3 })];
    expect(pickRisingItems(items)).toHaveLength(1);
  });

  it("excludes rising items with null rank_diff", () => {
    const items = [mk({ rank: 4, rank_diff: null })];
    expect(pickRisingItems(items)).toHaveLength(0);
  });

  it("pickRisingItems accepts custom min diff", () => {
    const items = [mk({ rank: 4, rank_diff: 2 })];
    expect(pickRisingItems(items, 2)).toHaveLength(1);
    expect(pickRisingItems(items, 3)).toHaveLength(0);
  });

  it("pickRisingItems can include top3 when excludeTop3 is false", () => {
    const items = [
      mk({ rank: 1, rank_diff: 10 }),
      mk({ rank: 4, rank_diff: 5 }),
    ];
    expect(
      pickRisingItems(items, RISING_RANK_DIFF_MIN, { excludeTop3: false }).map(
        (i) => i.rank,
      ),
    ).toEqual([1, 4]);
  });

  it("pickNewEntryItems can include top3 when excludeTop3 is false", () => {
    const items = [
      mk({ rank: 2, is_new: true }),
      mk({ rank: 8, is_new: true }),
    ];
    expect(
      pickNewEntryItems(items, { excludeTop3: false }).map((i) => i.rank),
    ).toEqual([2, 8]);
  });
});
