import { describe, expect, it } from "vitest";
import { computeWeeklyRankingStats } from "@/lib/ranking/weeklyRankingStats";
import type { WeeklyRankingItem } from "@/lib/ranking";

function mk(partial: Partial<WeeklyRankingItem> & Pick<WeeklyRankingItem, "rank">): WeeklyRankingItem {
  return {
    content_id: `c${partial.rank}`,
    title: `t${partial.rank}`,
    is_new: false,
    rank_diff: 0,
    final_score: 1,
    avg_rating: 4,
    review_count: 1,
    ...partial,
  };
}

describe("weeklyRankingStats", () => {
  it("computes dashboard metrics", () => {
    const stats = computeWeeklyRankingStats([
      mk({ rank: 1, title: "Champ" }),
      mk({ rank: 4, is_new: true, rank_diff: null }),
      mk({ rank: 5, rank_diff: 5 }),
      mk({ rank: 6, rank_diff: -2 }),
    ]);

    expect(stats.newEntryCount).toBe(1);
    expect(stats.risingCount).toBe(1);
    expect(stats.maxRise).toEqual({ rank: 5, title: "t5", diff: 5 });
    expect(stats.avgRankDiff).toBe(1);
    expect(stats.throneChanged).toBe(false);
  });

  it("detects throne change", () => {
    const stats = computeWeeklyRankingStats(
      [mk({ rank: 1, content_id: "new", title: "New King" })],
      "old",
    );
    expect(stats.throneChanged).toBe(true);
    expect(stats.currentChampionTitle).toBe("New King");
  });

  it("returns null maxRise when no positive rank diffs", () => {
    const stats = computeWeeklyRankingStats([
      mk({ rank: 1, rank_diff: 0 }),
      mk({ rank: 2, rank_diff: -1 }),
    ]);
    expect(stats.maxRise).toBeNull();
  });
});
