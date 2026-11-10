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

import { GET } from "@/app/api/new/daily-counts/route";

describe("GET /api/new/daily-counts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns counts", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: [{ period: "day", date: "2026-01-01", count: 2 }], error: null }));
    const res = await GET();
    await expectJson(res, { status: 200, body: [{ period: "day", date: "2026-01-01", count: 2 }] });
  });

  it("returns 500 on error", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: null, error: { message: "oops" } }));
    const res = await GET();
    await expectJson(res, { status: 500, body: { error: "oops" } });
  });
});
