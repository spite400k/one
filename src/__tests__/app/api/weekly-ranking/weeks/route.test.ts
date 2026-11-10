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

import { GET } from "@/app/api/weekly-ranking/weeks/route";

describe("GET /api/weekly-ranking/weeks", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when params missing", async () => {
    const res = await GET(createGetRequest("/api/weekly-ranking/weeks") as unknown as never);
    await expectJson(res, { status: 400 });
  });

  it("returns formatted weeks", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: [{ year: 2026, week: 1 }], error: null }));
    const res = await GET(createGetRequest("/api/weekly-ranking/weeks?service=digital&floor=videoa&limit=1") as unknown as never);
    await expectJson(res, { status: 200, body: ["2026-w01"] });
  });

  it("returns 500 on supabase error and exception", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: null, error: { message: "db" } }));
    const res1 = await GET(createGetRequest("/api/weekly-ranking/weeks?service=digital&floor=videoa") as unknown as never);
    await expectJson(res1, { status: 500, body: { error: "fetch failed" } });

    mockFrom.mockImplementationOnce(() => {
      throw new Error("boom");
    });
    const res2 = await GET(createGetRequest("/api/weekly-ranking/weeks?service=digital&floor=videoa") as unknown as never);
    await expectJson(res2, { status: 500, body: { error: "internal error" } });
  });
});
