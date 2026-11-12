import { beforeEach, describe, expect, it, vi } from "vitest";
import { chainable, mockFrom } from "@/__tests__/helpers/supabaseRouteMock";
import { isoYearWeek } from "@/lib/seo/isoWeek";
import { toWeeklySlug } from "@/lib/ranking/weeklyNav";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
  },
}));

import {
  appendWeeklyRankToMetaDescription,
  fetchRecentWeeklyRankForProduct,
} from "@/lib/ranking/productWeeklyRank";

describe("productWeeklyRank", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns null when no ranking row exists", async () => {
    chainable({ data: null, error: null });
    expect(
      await fetchRecentWeeklyRankForProduct("missing-id", "digital", "videoa"),
    ).toBeNull();
  });

  it("returns weekly rank info for recent rows", async () => {
    const current = isoYearWeek(new Date());
    const weekSlug = toWeeklySlug(current.year, current.week);
    chainable({
      data: {
        rank: 3,
        year: current.year,
        week: current.week,
        rank_diff: 2,
        is_new: false,
      },
      error: null,
    });

    const rank = await fetchRecentWeeklyRankForProduct(
      "ranked-id",
      "digital",
      "videoa",
    );
    expect(rank).toMatchObject({
      rank: 3,
      weekSlug,
      floorLabel: "動画(AV)",
      portalRankLabel: expect.stringContaining("動画(AV) 週間ランキング 3位"),
    });
    expect(rank?.weeklyHref).toBe(`/ranking/videoa/weekly/${weekSlug}`);
  });

  it("appends rank suffix to meta description for top 10", () => {
    expect(
      appendWeeklyRankToMetaDescription("説明文。", {
        rank: 5,
        floorLabel: "動画(AV)",
      } as never),
    ).toContain("動画(AV)週間ランキング5位");
  });

  it("does not append rank suffix outside top 10", () => {
    const desc = "説明文。";
    expect(
      appendWeeklyRankToMetaDescription(desc, {
        rank: 11,
        floorLabel: "動画(AV)",
      } as never),
    ).toBe(desc);
  });

  it("returns null for excluded photo floor without querying", async () => {
    const rank = await fetchRecentWeeklyRankForProduct("c1", "ebook", "photo");
    expect(rank).toBeNull();
    expect(mockFrom).not.toHaveBeenCalled();
  });
});
