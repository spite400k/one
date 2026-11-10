import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@/test/render";
import RankingHubPage from "@/app/(main)/ranking/page";
import { fetchRankingHubPageData } from "@/lib/ranking/fetchRankingHubData";

vi.mock("@/lib/ranking/fetchRankingHubData", async (importOriginal) => {
  const mod = await importOriginal<typeof import("@/lib/ranking/fetchRankingHubData")>();
  return {
    ...mod,
    fetchRankingHubPageData: vi.fn(),
  };
});

const fetchMock = vi.mocked(fetchRankingHubPageData);

describe("RankingHubPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders hub with fetched champions", async () => {
    fetchMock.mockResolvedValueOnce({
      champions: [
        {
          floor: "videoa",
          title: "動画(AV)",
          icon: "🎬",
          weeklyHref: "/ranking/videoa/weekly",
          datedWeeklyHref: "/ranking/videoa/weekly/2026-w10",
          floorHref: "/videoa",
          weekLabel: "3月2週目",
          weekSlug: "2026-w10",
          champion: {
            content_id: "c1",
            title: "Top AV",
            rank: 1,
            image: "/s.jpg",
            imageLarge: "/l.jpg",
            href: "/videoa/c1",
          },
        },
      ],
      floorStats: [],
      highlights: [],
    });

    render(await RankingHubPage());
    expect(screen.getByText("今週のジャンル別1位")).toBeInTheDocument();
    expect(screen.getByText("Top AV")).toBeInTheDocument();
  });
});
