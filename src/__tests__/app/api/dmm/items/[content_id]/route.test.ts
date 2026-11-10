import { beforeEach, describe, it, vi } from "vitest";
import { expectJson } from "@/__tests__/helpers/api";
import { chainable, mockFrom, mockRpc, mockStorageFrom } from "@/__tests__/helpers/supabaseRouteMock";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
    rpc: (...args: unknown[]) => mockRpc(...args),
    storage: { from: (...args: unknown[]) => mockStorageFrom(...args) },
  },
}));

import { GET } from "@/app/api/dmm/items/[content_id]/route";

describe("GET /api/dmm/items/[content_id]", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns item and parses campaign json", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({
        data: {
          content_id: "abc123",
          item_url: "https://www.dmm.co.jp/digital/videoa/-/detail/=/cid=abc123/",
          campaign: "[\"c1\"]",
        },
        error: null,
      }),
    );
    const res = await GET(new Request("https://www.fanzaportal.com"), {
      params: Promise.resolve({ content_id: "abc123" }),
    });
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.item.content_id).toBe("abc123");
    expect(json.item.campaign).toEqual(["c1"]);
    expect(json.item.affiliate_url).toContain("af_id=test-affiliate-id");
    expect(json.item.affiliate_url).toContain(encodeURIComponent(json.item.item_url));
  });

  it("returns 404 when not found", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: null, error: { message: "not found" } }));
    const res = await GET(new Request("https://www.fanzaportal.com"), {
      params: Promise.resolve({ content_id: "abc123" }),
    });
    await expectJson(res, { status: 404, body: { error: "Item not found" } });
  });

  it("returns 500 when exception thrown", async () => {
    mockFrom.mockImplementationOnce(() => {
      throw new Error("boom");
    });
    const res = await GET(new Request("https://www.fanzaportal.com"), {
      params: Promise.resolve({ content_id: "abc123" }),
    });
    await expectJson(res, { status: 500, body: { error: "Failed to fetch item" } });
  });
});
