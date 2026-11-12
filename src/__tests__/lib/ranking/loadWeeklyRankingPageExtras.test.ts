import { beforeEach, describe, expect, it, vi } from "vitest";
import type { WeeklyRankingItem } from "@/lib/ranking";

vi.mock("@/lib/ranking/rankingHistory", () => ({
  fetchBatchRankingHistory: vi.fn(),
}));

vi.mock("@/lib/ranking", async (importOriginal) => {
  const mod = await importOriginal<typeof import("@/lib/ranking")>();
  return {
    ...mod,
    getWeeklyRankingByDate: vi.fn(),
  };
});

import { loadWeeklyRankingPageExtras } from "@/lib/ranking/loadWeeklyRankingPageExtras";
import { fetchBatchRankingHistory } from "@/lib/ranking/rankingHistory";
import { getWeeklyRankingByDate } from "@/lib/ranking";

const fetchHistory = vi.mocked(fetchBatchRankingHistory);
const getByDate = vi.mocked(getWeeklyRankingByDate);

function mk(partial: Partial<WeeklyRankingItem> & Pick<WeeklyRankingItem, "rank">): WeeklyRankingItem {
  return {
    content_id: `c${partial.rank}`,
    title: partial.title ?? `t${partial.rank}`,
    is_new: false,
    rank_diff: 0,
    final_score: 1,
    avg_rating: 4,
    review_count: 1,
    ...partial,
  };
}

describe("loadWeeklyRankingPageExtras", () => {
  beforeEach(() => vi.clearAllMocks());

  const items = [mk({ rank: 1, title: "Champ" }), mk({ rank: 2, rank_diff: 2 })];

  it("loads history and stats with previous champion", async () => {
    fetchHistory.mockResolvedValue({
      c1: [{ content_id: "c1", year: 2026, week: 10, rank: 1 }],
    });
    getByDate.mockResolvedValue({
      items: [
        mk({
          rank: 1,
          content_id: "old",
          title: "Old King",
          genres: ["巨乳"],
        }),
      ],
      page: {
        year: "2026",
        week: "9",
        prevDate: null,
        nextDate: null,
        summary: null,
        created_at: null,
      },
    });

    const result = await loadWeeklyRankingPageExtras(
      items.map((item) => ({ ...item, genres: ["巨乳"] })),
      "digital",
      "videoa",
      "2026-w9",
    );

    expect(fetchHistory).toHaveBeenCalledWith(["c1", "c2"], 4);
    expect(result.historyByContentId.c1).toHaveLength(1);
    expect(result.stats.prevChampionTitle).toBe("Old King");
    expect(result.stats.throneChanged).toBe(true);
    expect(result.stats.currentChampionTitle).toBe("Champ");
  });

  it("falls back when history fetch fails", async () => {
    fetchHistory.mockRejectedValue(new Error("db"));

    const result = await loadWeeklyRankingPageExtras(
      items,
      "digital",
      "videoa",
      null,
    );

    expect(result.historyByContentId).toEqual({});
    expect(getByDate).not.toHaveBeenCalled();
    expect(result.stats.risingCount).toBe(0);
  });

  it("ignores previous week fetch failure", async () => {
    fetchHistory.mockResolvedValue({});
    getByDate.mockRejectedValue(new Error("fail"));

    const result = await loadWeeklyRankingPageExtras(
      items,
      "digital",
      "videoa",
      "2026-w9",
    );

    expect(result.stats.prevChampionTitle).toBeNull();
    expect(result.stats.throneChanged).toBe(false);
  });
});
