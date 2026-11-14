"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import WeeklyRankingHighlightsSection from "@/components/ranking/WeeklyRankingHighlightsSection";
import type { WeeklyRankingItem } from "@/lib/ranking";

describe("WeeklyRankingHighlightsSection", () => {
  const mk = (
    rank: number,
    opts: Partial<WeeklyRankingItem> = {},
  ): WeeklyRankingItem => ({
    content_id: `c${rank}`,
    rank,
    title: `title-${rank}`,
    is_new: false,
    rank_diff: 0,
    final_score: 10,
    avg_rating: 4,
    review_count: 5,
    image_large_url: "/x.jpg",
    ...opts,
  });

  it("returns null when no highlights", () => {
    const { container } = render(
      <WeeklyRankingHighlightsSection
        gridType="digital_videoa"
        items={[mk(1), mk(2), mk(3), mk(4, { rank_diff: 1 })]}
      />,
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders rising and new entry sections", () => {
    render(
      <WeeklyRankingHighlightsSection
        gridType="digital_videoa"
        items={[
          mk(1),
          mk(4, { rank_diff: 5 }),
          mk(5, { is_new: true, rank_diff: null }),
        ]}
      />,
    );
    expect(screen.getByText("今週の急上昇")).toBeInTheDocument();
    expect(screen.getByText("今週の初登場")).toBeInTheDocument();
    expect(screen.getByText("title-4")).toBeInTheDocument();
    expect(screen.getByText("title-5")).toBeInTheDocument();
    expect(screen.getByText("▲5")).toBeInTheDocument();
  });

  it("renders rising section only when no newcomers", () => {
    render(
      <WeeklyRankingHighlightsSection
        gridType="digital_videoa"
        items={[mk(4, { rank_diff: 4 })]}
      />,
    );
    expect(screen.getByText("今週の急上昇")).toBeInTheDocument();
    expect(screen.queryByText("今週の初登場")).not.toBeInTheDocument();
  });

  it("renders newcomers section only when no rising items", () => {
    render(
      <WeeklyRankingHighlightsSection
        gridType="ebook_comic"
        items={[mk(6, { is_new: true, rank_diff: null })]}
      />,
    );
    expect(screen.queryByText("今週の急上昇")).not.toBeInTheDocument();
    expect(screen.getByText("今週の初登場")).toBeInTheDocument();
  });

  it("falls back to small image and placeholder", () => {
    const { rerender } = render(
      <WeeklyRankingHighlightsSection
        gridType="digital_videoa"
        items={[
          mk(4, {
            rank_diff: 4,
            image_large_url: null,
            image_small_url: "/small.jpg",
          }),
        ]}
      />,
    );
    expect(screen.getByAltText("title-4")).toHaveAttribute("src", "/small.jpg");

    rerender(
      <WeeklyRankingHighlightsSection
        gridType="digital_videoa"
        items={[
          mk(5, {
            rank_diff: 3,
            image_large_url: null,
            image_small_url: null,
          }),
        ]}
      />,
    );
    expect(screen.getByAltText("title-5")).toHaveAttribute(
      "src",
      "/img/kyonyu-av/placeholder-240.webp",
    );
  });

  it("limits highlight cards to eight items", () => {
    const items = Array.from({ length: 10 }, (_, i) =>
      mk(i + 4, { rank_diff: 5 }),
    );
    render(
      <WeeklyRankingHighlightsSection gridType="digital_videoa" items={items} />,
    );
    expect(screen.getAllByText(/title-/).length).toBe(8);
  });
});
