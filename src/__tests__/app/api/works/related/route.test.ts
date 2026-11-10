import { beforeEach, describe, it, vi } from "vitest";
import { createGetRequest, expectJson } from "@/__tests__/helpers/api";
import { chainable, mockFrom, mockRpc, mockStorageFrom } from "@/__tests__/helpers/supabaseRouteMock";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
    rpc: (...args: unknown[]) => mockRpc(...args),
    storage: { from: (...args: unknown[]) => mockStorageFrom(...args) },
  },
}));

import { GET } from "@/app/api/works/related/route";

describe("GET /api/works/related", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when params missing", async () => {
    const res = await GET(createGetRequest("/api/works/related"));
    await expectJson(res, { status: 400, body: { error: "Missing query parameters" } });
  });

  it("supports all type filters", async () => {
    const types = ["actress", "series", "genre", "maker", "label"] as const;
    for (const t of types) {
      mockFrom.mockReturnValueOnce(chainable({ data: [{ id: 1 }], error: null }));
      const res = await GET(createGetRequest(`/api/works/related?type=${t}&value=v&excludeId=e`));
      await expectJson(res, { status: 200, body: { data: [{ id: 1 }] } });
    }
  });

  it("returns 500 on supabase error", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: null, error: { message: "db fail" } }));
    const res = await GET(createGetRequest("/api/works/related?type=series&value=x"));
    await expectJson(res, { status: 500, body: { error: "db fail" } });
  });
});
