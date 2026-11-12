import { beforeEach, describe, expect, it, vi } from "vitest";
import { expectJson } from "@/__tests__/helpers/api";
import {
  chainable,
  mockFrom,
  mockRpc,
  mockStorageFrom,
} from "@/__tests__/helpers/supabaseRouteMock";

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

  it("returns genre-scoped counts", async () => {
    const q = chainable({
      data: [
        { created_at: "2026-01-01T12:00:00+09:00" },
        { created_at: "2026-01-01T18:00:00+09:00" },
      ],
      error: null,
    });
    mockFrom.mockReturnValueOnce(q);
    const res = await GET();
    await expectJson(res, {
      status: 200,
      body: [{ date: "2026-01-01", period: "2026-01", count: 2 }],
    });
    expect(mockFrom).toHaveBeenCalledWith("vw_posted_dmm_items");
    expect((q.overlaps as ReturnType<typeof vi.fn>).mock.calls).toEqual([
      ["genres", ["巨乳"]],
    ]);
  });

  it("returns 500 on error", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({ data: null, error: { message: "oops" } }),
    );
    const res = await GET();
    await expectJson(res, { status: 500, body: { error: "oops" } });
  });
});
