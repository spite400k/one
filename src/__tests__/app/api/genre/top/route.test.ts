import { beforeEach, describe, expect, it, vi } from "vitest";
import { createGetRequest, expectJson } from "@/__tests__/helpers/api";
import { chainable, mockFrom, mockRpc, mockStorageFrom } from "@/__tests__/helpers/supabaseRouteMock";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
    rpc: (...args: unknown[]) => mockRpc(...args),
    storage: { from: (...args: unknown[]) => mockStorageFrom(...args) },
  },
}));

import { GET } from "@/app/api/genre/top/route";

function mockStoredMissThenComputedWeekly() {
  mockFrom
    .mockReturnValueOnce(chainable({ data: null, error: null }))
    .mockReturnValueOnce(chainable({ data: { year: 2026, week: 8 }, error: null }))
    .mockReturnValueOnce(
      chainable({
        data: [
          {
            rank: 1,
            content_id: "a",
            item: {
              title: "t1",
              image_small_url: null,
              image_large_url: null,
              release_date: null,
              genre_ids: [1],
            },
          },
          {
            rank: 3,
            content_id: "b",
            item: {
              title: "t2",
              image_small_url: null,
              image_large_url: null,
              release_date: null,
              genre_ids: [2],
            },
          },
        ],
        error: null,
      }),
    )
    .mockReturnValueOnce(
      chainable({
        data: [
          { genre_id: 1, genres_name: "g1", sort: 1, genre_ruby: "g1" },
          { genre_id: 2, genres_name: "g2", sort: 2, genre_ruby: "g2" },
        ],
        error: null,
      }),
    )
    .mockReturnValueOnce(chainable({ data: [{ year: 2026, week: 8 }], error: null }))
    .mockReturnValueOnce(
      chainable({ data: { prevDate: null, nextDate: "2026-w09" }, error: null })
    );
}

describe("GET /api/genre/top", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 for invalid category", async () => {
    const res = await GET(createGetRequest("/api/genre/top?category=bad") as unknown as never);
    await expectJson(res, { status: 400, body: { error: "Invalid category" } });
  });

  it("returns weekly ranking based result when data exists", async () => {
    mockStoredMissThenComputedWeekly();

    const res = await GET(createGetRequest("/api/genre/top?category=ebook_comic") as unknown as never);
    const parsed = await expectJson(res, { status: 200 });
    const body = parsed.json as {
      source: string;
      week: { year: number; week: number };
      genres: Array<{ genre: { genre_id: number; sort: number }; items: unknown[] }>;
      trending?: unknown[];
    };

    expect(body.source).toBe("weekly_ranking");
    expect(body.week).toEqual({ year: 2026, week: 8 });
    expect(body.genres[0].genre.genre_id).toBe(1);
    expect(body.genres[0].items).toHaveLength(1);
    expect(body.genres[1].genre.genre_id).toBe(2);
  });

  it("returns stored weekly result when table has data", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: { year: 2026, week: 8 }, error: null }))
      .mockReturnValueOnce(
        chainable({
          data: [
            {
              genre_id: 1,
              sort: 1,
              score: 100,
              prev_sort: 3,
              rank_diff: 4,
              is_new: false,
              genres_name: "g1",
              genre_ruby: "g1",
              items_json: [
                {
                  content_id: "a",
                  title: "t1",
                  image_small_url: "",
                  image_large_url: "",
                  release_date: "",
                  genre_ids: [1],
                },
              ],
            },
          ],
          error: null,
        }),
      )
      .mockReturnValueOnce(
        chainable({ data: { prevDate: "2026-w07", nextDate: null }, error: null })
      );

    const res = await GET(createGetRequest("/api/genre/top?category=ebook_comic") as unknown as never);
    const parsed = await expectJson(res, { status: 200 });
    const body = parsed.json as {
      source: string;
      genres: Array<{ genre: { rank_diff: number } }>;
      trending?: Array<{ genre_id: number }>;
    };

    expect(body.source).toBe("weekly_ranking");
    expect(body.genres[0].genre.rank_diff).toBe(4);
    expect(body.trending?.[0]?.genre_id).toBe(1);
  });

  it("falls back to manual sort when weekly page is missing", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: null, error: null }))
      .mockReturnValueOnce(chainable({ data: null, error: null }))
      .mockReturnValueOnce(
        chainable({
          data: [{ genre_id: 1, genres_name: "g", sort: 1, genre_ruby: "g" }],
          error: null,
        }),
      )
      .mockReturnValueOnce(
        chainable({
          data: [
            {
              content_id: "a",
              genre_ids: [1],
              title: "t1",
              image_small_url: null,
              image_large_url: null,
              release_date: null,
            },
          ],
          error: null,
        }),
      );

    const res = await GET(createGetRequest("/api/genre/top?category=ebook_comic") as unknown as never);
    const parsed = await expectJson(res, { status: 200 });
    const body = parsed.json as { source: string; week: null; genres: unknown[] };

    expect(body.source).toBe("manual");
    expect(body.week).toBeNull();
    expect(body.genres).toHaveLength(1);
  });

  it("skips duplicated content ids across genres in manual fallback", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: null, error: null }))
      .mockReturnValueOnce(chainable({ data: null, error: null }))
      .mockReturnValueOnce(
        chainable({
          data: [
            { genre_id: 1, genres_name: "g1", sort: 1, genre_ruby: "g1" },
            { genre_id: 2, genres_name: "g2", sort: 2, genre_ruby: "g2" },
          ],
          error: null,
        }),
      )
      .mockReturnValueOnce(
        chainable({
          data: [
            { content_id: "dup", genre_ids: [1, 2], title: "t", image_small_url: null, image_large_url: null, release_date: null },
            { content_id: "u2", genre_ids: [2], title: "t2", image_small_url: null, image_large_url: null, release_date: null },
          ],
          error: null,
        }),
      );

    const res = await GET(createGetRequest("/api/genre/top?category=ebook_comic") as unknown as never);
    const parsed = await expectJson(res, { status: 200 });
    const body = parsed.json as { genres: Array<{ items: Array<{ content_id: string }> }> };
    expect(body.genres[1].items.map((i) => i.content_id)).toEqual(["u2"]);
  });

  it("returns 500 when manual fallback has no genres", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: null, error: null }))
      .mockReturnValueOnce(chainable({ data: null, error: null }))
      .mockReturnValueOnce(chainable({ data: [], error: null }));

    const res = await GET(createGetRequest("/api/genre/top?category=ebook_comic") as unknown as never);
    await expectJson(res, { status: 500, body: { error: "Internal Server Error" } });
  });

  it("caps each genre to 6 items in manual fallback", async () => {
    const many = Array.from({ length: 8 }).map((_, i) => ({
      content_id: `c${i}`,
      genre_ids: [1],
      title: `t${i}`,
      image_small_url: null,
      image_large_url: null,
      release_date: null,
    }));

    mockFrom
      .mockReturnValueOnce(chainable({ data: null, error: null }))
      .mockReturnValueOnce(chainable({ data: null, error: null }))
      .mockReturnValueOnce(
        chainable({
          data: [{ genre_id: 1, genres_name: "g1", sort: 1, genre_ruby: "g1" }],
          error: null,
        }),
      )
      .mockReturnValueOnce(chainable({ data: many, error: null }));

    const res = await GET(createGetRequest("/api/genre/top?category=ebook_comic") as unknown as never);
    const parsed = await expectJson(res, { status: 200 });
    const body = parsed.json as { genres: Array<{ items: unknown[] }> };
    expect(body.genres[0].items).toHaveLength(6);
  });
});
