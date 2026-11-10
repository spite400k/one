"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import WeeklyRankingStatsDashboard from "@/components/ranking/WeeklyRankingStatsDashboard";

describe("WeeklyRankingStatsDashboard", () => {
  it("returns null when no meaningful stats", () => {
    const { container } = render(
      <WeeklyRankingStatsDashboard
        stats={{
          newEntryCount: 0,
          risingCount: 0,
          avgRankDiff: null,
          maxRise: null,
          throneChanged: false,
          currentChampionTitle: null,
          prevChampionTitle: null,
        }}
      />,
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders stat cards and throne change", () => {
    render(
      <WeeklyRankingStatsDashboard
        stats={{
          newEntryCount: 2,
          risingCount: 3,
          avgRankDiff: 1.2,
          maxRise: { rank: 7, title: "Riser", diff: 6 },
          throneChanged: true,
          currentChampionTitle: "New",
          prevChampionTitle: "Old",
        }}
      />,
    );
    expect(screen.getByText("今週の数字で見る")).toBeInTheDocument();
    expect(screen.getByText("2作品")).toBeInTheDocument();
    expect(screen.getByText(/王座交代/)).toBeInTheDocument();
  });
});
