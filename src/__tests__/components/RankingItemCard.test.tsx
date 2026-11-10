"use client";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@/test/render";
import RankingItemCard from "@/components/RankingItemCard";
import { sendAccessLog } from "@/lib/sendAccessLog";
import { trackAffiliateClick } from "@/lib/gtag";

describe("RankingItemCard", () => {
  it("links title to floor detail path instead of /content/", () => {
    render(
      <RankingItemCard
        type="ebook_comic"
        item={{
          content_id: "b915awnmg04393",
          rank: 1,
          title: "comic title",
          is_new: true,
          rank_diff: null,
          final_score: 10,
          avg_rating: 4,
          review_count: 1,
          review_average: 4.2,
          price: 1000,
          affiliate_url: "https://example.com",
        }}
      />,
    );
    const titleLink = screen.getByRole("link", { name: "comic title" });
    expect(titleLink).toHaveAttribute("href", "/comic/b915awnmg04393");
  });

  it("renders new badge, price/review and click tracking", () => {
    const logSpy = vi.mocked(sendAccessLog);
    render(
      <RankingItemCard
        type="digital_videoa"
        item={{
          content_id: "c1",
          rank: 1,
          title: "t",
          is_new: true,
          rank_diff: null,
          final_score: 10,
          avg_rating: 4,
          review_count: 1,
          review_average: 4.2,
          price: 1000,
          affiliate_url: "https://example.com",
        }}
      />,
    );
    expect(screen.getByText("🆕 初登場")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "t" })).toHaveAttribute(
      "href",
      "/videoa/c1",
    );
    fireEvent.click(screen.getByRole("link", { name: /今すぐDMMで見る/ }));
    expect(logSpy).toHaveBeenCalled();
    expect(trackAffiliateClick).toHaveBeenCalledWith("t", "c1");
  });

  it("renders rank diff states", () => {
    const { rerender } = render(
      <RankingItemCard
        type="digital_videoa"
        item={{
          content_id: "c2",
          rank: 2,
          title: "up",
          is_new: false,
          rank_diff: 3,
          final_score: 1,
          avg_rating: 3,
          review_count: 0,
        }}
      />,
    );
    expect(screen.getByText("⬆️ 3")).toBeInTheDocument();
    rerender(
      <RankingItemCard
        type="digital_videoa"
        item={{
          content_id: "c3",
          rank: 3,
          title: "down",
          is_new: false,
          rank_diff: -2,
          final_score: 1,
          avg_rating: 3,
          review_count: 0,
        }}
      />,
    );
    expect(screen.getByText("⬇️ 2")).toBeInTheDocument();
    rerender(
      <RankingItemCard
        type="digital_videoa"
        item={{
          content_id: "c4",
          rank: 4,
          title: "same",
          is_new: false,
          rank_diff: 0,
          final_score: 1,
          avg_rating: 3,
          review_count: 0,
        }}
      />,
    );
    expect(screen.getByText("➡️ 変動なし")).toBeInTheDocument();
  });
});
