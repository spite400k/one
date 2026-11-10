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

import { GET } from "@/app/api/like/count/route";

describe("GET /api/like/count", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 400 for invalid content_id", async () => {
    const res = await GET(createGetRequest("/api/like/count?content_id=__"));
    await expectJson(res, { status: 400, body: { error: "content_id required" } });
  });

  it("returns count", async () => {
    mockFrom.mockReturnValueOnce(chainable({ count: 8, error: null }));
    const res = await GET(createGetRequest("/api/like/count?content_id=abc123"));
    await expectJson(res, { status: 200, body: { count: 8 } });
  });
});
