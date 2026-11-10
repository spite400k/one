import { beforeEach, describe, expect, it, vi } from "vitest";
import { chainable, mockFrom } from "@/__tests__/helpers/supabaseRouteMock";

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
      await fetchRecentWeeklyRankForProduct("c1", "digital", "videoa"),
    ).toBeNull();
  });

  it("returns weekly rank info for recent rows", async () => {
    chainable({
      data: {
        rank: 3,
        year: 2026,
        week: 33,
        rank_diff: 2,
        is_new: false,
      },
      error: null,
    });

    const rank = await fetchRecentWeeklyRankForProduct("c1", "digital", "videoa");
    expect(rank).toMatchObject({
      rank: 3,
      weekSlug: "2026-w33",
      floorLabel: "動画(AV)",
      portalRankLabel: expect.stringContaining("動画(AV) 週間ランキング 3位"),
    });
    expect(rank?.weeklyHref).toBe("/ranking/videoa/weekly/2026-w33");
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
