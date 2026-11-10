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

import { GET } from "@/app/api/ranking-history/[contentId]/route";

describe("GET /api/ranking-history/[contentId]", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns history list", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: [{ year: 2026, week: 1 }], error: null }));
    const req = createGetRequest("/api/ranking-history/abc123?limit=3") as unknown as Request & { nextUrl: URL };
    (req as { nextUrl: URL }).nextUrl = new URL("https://www.fanzaportal.com/api/ranking-history/abc123?limit=3");
    const res = await GET(req, { params: Promise.resolve({ contentId: "abc123" }) });
    await expectJson(res, { status: 200, body: [{ year: 2026, week: 1 }] });
  });

  it("returns 500 on query error", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: null, error: { message: "db fail" } }));
    const req = createGetRequest("/api/ranking-history/abc123") as unknown as Request & { nextUrl: URL };
    (req as { nextUrl: URL }).nextUrl = new URL("https://www.fanzaportal.com/api/ranking-history/abc123");
    const res = await GET(req, { params: Promise.resolve({ contentId: "abc123" }) });
    await expectJson(res, { status: 500, body: { error: "fetch failed" } });
  });
});
