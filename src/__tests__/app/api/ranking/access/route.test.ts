import { beforeEach, describe, it, vi } from "vitest";
import { createGetRequest, expectJson } from "@/__tests__/helpers/api";
import { mockFrom, mockRpc, mockStorageFrom } from "@/__tests__/helpers/supabaseRouteMock";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
    rpc: (...args: unknown[]) => mockRpc(...args),
    storage: { from: (...args: unknown[]) => mockStorageFrom(...args) },
  },
}));

import { GET } from "@/app/api/ranking/access/route";

describe("GET /api/ranking/access", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns ranking items with replaced affiliate url", async () => {
    mockRpc.mockResolvedValueOnce({
      data: [
        {
          content_id: "abc123",
          affiliate_url: "https://al.fanza.co.jp/?lurl=x&af_id=old-id",
        },
      ],
      error: null,
    });
    const res = await GET(createGetRequest("/api/ranking/access?days=3&limit=5"));
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.items[0].content_id).toBe("abc123");
    expect(json.items[0].affiliate_url).toBe(
      "https://al.fanza.co.jp/?lurl=x&af_id=test-affiliate-id",
    );
  });

  it("returns 500 on rpc error", async () => {
    mockRpc.mockResolvedValueOnce({ data: null, error: { message: "rpc fail" } });
    const res = await GET(createGetRequest("/api/ranking/access"));
    await expectJson(res, { status: 500, body: { error: "rpc fail" } });
  });
});
