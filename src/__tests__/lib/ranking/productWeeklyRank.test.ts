import { beforeEach, describe, expect, it, vi } from "vitest";
import { chainable, mockFrom } from "@/__tests__/helpers/supabaseRouteMock";
import { isoYearWeek } from "@/lib/seo/isoWeek";
import { toWeeklySlug } from "@/lib/ranking/weeklyNav";
import type { WeeklyRankingItem } from "@/lib/ranking";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
  },
}));

const getRankingGenreNames = vi.fn(() => [] as string[]);
const getRankingAxis = vi.fn(() => "floor" as "floor" | "genre");

vi.mock("@/lib/ranking/siteRankingScope", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/lib/ranking/siteRankingScope")>();
  return {
    ...actual,
    getRankingGenreNames: (...args: unknown[]) =>
      getRankingGenreNames(...(args as [])),
    getRankingAxis: (...args: unknown[]) => getRankingAxis(...(args as [])),
  };
});

vi.mock("@/lib/ranking/resolveRankingGenreIds", () => ({
  resolveSiteRankingGenreIds: vi.fn(async () => [] as number[]),
  getConfiguredRankingGenreIds: vi.fn(() => [] as number[]),
}));

import {
  appendWeeklyRankToMetaDescription,
  fetchRecentWeeklyRankForProduct,
  resolveSiteProductWeeklyRank,
} from "@/lib/ranking/productWeeklyRank";

function weekItem(
  partial: Partial<WeeklyRankingItem> & Pick<WeeklyRankingItem, "content_id" | "rank">,
): WeeklyRankingItem {
  return {
    title: partial.title ?? partial.content_id,
    is_new: partial.is_new ?? false,
    rank_diff: partial.rank_diff ?? null,
    final_score: 0,
    avg_rating: 0,
    review_count: 0,
    genres: partial.genres ?? null,
    ...partial,
  };
}

describe("productWeeklyRank", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getRankingGenreNames.mockReturnValue([]);
    getRankingAxis.mockReturnValue("floor");
  });

  it("returns null when no ranking row exists", async () => {
    chainable({ data: null, error: null });
    expect(
      await fetchRecentWeeklyRankForProduct("missing-id", "digital", "videoa"),
    ).toBeNull();
  });

  it("returns weekly floor rank when site has no genre axis", async () => {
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
      rankDiff: 2,
    });
    expect(rank?.weeklyHref).toBe(`/ranking/videoa/weekly/${weekSlug}`);
  });

  it("resolveSiteProductWeeklyRank renumbers to genre-internal rank", () => {
    const current = isoYearWeek(new Date());
    const resolved = resolveSiteProductWeeklyRank({
      contentId: "keep",
      service: "digital",
      floor: "videoa",
      row: {
        rank: 8,
        year: current.year,
        week: current.week,
        rank_diff: 5,
        is_new: false,
      },
      weekItems: [
        weekItem({
          content_id: "other",
          rank: 1,
          genres: ["人妻"],
        }),
        weekItem({
          content_id: "keep",
          rank: 8,
          genres: ["巨乳"],
          is_new: true,
        }),
      ],
      genreNames: ["巨乳"],
    });

    expect(resolved).toMatchObject({
      rank: 1,
      floorLabel: "巨乳",
      rankDiff: null,
      isNew: true,
      weeklyHref: expect.stringContaining("/ranking/genre/weekly/"),
      portalRankLabel: expect.stringContaining("巨乳 週間ランキング 1位"),
    });
  });

  it("resolveSiteProductWeeklyRank returns null when content misses genre chart", () => {
    const current = isoYearWeek(new Date());
    expect(
      resolveSiteProductWeeklyRank({
        contentId: "off-genre",
        service: "digital",
        floor: "videoa",
        row: {
          rank: 2,
          year: current.year,
          week: current.week,
        },
        weekItems: [
          weekItem({ content_id: "keep", rank: 1, genres: ["巨乳"] }),
        ],
        genreNames: ["巨乳"],
      }),
    ).toBeNull();
  });

  it("fetchRecentWeeklyRankForProduct uses genre chart when genreKey set", async () => {
    getRankingGenreNames.mockReturnValue(["巨乳"]);
    getRankingAxis.mockReturnValue("genre");
    const current = isoYearWeek(new Date());
    mockFrom
      .mockReturnValueOnce(
        chainable({
          data: {
            rank: 8,
            year: current.year,
            week: current.week,
            rank_diff: 1,
            is_new: false,
          },
          error: null,
        }),
      )
      .mockReturnValueOnce(
        chainable({
          data: { year: current.year, week: current.week },
          error: null,
        }),
      )
      .mockReturnValueOnce(
        chainable({
          data: [
            {
              content_id: "keep",
              rank: 8,
              is_new: true,
              rank_diff: 1,
              item: { title: "巨乳作", genres: ["巨乳"] },
            },
            {
              content_id: "drop",
              rank: 1,
              is_new: false,
              item: { title: "別", genres: ["人妻"] },
            },
          ],
          error: null,
        }),
      );

    const rank = await fetchRecentWeeklyRankForProduct(
      "keep",
      "digital",
      "videoa",
    );
    expect(rank).toMatchObject({
      rank: 1,
      floorLabel: "巨乳",
      rankDiff: null,
      isNew: true,
    });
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
