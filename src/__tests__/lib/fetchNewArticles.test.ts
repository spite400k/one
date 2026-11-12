import { beforeEach, describe, expect, it, vi } from "vitest";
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

import {
  fetchNewArticles,
  fetchNewDailyCounts,
} from "@/lib/fetchNewArticles";

describe("fetchNewArticles site scope", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("applies defaultGenreNames overlaps and enabled floors", async () => {
    const q = chainable({
      data: [
        {
          content_id: "abc123",
          item_url: "https://www.dmm.co.jp/digital/videoa/-/detail/=/cid=abc123/",
        },
      ],
      error: null,
    });
    mockFrom.mockReturnValueOnce(q);

    const items = await fetchNewArticles({ page: 1, limit: 5 });
    expect(items[0].content_id).toBe("abc123");
    expect(items[0].affiliate_url).toContain("af_id=test-affiliate-id");
    expect((q.overlaps as ReturnType<typeof vi.fn>).mock.calls).toEqual([
      ["genres", ["巨乳"]],
    ]);
    expect((q.in as ReturnType<typeof vi.fn>).mock.calls).toEqual([
      ["floor", ["videoa"]],
    ]);
  });

  it("returns empty for category outside site floors", async () => {
    const items = await fetchNewArticles({ category: "comic" });
    expect(items).toEqual([]);
    expect(mockFrom).not.toHaveBeenCalled();
  });

  it("throws on supabase error", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({ data: null, error: { message: "db fail" } }),
    );
    await expect(fetchNewArticles()).rejects.toThrow("db fail");
  });
});

describe("fetchNewDailyCounts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("aggregates JST dates with genre and floor filters", async () => {
    const q = chainable({
      data: [
        { created_at: "2026-01-01T15:00:00+00:00" }, // JST 2026-01-02
        { created_at: "2026-01-01T14:59:00+00:00" }, // JST 2026-01-01
        { created_at: "2026-01-01T00:00:00+09:00" },
      ],
      error: null,
    });
    mockFrom.mockReturnValueOnce(q);

    const counts = await fetchNewDailyCounts();
    expect((q.overlaps as ReturnType<typeof vi.fn>).mock.calls).toEqual([
      ["genres", ["巨乳"]],
    ]);
    expect((q.in as ReturnType<typeof vi.fn>).mock.calls).toEqual([
      ["floor", ["videoa"]],
    ]);
    expect(counts).toEqual([
      { date: "2026-01-02", period: "2026-01", count: 1 },
      { date: "2026-01-01", period: "2026-01", count: 2 },
    ]);
  });
});
