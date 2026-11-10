import { beforeEach, describe, expect, it, vi } from "vitest";
import { chainable, mockFrom } from "@/__tests__/helpers/supabaseRouteMock";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
  },
}));

import {
  bestRankFromHistory,
  fetchBatchRankingHistory,
} from "@/lib/ranking/rankingHistory";

describe("fetchBatchRankingHistory", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns empty object for no content ids", async () => {
    expect(await fetchBatchRankingHistory([])).toEqual({});
    expect(mockFrom).not.toHaveBeenCalled();
  });

  it("fetches and groups ranking rows", async () => {
    chainable({
      data: [
        { content_id: "a", year: 2026, week: 10, rank: 3 },
        { content_id: "a", year: 2026, week: 9, rank: 5 },
      ],
      error: null,
    });

    const result = await fetchBatchRankingHistory(["a"], 2);
    expect(result.a.map((e) => e.rank)).toEqual([5, 3]);
  });

  it("throws when supabase returns an error", async () => {
    chainable({ data: null, error: { message: "db error" } });
    await expect(fetchBatchRankingHistory(["a"])).rejects.toThrow("db error");
  });
});

describe("bestRankFromHistory", () => {
  it("returns null for empty history", () => {
    expect(bestRankFromHistory([])).toBeNull();
  });

  it("returns minimum rank", () => {
    expect(
      bestRankFromHistory([
        { content_id: "a", year: 2026, week: 8, rank: 8 },
        { content_id: "a", year: 2026, week: 9, rank: 3 },
      ]),
    ).toBe(3);
  });
});
