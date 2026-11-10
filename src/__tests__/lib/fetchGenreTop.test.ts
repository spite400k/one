import { describe, expect, it } from "vitest";
import { normalizeGenreTopResponse } from "@/lib/fetchGenreTop";
import type { GenreBlock } from "@/types/mstGenreSort";

describe("normalizeGenreTopResponse", () => {
  it("wraps legacy array responses", () => {
    const blocks = [
      {
        genre: { genre_id: 1, genres_name: "g", sort: 1, genre_ruby: null },
        items: [],
      },
    ] as GenreBlock[];

    const result = normalizeGenreTopResponse(blocks);
    expect(result.source).toBe("manual");
    expect(result.genres).toEqual(blocks);
  });

  it("defaults missing genres to empty array", () => {
    const result = normalizeGenreTopResponse({
      week: { year: 2026, week: 8 },
      source: "weekly_ranking",
    });

    expect(result.genres).toEqual([]);
  });

  it("does not confuse site-attention payload with genre top", () => {
    const result = normalizeGenreTopResponse({
      days: 7,
      genres: [{ genre_id: 1, genres_name: "g", sort: 1, access_count: 1, genre_ruby: null, items: [] }],
    });

    expect(result.source).toBe("manual");
    expect(result.genres).toEqual([]);
    expect(result.week).toBeNull();
  });
});
