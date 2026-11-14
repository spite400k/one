import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { chainable, mockFrom, mockRpc, mockStorageFrom } from "@/__tests__/helpers/supabaseRouteMock";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
    rpc: (...args: unknown[]) => mockRpc(...args),
    storage: { from: (...args: unknown[]) => mockStorageFrom(...args) },
  },
}));

import {
  buildItemListJsonLd,
  getLatestWeekRanking,
  getWeekList,
  getWeeklyRankingByDate,
  parseDate,
} from "@/lib/ranking";
import { getSiteUrl } from "@/lib/siteUrl";

describe("ranking", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.restoreAllMocks());

  it("parseDate parses year-week formats", () => {
    expect(parseDate("2024-w3")).toEqual({ year: "2024", week: "03" });
    expect(parseDate("2024-12")).toEqual({ year: "2024", week: "12" });
    expect(parseDate("invalid")).toBeNull();
  });

  it("getLatestWeekRanking returns data or null", async () => {
    mockFrom
      .mockReturnValueOnce(
        chainable({ data: { year: 2024, week: 1, prevDate: null, nextDate: null }, error: null }),
      )
      .mockReturnValueOnce(
        chainable({ data: [], error: null }),
      );
    const data = await getLatestWeekRanking("digital", "videoa");
    expect(data?.items).toEqual([]);

    mockFrom.mockReturnValueOnce(
      chainable({ data: null, error: { message: "db" } }),
    );
    expect(await getLatestWeekRanking("digital", "videoa")).toBeNull();
  });

  it("getWeeklyRankingByDate returns null for invalid date", async () => {
    expect(await getWeeklyRankingByDate("digital", "videoa", "bad")).toBeNull();
  });

  it("getWeeklyRankingByDate returns null when page missing", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({ data: null, error: { message: "nf" } }),
    );
    expect(await getWeeklyRankingByDate("digital", "videoa", "2024-w1")).toBeNull();
  });

  it("getWeeklyRankingByDate returns ranking for parsed date", async () => {
    mockFrom
      .mockReturnValueOnce(
        chainable({
          data: { year: 2024, week: 1, prevDate: null, nextDate: null },
          error: null,
        }),
      )
      .mockReturnValueOnce(chainable({ data: [], error: null }));
    const data = await getWeeklyRankingByDate("digital", "videoa", "2024-w1");
    expect(data?.items).toEqual([]);
    expect(data?.page.year).toBe(2024);
  });

  it("getWeekList returns list or empty array", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({ data: [{ year: 2024, week: 1 }], error: null }),
    );
    expect(await getWeekList("digital", "videoa")).toEqual(["2024-w01"]);

    mockFrom.mockReturnValueOnce(
      chainable({ data: null, error: { message: "db" } }),
    );
    expect(await getWeekList("digital", "videoa")).toEqual([]);
  });

  it("buildItemListJsonLd builds schema", () => {
    const jsonLd = buildItemListJsonLd(
      [
        {
          content_id: "a",
          rank: 1,
          title: "T",
          is_new: false,
          rank_diff: null,
          final_score: 1,
          avg_rating: 4,
          review_count: 10,
        },
      ],
      "Weekly",
      "digital",
      "videoa",
      "2024",
      "01",
    );
    expect(jsonLd["@type"]).toBe("ItemList");
    expect(jsonLd.numberOfItems).toBe(1);
    expect(jsonLd.itemListElement[0].position).toBe(1);
    expect(jsonLd.itemListElement[0].url).toBe(
      `${getSiteUrl()}/ranking/videoa/weekly/2024-w01#rank-1`,
    );
  });
});
