"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import RankingItemGrid from "@/components/RankingItemGrid";

describe("RankingItemGrid", () => {
  it("renders items in grid", () => {
    render(
      <RankingItemGrid
        items={[
          {
            content_id: "c1",
            rank: 1,
            title: "t",
            is_new: false,
            rank_diff: 0,
            final_score: 10,
            avg_rating: 4,
            review_count: 1,
          },
        ]}
        type="digital_videoa"
      />,
    );
    expect(screen.getByText("t")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "t" })).toHaveAttribute(
      "href",
      "/videoa/c1",
    );
  });

  it("shows empty message when no items", () => {
    render(<RankingItemGrid items={[]} type="digital_videoa" />);
    expect(screen.getByText("現在このランキングには作品がありません。")).toBeInTheDocument();
  });
});
