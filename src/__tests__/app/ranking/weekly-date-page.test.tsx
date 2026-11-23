import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@/test/render";
import WeeklyDetailPage, {
  generateMetadata,
} from "@/app/(main)/ranking/[floor]/weekly/[date]/page";
import { getWeeklyRankingByDate, getWeekList } from "@/lib/ranking";
import { isoYearWeek } from "@/lib/seo/isoWeek";
import * as typeMappingModule from "@/lib/typeMapping";

const notFoundMock = vi.fn(() => {
  throw new Error("NOT_FOUND");
});

vi.mock("next/navigation", async (importOriginal) => {
  const mod = await importOriginal<typeof import("next/navigation")>();
  return {
    ...mod,
    notFound: (...args: unknown[]) => notFoundMock(...args),
  };
});

vi.mock("@/lib/ranking", async (importOriginal) => {
  const mod = await importOriginal<typeof import("@/lib/ranking")>();
  return {
    ...mod,
    getWeeklyRankingByDate: vi.fn(),
    getWeekList: vi.fn(),
  };
});

vi.mock("@/lib/ranking/loadWeeklyRankingPageExtras", () => ({
  loadWeeklyRankingPageExtras: vi.fn().mockResolvedValue({
    historyByContentId: {},
    stats: {
      newEntryCount: 0,
      risingCount: 0,
      avgRankDiff: null,
      maxRise: null,
      throneChanged: false,
      currentChampionTitle: null,
      prevChampionTitle: null,
    },
  }),
}));

vi.mock("@/lib/ranking/loadSiteScopedWeeklyItems", () => ({
  loadSiteScopedWeeklyItems: vi.fn(async (ranking: { items?: unknown[] } | null) =>
    ranking?.items ?? [],
  ),
}));

const getData = vi.mocked(getWeeklyRankingByDate);
const getWeeks = vi.mocked(getWeekList);

const sampleItem = {
  content_id: "c1",
  rank: 1,
  title: "Sample",
  is_new: false,
  rank_diff: 0,
  final_score: 10,
  avg_rating: 4,
  review_count: 1,
  affiliate_url: "https://example.com",
  image_large_url: "/x.jpg",
  genres: ["巨乳"],
};

