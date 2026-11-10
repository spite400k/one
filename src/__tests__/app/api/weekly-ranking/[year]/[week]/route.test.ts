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

import { GET } from "@/app/api/weekly-ranking/[year]/[week]/route";

describe("GET /api/weekly-ranking/[year]/[week]", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when service/floor missing", async () => {
    const res = await GET(createGetRequest("/api/weekly-ranking/2026/01") as unknown as never, {
      params: Promise.resolve({ year: "2026", week: "1" }),
    });
    await expectJson(res, { status: 400 });
  });

  it("returns 404 when page missing", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: null, error: { message: "nf" } }));
    const res = await GET(createGetRequest("/api/weekly-ranking/2026/01?service=digital&floor=videoa") as unknown as never, {
      params: Promise.resolve({ year: "2026", week: "1" }),
    });
    await expectJson(res, { status: 404, body: { error: "not found" } });
  });

  it("returns 500 when item query fails", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: { year: 2026, week: 1 }, error: null }))
      .mockReturnValueOnce(chainable({ data: null, error: { message: "item fail" } }));
    const res = await GET(createGetRequest("/api/weekly-ranking/2026/01?service=digital&floor=videoa") as unknown as never, {
      params: Promise.resolve({ year: "2026", week: "1" }),
    });
    await expectJson(res, { status: 500, body: { error: "ranking fetch failed" } });
  });

  it("returns enriched payload", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: { year: 2026, week: 1 }, error: null }))
      .mockReturnValueOnce(chainable({ data: [{ rank: 1, item: { title: "t" } }], error: null }));
    const res = await GET(createGetRequest("/api/weekly-ranking/2026/01?service=digital&floor=videoa") as unknown as never, {
      params: Promise.resolve({ year: "2026", week: "1" }),
    });
    await expectJson(res, { status: 200 });
  });

  it("returns 500 on unexpected exception", async () => {
    mockFrom.mockImplementationOnce(() => {
      throw new Error("boom");
    });
    const res = await GET(createGetRequest("/api/weekly-ranking/2026/01?service=digital&floor=videoa") as unknown as never, {
      params: Promise.resolve({ year: "2026", week: "1" }),
    });
    await expectJson(res, { status: 500, body: { error: "internal error" } });
  });
});
