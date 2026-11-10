import { describe, expect, it } from "vitest";
import {
  buildTrendingGenres,
  computeRankDiff,
  formatGenreWeekLabel,
  pickRankingItemsForGenre,
  scoreGenreFromRankings,
  topGenresFromScores,
} from "@/lib/genre/weeklyGenreRanking";
import type { GenreBlock } from "@/types/mstGenreSort";

describe("weeklyGenreRanking", () => {
  const rankings = [
    { rank: 1, genre_ids: [10, 20], content_id: "a", title: "A", image_small_url: null, image_large_url: null, release_date: null },
    { rank: 2, genre_ids: [10], content_id: "b", title: "B", image_small_url: null, image_large_url: null, release_date: null },
    { rank: 5, genre_ids: [30], content_id: "c", title: "C", image_small_url: null, image_large_url: null, release_date: null },
  ];

  it("scores genres with rank-weighted points", () => {
    const scores = scoreGenreFromRankings(rankings);
    expect(scores.get(10)).toBe(100 + 99);
    expect(scores.get(20)).toBe(100);
    expect(scores.get(30)).toBe(96);
  });

  it("excludes ineligible genres", () => {
    const scores = scoreGenreFromRankings(rankings, (id) => id !== 20);
    expect(scores.has(20)).toBe(false);
    expect(scores.get(10)).toBe(100 + 99);
  });

  it("returns top genres by score with sort order", () => {
    const scores = scoreGenreFromRankings(rankings);
    const top = topGenresFromScores(scores, 2);
    expect(top).toEqual([
      { genre_id: 10, score: 199, sort: 1 },
      { genre_id: 20, score: 100, sort: 2 },
    ]);
  });

  it("picks ranking items for a genre by rank ascending", () => {
    const items = pickRankingItemsForGenre(10, rankings, 2);
    expect(items.map((i) => i.content_id)).toEqual(["a", "b"]);
  });

  it("formats week label", () => {
    expect(formatGenreWeekLabel(2026, 8)).toBe("2026年第08週");
  });

  it("computes rank diff as previous minus current", () => {
    expect(computeRankDiff(2, 5)).toBe(3);
    expect(computeRankDiff(5, 2)).toBe(-3);
    expect(computeRankDiff(1, null)).toBeNull();
  });

  it("builds trending genres from rank diff and new entries", () => {
    const genres: GenreBlock[] = [
      {
        genre: {
          genre_id: 1,
          genres_name: "g1",
          sort: 1,
          genre_ruby: null,
          rank_diff: 4,
          is_new: false,
        },
        items: [],
      },
      {
        genre: {
          genre_id: 2,
          genres_name: "g2",
          sort: 3,
          genre_ruby: null,
          rank_diff: 1,
          is_new: false,
        },
        items: [],
      },
      {
        genre: {
          genre_id: 3,
          genres_name: "g3",
          sort: 2,
          genre_ruby: null,
          rank_diff: null,
          is_new: true,
        },
        items: [],
      },
    ];

    const trending = buildTrendingGenres(genres);
    expect(trending.map((g) => g.genre_id)).toEqual([3, 1]);
  });
});
