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

import { GET } from "@/app/api/new/route";

describe("GET /api/new", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns paginated items with site affiliate url and genre filter", async () => {
    const q = chainable({
      data: [
        {
          content_id: "abc123",
          item_url: "https://www.dmm.co.jp/digital/videoa/-/detail/=/cid=abc123/",
        },
      ],
      error: null,
    });
    mockFrom.mockReturnValueOnce(q);
    const res = await GET(createGetRequest("/api/new?page=2&limit=3"));
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json[0].content_id).toBe("abc123");
    expect(json[0].affiliate_url).toContain("af_id=test-affiliate-id");
    expect((q.overlaps as ReturnType<typeof vi.fn>).mock.calls).toEqual([
      ["genres", ["巨乳"]],
    ]);
  });

  it("applies day period filter", async () => {
    const q = chainable({ data: [], error: null });
    mockFrom.mockReturnValueOnce(q);
    await GET(createGetRequest("/api/new?period=2025-11-03"));
    expect((q.gte as ReturnType<typeof vi.fn>).mock.calls[0][0]).toBe(
      "created_at",
    );
    expect((q.lt as ReturnType<typeof vi.fn>).mock.calls[0][1]).toContain(
      "23:59:59",
    );
  });

  it("applies month filter and category", async () => {
    const q = chainable({ data: [], error: null });
    mockFrom.mockReturnValueOnce(q);
    await GET(createGetRequest("/api/new?period=2025-12&category=videoa"));
    expect(
      (q.eq as ReturnType<typeof vi.fn>).mock.calls.some(
        (args) => args[0] === "floor" && args[1] === "videoa",
      ),
    ).toBe(true);
  });

  it("returns 500 on supabase error", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({ data: null, error: { message: "db fail" } }),
    );
    const res = await GET(createGetRequest("/api/new"));
    await expectJson(res, { status: 500, body: { error: "db fail" } });
  });
});
