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

import { GET } from "@/app/api/like/ranking/route";

describe("GET /api/like/ranking", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns primary ranking path", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({ data: [{ content_id: "abc123", title: "t", like_count: 2 }], error: null }),
    );
    const res = await GET(createGetRequest("/api/like/ranking?limit=1"));
    await expectJson(res, { status: 200, body: { items: [{ content_id: "abc123", title: "t", like_count: 2 }] } });
    expect(res.headers.get("Cache-Control")).toContain("s-maxage=60");
  });

  it("falls back to aggregation path", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: [], error: null }))
      .mockReturnValueOnce(chainable({ data: [{ content_id: "x" }, { content_id: "x" }, { content_id: "y" }], error: null }));
    const res = await GET(createGetRequest("/api/like/ranking?limit=2"));
    await expectJson(res, {
      status: 200,
      body: {
        items: [
          { content_id: "x", title: null, like_count: 2 },
          { content_id: "y", title: null, like_count: 1 },
        ],
      },
    });
    expect(res.headers.get("Cache-Control")).toContain("s-maxage=30");
  });

  it("returns 500 when primary query fails", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: null, error: { message: "primary fail" } }));
    const res = await GET(createGetRequest("/api/like/ranking"));
    await expectJson(res, { status: 500, body: { error: "primary fail" } });
  });

  it("returns 500 when fallback query fails", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: [], error: null }))
      .mockReturnValueOnce(chainable({ data: null, error: { message: "fallback fail" } }));
    const res = await GET(createGetRequest("/api/like/ranking"));
    await expectJson(res, { status: 500, body: { error: "fallback fail" } });
  });
});
