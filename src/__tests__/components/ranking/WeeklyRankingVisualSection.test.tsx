"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import WeeklyRankingVisualSection from "@/components/ranking/WeeklyRankingVisualSection";
import type { WeeklyRankingItem } from "@/lib/ranking";

describe("WeeklyRankingVisualSection", () => {
  const base = (rank: number, overrides: Partial<WeeklyRankingItem> = {}): WeeklyRankingItem => ({
    content_id: `c${rank}`,
    rank,
    title: `t${rank}`,
    is_new: false,
    rank_diff: 0,
    final_score: 10,
    avg_rating: 4.1,
    review_count: 12,
    affiliate_url: "https://example.com",
    image_large_url: "/x.jpg",
    sample_images: null,
    ...overrides,
  });

  const mk = (rank: number) =>
    base(rank, {
      is_new: rank === 1,
      rank_diff: rank === 2 ? -1 : rank === 3 ? 1 : 0,
      sample_images: rank === 1 ? JSON.stringify(["/s1.jpg"]) : null,
    });

  it("renders empty state", () => {
    render(<WeeklyRankingVisualSection gridType="digital_videoa" items={[]} />);
    expect(screen.getByText("この週の掲載作品はありません。")).toBeInTheDocument();
  });

  it("renders highlights, top3 podium and rest sections", () => {
    render(
      <WeeklyRankingVisualSection
        gridType="digital_videoa"
        items={[
          ...[mk(1), mk(2), mk(3)],
          base(4, { rank_diff: 5 }),
          base(5, { is_new: true, rank_diff: null }),
          mk(6),
        ]}
      />,
    );
    expect(screen.getByText("今週の急上昇")).toBeInTheDocument();
    expect(screen.getByText("今週の初登場")).toBeInTheDocument();
    expect(screen.getByText("今週のトップ3")).toBeInTheDocument();
    expect(screen.getByText("4位以下の注目作")).toBeInTheDocument();
    expect(screen.getByText("今週イチ推し — 公式で見る")).toBeInTheDocument();
    expect(screen.getByText("今週の王座")).toBeInTheDocument();
  });

  it("renders rank movement badges in podium", () => {
    render(
      <WeeklyRankingVisualSection
        gridType="digital_videoa"
        items={[mk(1), mk(2), mk(3)]}
      />,
    );
    expect(screen.getByText("NEW 初登場")).toBeInTheDocument();
    expect(screen.getByText("先週比 +1")).toBeInTheDocument();
    const second = document.getElementById("rank-2");
    expect(second?.textContent).toContain("1");
  });

  it("renders flat and down rank movement in rest section", () => {
    render(
      <WeeklyRankingVisualSection
        gridType="digital_videoa"
        items={[
          base(4, { rank_diff: 0 }),
          base(5, { rank_diff: -3 }),
        ]}
      />,
    );
    expect(screen.queryByText("今週のトップ3")).not.toBeInTheDocument();
    expect(screen.getByText("→ 変動なし")).toBeInTheDocument();
    const fifth = document.getElementById("rank-5");
    expect(fifth?.textContent).toContain("3");
  });

  it("uses comic aspect ratio for non-video grid type", () => {
    const { container } = render(
      <WeeklyRankingVisualSection
        gridType="ebook_comic"
        items={[base(1)]}
      />,
    );
    expect(container.querySelector(".aspect-\\[2\\/3\\]")).toBeTruthy();
    expect(container.querySelector(".aspect-video")).toBeFalsy();
  });

  it("renders optional fields and omits affiliate CTA when url missing", () => {
    render(
      <WeeklyRankingVisualSection
        gridType="digital_videoa"
        items={[
          base(4, {
            affiliate_url: undefined,
            maker: "Maker X",
            price: 1980,
            review_average: 4.5,
            review_count: undefined,
            image_large_url: null,
            image_small_url: "/small.jpg",
          }),
        ]}
      />,
    );
    expect(screen.getByText("Maker X")).toBeInTheDocument();
    expect(screen.getByText("1,980")).toBeInTheDocument();
    expect(screen.getByText("4.5")).toBeInTheDocument();
    expect(screen.queryByText("公式で見る・購入する")).not.toBeInTheDocument();
    expect(screen.getByText("このサイトで詳細・サンプル一覧")).toBeInTheDocument();
  });

  it("uses placeholder image when no thumbnails", () => {
    render(
      <WeeklyRankingVisualSection
        gridType="digital_videoa"
        items={[
          base(4, {
            image_large_url: null,
            image_small_url: null,
          }),
        ]}
      />,
    );
    expect(screen.getByAltText("t4")).toHaveAttribute(
      "src",
      "/img/kyonyu-av/placeholder-240.webp",
    );
  });

  it("parses sample_images as array and json string", () => {
    render(
      <WeeklyRankingVisualSection
        gridType="digital_videoa"
        items={[
          base(1, {
            sample_images: ["/a.jpg", "/x.jpg", "/b.jpg"],
          }),
          base(4, {
            sample_images: "not-json-array",
          }),
        ]}
      />,
    );
    expect(screen.getByText("今週のトップ3")).toBeInTheDocument();
    expect(screen.getByAltText("t1")).toHaveAttribute("src", "/x.jpg");
    expect(screen.getByAltText("t4")).toHaveAttribute("src", "/x.jpg");
  });

  it("returns no sample images for unsupported raw types", () => {
    render(
      <WeeklyRankingVisualSection
        gridType="digital_videoa"
        items={[
          base(1, {
            sample_images: { invalid: true } as unknown as string,
          }),
        ]}
      />,
    );
    expect(screen.getByText("今週のトップ3")).toBeInTheDocument();
  });

  it("renders rank movement null diff without badge", () => {
    render(
      <WeeklyRankingVisualSection
        gridType="digital_videoa"
        items={[base(4, { rank_diff: null })]}
      />,
    );
    expect(screen.getByText("4位以下の注目作")).toBeInTheDocument();
    expect(screen.queryByText("NEW 初登場")).not.toBeInTheDocument();
    expect(screen.queryByText("→ 変動なし")).not.toBeInTheDocument();
  });

  it("renders incomplete podium when top3 slots are missing", () => {
    render(
      <WeeklyRankingVisualSection
        gridType="digital_videoa"
        items={[base(1), base(3)]}
      />,
    );
    expect(screen.getByText("今週のトップ3")).toBeInTheDocument();
    expect(screen.getByText("今週の王座")).toBeInTheDocument();
    expect(screen.getByText("3位")).toBeInTheDocument();
  });

  it("skips rest section when only top3 exist", () => {
    render(
      <WeeklyRankingVisualSection
        gridType="digital_videoa"
        items={[mk(1), mk(2), mk(3)]}
      />,
    );
    expect(screen.queryByText("4位以下の注目作")).not.toBeInTheDocument();
  });

  it("uses avg_rating when review_average is absent", () => {
    render(
      <WeeklyRankingVisualSection
        gridType="digital_videoc"
        items={[
          base(4, {
            review_average: undefined,
            avg_rating: 3.2,
          }),
        ]}
      />,
    );
    expect(screen.getByText("3.2")).toBeInTheDocument();
  });

  it("omits invalid rating and empty sample json string", () => {
    render(
      <WeeklyRankingVisualSection
        gridType="digital_videoa"
        items={[
          base(4, {
            avg_rating: Number.NaN,
            review_average: undefined,
            review_count: undefined,
            sample_images: "",
          }),
        ]}
      />,
    );
    expect(screen.queryByText(/\.0/)).not.toBeInTheDocument();
    expect(screen.getByText("4位以下の注目作")).toBeInTheDocument();
  });

  it("renders rank history sparkline and consecutive champion badge", () => {
    render(
      <WeeklyRankingVisualSection
        gridType="digital_videoa"
        items={[base(1), base(5, { rank_diff: 3 })]}
        historyByContentId={{
          c1: [
            { content_id: "c1", year: 2026, week: 8, rank: 1 },
            { content_id: "c1", year: 2026, week: 9, rank: 1 },
            { content_id: "c1", year: 2026, week: 10, rank: 1 },
          ],
          c5: [
            { content_id: "c5", year: 2026, week: 9, rank: 10 },
            { content_id: "c5", year: 2026, week: 10, rank: 5 },
          ],
        }}
      />,
    );

    expect(screen.getByText("連続3週1位")).toBeInTheDocument();
    expect(screen.getByText("10 → 5")).toBeInTheDocument();
    expect(screen.queryByText("最高 5位")).not.toBeInTheDocument();
  });
});