describe("WeeklyDetailPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
    getWeeks.mockResolvedValue(["2026-w10", "2026-w09", "2026-w08"]);
  });

  it("generateMetadata returns empty for invalid floor", async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ floor: "actress", date: "2026-w10" }),
    });
    expect(meta).toEqual({});
  });

  it("generateMetadata returns empty for invalid date and unresolved segment", async () => {
    await expect(
      generateMetadata({
        params: Promise.resolve({ floor: "videoa", date: "bad-date" }),
      }),
    ).resolves.toEqual({});

    vi.spyOn(typeMappingModule, "isProductRankingFloor").mockReturnValue(true);
    vi.spyOn(typeMappingModule, "getServiceFloorFromSegment").mockReturnValue(null);
    await expect(
      generateMetadata({
        params: Promise.resolve({ floor: "videoa", date: "2026-w10" }),
      }),
    ).resolves.toEqual({});
  });

  it("generateMetadata returns empty when grid type is missing", async () => {
    vi.spyOn(typeMappingModule, "getGridType").mockReturnValue(null);
    const meta = await generateMetadata({
      params: Promise.resolve({ floor: "videoa", date: "2026-w10" }),
    });
    expect(meta).toEqual({});
  });

  it("generateMetadata returns metadata for valid week", async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ floor: "videoa", date: "2026-w10" }),
    });
    expect(meta.title).toContain("巨乳");
    expect(meta.alternates?.canonical).toContain("/ranking/genre/weekly/2026-w10");
  });

  it("indexes recent weekly archive weeks even when not in indexable-paths", async () => {
    const current = isoYearWeek(new Date());
    const date = `${current.year}-w${String(current.week).padStart(2, "0")}`;

    const meta = await generateMetadata({
      params: Promise.resolve({ floor: "videoa", date }),
    });
    expect(meta.robots).toEqual({ index: true, follow: true });
  });

  it("returns empty metadata for floors disabled on this site", async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ floor: "photo", date: "2026-w10" }),
    });
    expect(meta).toEqual({});
  });

  it("calls notFound for invalid floor and grid type", async () => {
    await expect(
      WeeklyDetailPage({
        params: Promise.resolve({ floor: "actress", date: "2026-w10" }),
      }),
    ).rejects.toThrow("NOT_FOUND");

    vi.spyOn(typeMappingModule, "isProductRankingFloor").mockReturnValue(true);
    vi.spyOn(typeMappingModule, "getServiceFloorFromSegment").mockReturnValue(null);
    await expect(
      WeeklyDetailPage({
        params: Promise.resolve({ floor: "videoa", date: "2026-w10" }),
      }),
    ).rejects.toThrow("NOT_FOUND");

    vi.restoreAllMocks();
    vi.spyOn(typeMappingModule, "getGridType").mockReturnValue(null);
    await expect(
      WeeklyDetailPage({
        params: Promise.resolve({ floor: "videoa", date: "2026-w10" }),
      }),
    ).rejects.toThrow("NOT_FOUND");
  });

  it("calls notFound for invalid date", async () => {
    await expect(
      WeeklyDetailPage({
        params: Promise.resolve({ floor: "videoa", date: "bad-date" }),
      }),
    ).rejects.toThrow("NOT_FOUND");
    expect(notFoundMock).toHaveBeenCalled();
  });

  it("calls notFound when ranking data is missing", async () => {
    getData.mockResolvedValueOnce(null);
    await expect(
      WeeklyDetailPage({
        params: Promise.resolve({ floor: "videoa", date: "2026-w10" }),
      }),
    ).rejects.toThrow("NOT_FOUND");
  });

  it("hides floor-common summary on genre-axis sites, still renders nav and chart", async () => {
    getData.mockResolvedValueOnce({
      items: [sampleItem],
      page: {
        year: "2026",
        week: "10",
        prevDate: "2026-w9",
        nextDate: null,
        summary: "今週は新作が好調。",
        created_at: "2026-03-10T00:00:00.000Z",
      },
    });

    render(
      await WeeklyDetailPage({
        params: Promise.resolve({ floor: "videoa", date: "2026-w10" }),
      }),
    );

    expect(screen.getByText(/人気ランキングTOP1/)).toBeInTheDocument();
    expect(screen.queryByText("ランキング総評")).not.toBeInTheDocument();
    expect(screen.queryByText(/今週は新作が好調。/)).not.toBeInTheDocument();
    expect(screen.getByText(/最終更新日/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "← 前週" })).toHaveAttribute(
      "href",
      "/ranking/genre/weekly/2026-w09",
    );
    expect(screen.getByText("次週なし →")).toBeInTheDocument();
    expect(screen.getByText("今週のトップ3")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "← 最新週のランキングへ" }),
    ).toHaveAttribute("href", "/ranking/genre/weekly");
    expect(screen.getByRole("link", { name: "前週を見る" })).toHaveAttribute(
      "href",
      "/ranking/genre/weekly/2026-w09",
    );
  });

  it("derives prev link from week list when DB prevDate is missing", async () => {
    getData.mockResolvedValueOnce({
      items: [sampleItem],
      page: {
        year: "2026",
        week: "10",
        prevDate: null,
        nextDate: null,
        summary: null,
        created_at: null,
      },
    });
    getWeeks.mockResolvedValueOnce(["2026-w11", "2026-w10", "2026-w09"]);

    render(
      await WeeklyDetailPage({
        params: Promise.resolve({ floor: "videoa", date: "2026-w10" }),
      }),
    );

    expect(screen.getByRole("link", { name: "← 前週" })).toHaveAttribute(
      "href",
      "/ranking/genre/weekly/2026-w09",
    );
    expect(screen.getByRole("link", { name: "次週 →" })).toHaveAttribute(
      "href",
      "/ranking/genre/weekly/2026-w11",
    );
  });

  it("renders empty items message and nav placeholders", async () => {
    getWeeks.mockResolvedValueOnce(["2026-w10"]);
    getData.mockResolvedValueOnce({
      items: [],
      page: {
        year: "2026",
        week: "10",
        prevDate: null,
        nextDate: "2026-w11",
        summary: null,
        created_at: null,
      },
    });

    render(
      await WeeklyDetailPage({
        params: Promise.resolve({ floor: "videoa", date: "2026-w10" }),
      }),
    );

    expect(screen.getByText("← 前週なし")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "次週 →" })).toHaveAttribute(
      "href",
      "/ranking/genre/weekly/2026-w11",
    );
    expect(screen.getByText("この週の掲載作品はありません。")).toBeInTheDocument();
    expect(screen.queryByText("ランキング総評")).not.toBeInTheDocument();
  });
});
