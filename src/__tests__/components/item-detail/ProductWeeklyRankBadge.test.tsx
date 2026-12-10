"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import ProductWeeklyRankBadge from "@/components/item-detail/ProductWeeklyRankBadge";

describe("ProductWeeklyRankBadge", () => {
  it("renders rank link and movement badges", () => {
    render(
      <ProductWeeklyRankBadge
        rank={{
          rank: 3,
          year: 2026,
          week: 33,
          weekSlug: "2026-w33",
          weekLabel: "8月2週目",
          floorLabel: "動画(AV)",
          floorSegment: "videoa",
          rankDiff: 4,
          isNew: false,
          weeklyHref: "/ranking/videoa/weekly/2026-w33",
          portalRankLabel: "動画(AV) 週間ランキング 3位（8月2週目）",
        }}
      />,
    );

    expect(screen.getByText("動画(AV)週間ランキング")).toBeInTheDocument();
    const rank = screen.getByText("第3位");
    expect(rank.className).toContain("text-amber-950");
    expect(rank.className).toContain("dark:text-amber-100");
    const diff = screen.getByText(/先週比 \+4/);
    expect(diff.className).toContain("text-emerald-700");
    expect(diff.className).toContain("dark:text-emerald-300");
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/ranking/videoa/weekly/2026-w33#rank-3",
    );
  });
});
