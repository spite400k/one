"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import RankingHubContent from "@/components/ranking/RankingHubContent";
import type { RankingHubChampion } from "@/lib/ranking/fetchRankingHubData";

const champions: RankingHubChampion[] = [
  {
    floor: "videoa",
    title: "動画(AV)",
    icon: "🎬",
    weeklyHref: "/ranking/videoa/weekly",
    datedWeeklyHref: "/ranking/videoa/weekly/2026-w33",
    floorHref: "/videoa",
    weekLabel: "3月2週目",
    champion: {
      content_id: "c1",
      title: "Champion Work",
      rank: 1,
      image: "/s.jpg",
      imageLarge: "/l.jpg",
      href: "/videoa/c1",
    },
  },
];

describe("RankingHubContent", () => {
  it("renders hub sections and champion card", () => {
    render(<RankingHubContent champions={champions} />);
    expect(screen.getByText("ランキング")).toBeInTheDocument();
    expect(screen.getByText("今週の巨乳1位")).toBeInTheDocument();
    expect(screen.getByText("ランキングの種類")).toBeInTheDocument();
    expect(screen.getByText("Champion Work")).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: /アクセス数/ })[0],
    ).toHaveAttribute("href", "/ranking/genre/access");
    expect(screen.queryByText("コミック")).not.toBeInTheDocument();
    expect(screen.queryByText("同人誌")).not.toBeInTheDocument();
  });

  it("renders highlights section when highlights are provided", () => {
    render(
      <RankingHubContent
        champions={champions}
        highlights={[
          {
            floor: "videoa",
            floorTitle: "動画(AV)",
            icon: "🎬",
            kind: "rising",
            rank: 2,
            title: "Rising Work",
            detailHref: "/videoa/r1",
            weeklyHref: "/ranking/videoa/weekly/2026-w33",
            rankDiff: 5,
          },
          {
            floor: "comic",
            floorTitle: "コミック",
            icon: "📚",
            kind: "new",
            rank: 4,
            title: "New Comic",
            detailHref: "/comic/n1",
            weeklyHref: "/ranking/comic/weekly/2026-w33",
            rankDiff: null,
          },
        ]}
      />,
    );
    expect(screen.getByText("今週の注目")).toBeInTheDocument();
    expect(screen.getByText("急上昇")).toBeInTheDocument();
    expect(screen.getByText("初登場")).toBeInTheDocument();
    expect(screen.getByText("Rising Work")).toBeInTheDocument();
    expect(screen.getByText("New Comic")).toBeInTheDocument();
  });
});
