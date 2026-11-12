import { beforeEach, describe, it, vi } from "vitest";
import { createPostRequest, expectJson } from "@/__tests__/helpers/api";
import { chainable, mockFrom, mockRpc, mockStorageFrom } from "@/__tests__/helpers/supabaseRouteMock";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
    rpc: (...args: unknown[]) => mockRpc(...args),
    storage: { from: (...args: unknown[]) => mockStorageFrom(...args) },
  },
}));

import { POST } from "@/app/api/dmm/items/route";

describe("POST /api/dmm/items", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 for invalid type", async () => {
    const res = await POST(createPostRequest("/api/dmm/items", { type: "bad" }));
    expect(res.status).toBe(400);
  });

  it("returns items with filters and lists", async () => {
    // genres view → maker/series/actress/director facets from items → items
    mockFrom
      .mockReturnValueOnce(chainable({ data: [{ genre: "g1" }], error: null }))
      .mockReturnValueOnce(chainable({ data: [{ maker: "m1" }], error: null }))
      .mockReturnValueOnce(chainable({ data: [{ series: "s1" }], error: null }))
      .mockReturnValueOnce(
        chainable({ data: [{ actress: ["act1"] }], error: null }),
      )
      .mockReturnValueOnce(
        chainable({ data: [{ director: ["dir1"] }], error: null }),
      )
      .mockReturnValueOnce(
        chainable({
          data: [
            {
              content_id: "abc123",
              item_url: "https://www.dmm.co.jp/digital/videoa/-/detail/=/cid=abc123/",
            },
          ],
          error: null,
        }),
      );
    const res = await POST(
      createPostRequest("/api/dmm/items", {
        type: "digital_videoa",
        genres: ["g1"],
        makers: ["m1"],
        series: ["s1"],
        actresses: ["a"],
        directors: ["d"],
        limit: 1,
        page: 1,
      }),
    );
    await expectJson(res, {
      status: 200,
      body: {
        items: [
          expect.objectContaining({
            content_id: "abc123",
            affiliate_url: expect.stringContaining("af_id=test-affiliate-id"),
          }),
        ],
        genres: ["g1"],
        makers: ["m1"],
        series: ["s1"],
        actresses: ["act1"],
        directors: ["dir1"],
        hasMore: true,
      },
    });
  });

  it("returns 500 on item query error", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: [], error: null }))
      .mockReturnValueOnce(chainable({ data: [], error: null }))
      .mockReturnValueOnce(chainable({ data: [], error: null }))
      .mockReturnValueOnce(chainable({ data: [], error: null }))
      .mockReturnValueOnce(chainable({ data: [], error: null }))
      .mockReturnValueOnce(chainable({ data: null, error: { message: "db fail" } }));
    const res = await POST(createPostRequest("/api/dmm/items", { type: "digital_videoa" }));
    await expectJson(res, { status: 500 });
  });
});
