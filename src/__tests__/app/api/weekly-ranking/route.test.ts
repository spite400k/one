import { beforeEach, describe, expect, it, vi } from "vitest";
import { createGetRequest, expectJson } from "@/__tests__/helpers/api";
import {
  chainable,
  mockFrom,
  mockRpc,
  mockStorageFrom,
} from "@/__tests__/helpers/supabaseRouteMock";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
    rpc: (...args: unknown[]) => mockRpc(...args),
    storage: { from: (...args: unknown[]) => mockStorageFrom(...args) },
  },
}));

vi.mock("@/lib/ranking/siteRankingScope", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/ranking/siteRankingScope")>();
  return {
    ...actual,
    getRankingGenreNames: vi.fn(() => ["巨乳"]),
    shouldFilterRankingByGenre: vi.fn(() => true),
  };
});

import { GET } from "@/app/api/weekly-ranking/route";

describe("GET /api/weekly-ranking", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when required params missing", async () => {
    const res = await GET(
      createGetRequest(
        "/api/weekly-ranking?service=digital&floor=videoa",
      ) as unknown as never,
    );
    await expectJson(res, { status: 400 });
  });

  it("returns null when latest page absent", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: null, error: null }));
    const res = await GET(
      createGetRequest(
        "/api/weekly-ranking?service=digital&floor=videoa&latest=true",
      ) as unknown as never,
    );
    await expectJson(res, { status: 200, body: null });
  });

  it("returns not found payload when page missing", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({ data: null, error: { message: "nf" } }),
    );
    const res = await GET(
      createGetRequest(
        "/api/weekly-ranking?service=digital&floor=videoa&year=2026&week=2",
      ) as unknown as never,
    );
    await expectJson(res, { status: 200, body: { error: "not found" } });
  });

  it("returns 500 on items error", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: { year: 2026, week: 2 }, error: null }))
      .mockReturnValueOnce(
        chainable({ data: null, error: { message: "items fail" } }),
      );
    const res = await GET(
      createGetRequest(
        "/api/weekly-ranking?service=digital&floor=videoa&latest=true",
      ) as unknown as never,
    );
    await expectJson(res, { status: 500, body: { error: "ranking fetch failed" } });
  });

  it("returns genre-filtered and renumbered ranking items", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: { year: 2026, week: 2 }, error: null }))
      .mockReturnValueOnce(
        chainable({
          data: [
            {
              rank: 2,
              content_id: "keep",
              item: {
                title: "巨乳作",
                genres: ["巨乳"],
                item_url:
                  "https://www.dmm.co.jp/digital/videoa/-/detail/=/cid=keep/",
              },
            },
            {
              rank: 1,
              content_id: "drop",
              item: {
                title: "別作",
                genres: ["人妻"],
                item_url:
                  "https://www.dmm.co.jp/digital/videoa/-/detail/=/cid=drop/",
              },
            },
          ],
          error: null,
        }),
      );
    const res = await GET(
      createGetRequest(
        "/api/weekly-ranking?service=digital&floor=videoa&year=2026&week=2",
      ) as unknown as never,
    );
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.page).toEqual({ year: 2026, week: 2 });
    expect(json.items).toHaveLength(1);
    expect(json.items[0]).toMatchObject({
      rank: 1,
      content_id: "keep",
      title: "巨乳作",
    });
    expect(json.items[0].affiliate_url).toContain("af_id=test-affiliate-id");
  });

  it("returns 500 on unexpected exception", async () => {
    mockFrom.mockImplementationOnce(() => {
      throw new Error("boom");
    });
    const res = await GET(
      createGetRequest(
        "/api/weekly-ranking?service=digital&floor=videoa&year=2026&week=2",
      ) as unknown as never,
    );
    await expectJson(res, { status: 500, body: { error: "internal error" } });
  });
});
