import { describe, expect, it } from "vitest";
import type { WeeklyRankingItem } from "@/lib/ranking";
import {
  filterWeeklyRankingByGenreIds,
  filterWeeklyRankingByGenreNames,
  filterWeeklyRankingByGenreScope,
} from "@/lib/ranking/filterWeeklyByGenre";

function item(
  partial: Partial<WeeklyRankingItem> & Pick<WeeklyRankingItem, "content_id" | "rank" | "title">,
): WeeklyRankingItem {
  return {
    is_new: false,
    rank_diff: null,
    final_score: 1,
    avg_rating: 4,
    review_count: 1,
    genres: null,
    genre_ids: null,
    ...partial,
  };
}

describe("filterWeeklyRankingByGenreNames", () => {
  it("returns original order when genre names empty", () => {
    const items = [
      item({ content_id: "a", rank: 1, title: "A" }),
      item({ content_id: "b", rank: 2, title: "B" }),
    ];
    expect(filterWeeklyRankingByGenreNames(items, [])).toEqual(items);
  });

  it("keeps matching genres and renumbers rank", () => {
    const items = [
      item({ content_id: "a", rank: 1, title: "A", genres: ["人妻"] }),
      item({ content_id: "b", rank: 5, title: "B", genres: ["巨乳", "美乳"] }),
      item({ content_id: "c", rank: 8, title: "C", genres: ["巨乳"] }),
      item({ content_id: "d", rank: 9, title: "D", genres: null }),
    ];
    const filtered = filterWeeklyRankingByGenreNames(items, ["巨乳"]);
    expect(filtered.map((i) => ({ id: i.content_id, rank: i.rank }))).toEqual([
      { id: "b", rank: 1 },
      { id: "c", rank: 2 },
    ]);
  });
});

describe("filterWeeklyRankingByGenreIds", () => {
  it("prefers genre_ids and renumbers", () => {
    const items = [
      item({ content_id: "a", rank: 1, title: "A", genre_ids: [10], genres: ["人妻"] }),
      item({ content_id: "b", rank: 3, title: "B", genre_ids: [20, 30], genres: ["巨乳"] }),
      item({ content_id: "c", rank: 7, title: "C", genre_ids: [20], genres: ["別表記"] }),
    ];
    const filtered = filterWeeklyRankingByGenreIds(items, [20]);
    expect(filtered.map((i) => ({ id: i.content_id, rank: i.rank }))).toEqual([
      { id: "b", rank: 1 },
      { id: "c", rank: 2 },
    ]);
  });

  it("filterWeeklyRankingByGenreScope prefers ids over names", () => {
    const items = [
      item({
        content_id: "a",
        rank: 1,
        title: "A",
        genre_ids: [99],
        genres: ["巨乳"],
      }),
      item({
        content_id: "b",
        rank: 2,
        title: "B",
        genre_ids: [20],
        genres: ["人妻"],
      }),
    ];
    const filtered = filterWeeklyRankingByGenreScope(items, {
      genreIds: [20],
      genreNames: ["巨乳"],
    });
    expect(filtered.map((i) => i.content_id)).toEqual(["b"]);
  });
});

