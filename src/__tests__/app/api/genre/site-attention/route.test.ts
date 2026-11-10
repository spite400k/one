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

import { GET } from "@/app/api/genre/site-attention/route";

describe("GET /api/genre/site-attention", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 for invalid category", async () => {
    const res = await GET(
      createGetRequest("/api/genre/site-attention?category=bad") as unknown as never
    );
    await expectJson(res, { status: 400, body: { error: "Invalid category" } });
  });

  it("returns site attention genres from access data", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: [], error: null }))
      .mockReturnValueOnce(
        chainable({
          data: [
            {
              content_id: "a",
              title: "t1",
              image_small_url: null,
              image_large_url: null,
              release_date: null,
              genre_ids: [1],
            },
          ],
          error: null,
        })
      )
      .mockReturnValueOnce(
        chainable({
          data: [{ genre_id: 1, genres_name: "g1", genre_ruby: "g1" }],
          error: null,
        })
      );

    mockRpc
      .mockResolvedValueOnce({
        data: [{ genre_id: 1, access_count: 42 }],
        error: null,
      })
      .mockResolvedValueOnce({
        data: [{ content_id: "a", count: 10 }],
        error: null,
      });

    const res = await GET(
      createGetRequest("/api/genre/site-attention?category=ebook_comic") as unknown as never
    );
    const parsed = await expectJson(res, { status: 200 });
    const body = parsed.json as {
      days: number;
      genres: Array<{ genre_id: number; access_count: number; items: unknown[] }>;
    };

    expect(body.days).toBe(7);
    expect(body.genres[0].genre_id).toBe(1);
    expect(body.genres[0].access_count).toBe(42);
    expect(body.genres[0].items).toHaveLength(1);
  });

  it("returns empty genres when no access data", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: [], error: null }));
    mockRpc.mockResolvedValueOnce({ data: [], error: null });

    const res = await GET(
      createGetRequest("/api/genre/site-attention?category=ebook_comic") as unknown as never
    );
    const parsed = await expectJson(res, { status: 200 });
    const body = parsed.json as { genres: unknown[] };
    expect(body.genres).toEqual([]);
  });
});
