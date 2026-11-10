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

import { GET } from "@/app/api/weekly-ranking/route";

describe("GET /api/weekly-ranking", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when required params missing", async () => {
    const res = await GET(createGetRequest("/api/weekly-ranking?service=digital&floor=videoa") as unknown as never);
    await expectJson(res, { status: 400 });
  });

  it("returns null when latest page absent", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: null, error: null }));
    const res = await GET(createGetRequest("/api/weekly-ranking?service=digital&floor=videoa&latest=true") as unknown as never);
    await expectJson(res, { status: 200, body: null });
  });

  it("returns not found payload when page missing", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: { year: 2026, week: 2 }, error: null }))
      .mockReturnValueOnce(chainable({ data: null, error: { message: "nf" } }));
    const res = await GET(createGetRequest("/api/weekly-ranking?service=digital&floor=videoa&latest=true") as unknown as never);
    await expectJson(res, { status: 200, body: { error: "not found" } });
  });

  it("returns 500 on items error", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: { id: 1 }, error: null }))
      .mockReturnValueOnce(chainable({ data: { year: 2026, week: 2 }, error: null }))
      .mockReturnValueOnce(chainable({ data: null, error: { message: "items fail" } }));
    const res = await GET(createGetRequest("/api/weekly-ranking?service=digital&floor=videoa&latest=true") as unknown as never);
    await expectJson(res, { status: 500, body: { error: "ranking fetch failed" } });
  });

  it("returns enriched ranking items", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: { year: 2026, week: 2 }, error: null }))
      .mockReturnValueOnce(
        chainable({
          data: [
            {
              rank: 1,
              item: {
                title: "t",
                item_url: "https://www.dmm.co.jp/digital/videoa/-/detail/=/cid=abc123/",
              },
              content_id: "abc123",
            },
          ],
          error: null,
        }),
      );
    const res = await GET(createGetRequest("/api/weekly-ranking?service=digital&floor=videoa&year=2026&week=2") as unknown as never);
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.page).toEqual({ year: 2026, week: 2 });
    expect(json.items[0]).toMatchObject({
      rank: 1,
      content_id: "abc123",
      title: "t",
    });
    expect(json.items[0].affiliate_url).toContain("af_id=test-affiliate-id");
  });

  it("returns 500 on unexpected exception", async () => {
    mockFrom.mockImplementationOnce(() => {
      throw new Error("boom");
    });
    const res = await GET(createGetRequest("/api/weekly-ranking?service=digital&floor=videoa&year=2026&week=2") as unknown as never);
    await expectJson(res, { status: 500, body: { error: "internal error" } });
  });
});
