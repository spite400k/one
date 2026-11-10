import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import ItemDetailSeoSection from "@/components/item-detail/ItemDetailSeoSection";

describe("ItemDetailSeoSection", () => {
  const item = {
    id: "1",
    content_id: "cid001",
    title: "テスト作品",
    item_url: "u",
    affiliate_url: "a",
    image_large_url: "/x.jpg",
    image_small_url: "/y.jpg",
    created_at: "2020-01-01",
    service: "digital",
    floor: "videoa",
  };

  it("renders h1 and description with grid row for SEO block", () => {
    render(
      <article className="grid grid-cols-1">
        <ItemDetailSeoSection
          item={item}
          descriptionText="独自解説テキスト"
          initialAiReview={null}
        />
      </article>,
    );

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByText("独自解説テキスト")).toBeInTheDocument();
    expect(document.querySelector(".item-detail-seo")).toBeTruthy();
  });

  it("keeps review digest in sr-only for crawlers", () => {
    render(
      <ItemDetailSeoSection
        item={item}
        descriptionText="解説"
        initialAiReview={{
          score_status: "stable",
          show_score_badge: true,
          review_digest: "要約1。要約2。",
        }}
      />,
    );

    const digestBlock = document.querySelector('[aria-label="レビュー要約"]');
    expect(digestBlock?.className).toContain("sr-only");
    expect(digestBlock?.textContent).toContain("要約1。");
  });
});
