"use client";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@/test/render";
import ItemDetail from "@/components/ItemDetail";

vi.mock("@/lib/seo/filterLinkableGenreIds", () => ({
  filterLinkableGenreIds: vi.fn(async () => []),
}));

vi.mock("@/lib/item/fetchAiReviewSummaries", () => ({
  fetchAiReviewSummaries: vi.fn(async () => ({
    ok: true,
    data: {
      score_status: "stable",
      show_score_badge: true,
      current_score: 88,
      review_digest: "要約です。",
    },
  })),
}));

vi.mock("@/lib/seo/productDetailWithWeeklyRank", () => ({
  getProductDetailWeeklyRank: vi.fn(async () => null),
}));

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {},
}));

describe("ItemDetail", () => {
  const item = {
    id: "1",
    content_id: "cid",
    title: "T",
    item_url: "u",
    affiliate_url: "a",
    image_large_url: "/x.jpg",
    image_small_url: "/y.jpg",
    created_at: "2020-01-01",
    service: "digital",
    floor: "videoa",
    price: 1000,
    auto_summary: "要約1。要約2。",
  };

  it("SSRs description and keeps review digest in sr-only DOM", async () => {
    const ui = await ItemDetail({
      item,
      initialLiked: false,
      initialCount: 0,
      descriptionText: "独自の見どころ本文",
    });
    render(ui);
    expect(document.querySelector('link[rel="preload"]')).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1, name: /T/ })).toBeInTheDocument();
    expect(screen.getByText("独自の見どころ本文")).toBeInTheDocument();

    const digestBlock = document.querySelector('[aria-label="レビュー要約"]');
    expect(digestBlock?.className).toContain("sr-only");
    expect(digestBlock?.textContent).toContain("要約です。");

    expect(document.querySelector(".item-detail-hero")).toBeTruthy();
    expect(document.querySelector(".item-detail-seo")).toBeTruthy();
    expect(document.querySelector(".item-detail-body")).toBeTruthy();
  });

  it("handles no image path", async () => {
    const ui = await ItemDetail({
      item: { ...item, image_large_url: "", image_small_url: "" },
      initialLiked: false,
      initialCount: 0,
      descriptionText: "desc",
    });
    render(ui);
    expect(document.querySelector('link[rel="preload"]')).toBeFalsy();
  });
});
