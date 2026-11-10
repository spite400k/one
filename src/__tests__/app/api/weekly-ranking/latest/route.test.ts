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

import { GET } from "@/app/api/weekly-ranking/latest/route";

describe("GET /api/weekly-ranking/latest", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when missing params", async () => {
    const res = await GET(createGetRequest("/api/weekly-ranking/latest") as unknown as never);
    await expectJson(res, { status: 400 });
  });

  it("returns 500 when page fetch fails", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: null, error: { message: "db" } }));
    const res = await GET(createGetRequest("/api/weekly-ranking/latest?service=digital&floor=videoa") as unknown as never);
    await expectJson(res, { status: 500, body: { error: "page fetch failed", detail: { message: "db" } } });
  });

  it("returns 404 when no page", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: null, error: null }));
    const res = await GET(createGetRequest("/api/weekly-ranking/latest?service=digital&floor=videoa") as unknown as never);
    await expectJson(res, { status: 404, body: { error: "no ranking data found" } });
  });

  it("returns 500 on items error", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: { year: 2026, week: 1 }, error: null }))
      .mockReturnValueOnce(chainable({ data: null, error: { message: "items" } }));
    const res = await GET(createGetRequest("/api/weekly-ranking/latest?service=digital&floor=videoa") as unknown as never);
    await expectJson(res, { status: 500, body: { error: "ranking fetch failed" } });
  });

  it("returns page and items", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: { year: 2026, week: 1 }, error: null }))
      .mockReturnValueOnce(chainable({ data: [{ rank: 1, item: { title: "t" } }], error: null }));
    const res = await GET(createGetRequest("/api/weekly-ranking/latest?service=digital&floor=videoa") as unknown as never);
    await expectJson(res, { status: 200 });
  });

  it("returns 500 on unexpected exception", async () => {
    mockFrom.mockImplementationOnce(() => {
      throw new Error("boom");
    });
    const res = await GET(createGetRequest("/api/weekly-ranking/latest?service=digital&floor=videoa") as unknown as never);
    await expectJson(res, { status: 500, body: { error: "internal error" } });
  });
});
