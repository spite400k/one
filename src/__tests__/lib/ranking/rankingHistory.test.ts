import { describe, expect, it } from "vitest";
import {
  consecutiveWeeksAtRank,
  formatRankHistoryText,
  groupRankingHistoryByContent,
  sortRankingHistoryChronological,
  weekSortKey,
} from "@/lib/ranking/rankingHistory";

describe("rankingHistory", () => {
  const rows = [
    { content_id: "a", year: 2026, week: 10, rank: 3 },
    { content_id: "a", year: 2026, week: 9, rank: 5 },
    { content_id: "a", year: 2026, week: 8, rank: 8 },
    { content_id: "b", year: 2026, week: 10, rank: 1 },
    { content_id: "b", year: 2026, week: 9, rank: 1 },
  ];

  it("weekSortKey orders ISO weeks", () => {
    expect(weekSortKey(2026, 10)).toBeGreaterThan(weekSortKey(2026, 9));
  });

  it("groupRankingHistoryByContent limits and sorts chronologically", () => {
    const grouped = groupRankingHistoryByContent(rows, 2);
    expect(grouped.a.map((e) => e.rank)).toEqual([5, 3]);
    expect(grouped.b.map((e) => e.rank)).toEqual([1, 1]);
  });

  it("formatRankHistoryText joins ranks", () => {
    expect(formatRankHistoryText(groupedSlice(rows, "a", 3))).toBe("8 → 5 → 3");
  });

  it("consecutiveWeeksAtRank counts trailing streak", () => {
    expect(consecutiveWeeksAtRank(groupedSlice(rows, "b", 2), 1)).toBe(2);
    expect(consecutiveWeeksAtRank(groupedSlice(rows, "a", 3), 1)).toBe(0);
  });

  it("sortRankingHistoryChronological sorts ascending", () => {
    const sorted = sortRankingHistoryChronological([
      rows[0],
      rows[1],
      rows[2],
    ]);
    expect(sorted.map((r) => r.week)).toEqual([8, 9, 10]);
  });
});

function groupedSlice(
  all: typeof rows,
  id: string,
  limit: number,
) {
  return groupRankingHistoryByContent(all, limit)[id];
}
