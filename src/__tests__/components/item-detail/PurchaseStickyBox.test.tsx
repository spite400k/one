"use client";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@/test/render";
import PurchaseStickyBox from "@/components/item-detail/PurchaseStickyBox";
import { sendAccessLog } from "@/lib/sendAccessLog";
import { trackAffiliateClick } from "@/lib/gtag";

describe("PurchaseStickyBox", () => {
  const item = {
    id: "1",
    content_id: "ipzz00893",
    title: "テスト作品",
    item_url: "u",
    affiliate_url: "a",
    image_large_url: "/x.jpg",
    image_small_url: "/y.jpg",
    created_at: "2020-01-01",
    service: "digital",
    floor: "videoa",
    review_average: 4.2,
    review_count: 12,
    price: 1234,
  };

  it("renders score and handles both CTA clicks", () => {
    const onFreeSample = vi.fn();
    const logSpy = vi.mocked(sendAccessLog);
    const trackSpy = vi.mocked(trackAffiliateClick);
    render(
      <PurchaseStickyBox
        item={item}
        aiReview={{ current_score: 88 } as never}
        onFreeSample={onFreeSample}
      />,
    );
    expect(screen.getAllByText("88").length).toBeGreaterThan(0);
    expect(screen.getByText(/テスト作品【IPZZ-00893】/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "無料サンプルを見る" }));
    const purchase = screen.getByRole("link", { name: "今すぐ購入する" });
    expect(purchase.className).toContain("bg-site-primary");
    fireEvent.click(purchase);
    expect(onFreeSample).toHaveBeenCalled();
    expect(logSpy).toHaveBeenCalledWith(
      expect.objectContaining({ screenId: "PurchaseStickyPrimary" }),
    );
    expect(trackSpy).toHaveBeenCalledWith("テスト作品", "ipzz00893");
  });

  it("shows weekly rank badge when provided", () => {
    render(
      <PurchaseStickyBox
        item={item}
        aiReview={{ current_score: 88 } as never}
        weeklyRank={{
          rank: 2,
          year: 2026,
          week: 10,
          weekSlug: "2026-w10",
          weekLabel: "3月2週目",
          floorLabel: "動画(AV)",
          floorSegment: "videoa",
          rankDiff: null,
          isNew: true,
          weeklyHref: "/ranking/videoa/weekly/2026-w10",
          portalRankLabel: "動画(AV) 週間ランキング 2位（3月2週目）",
        }}
        onFreeSample={() => {}}
      />,
    );
    expect(screen.getByText("第2位")).toBeInTheDocument();
    expect(screen.getByText("NEW 初登場")).toBeInTheDocument();
  });

  it("shows fallback text without ai score and affiliate url", () => {
    render(
      <PurchaseStickyBox
        item={{ ...item, affiliate_url: "", review_average: undefined, price: undefined }}
        aiReview={null}
        onFreeSample={() => {}}
      />,
    );
    expect(screen.getByText("集計中")).toBeInTheDocument();
    expect(screen.getByText("購入リンクを準備中です")).toBeInTheDocument();
  });

  it("applies score accent colors for each tier", () => {
    const { rerender } = render(
      <PurchaseStickyBox item={item} aiReview={{ current_score: 75 } as never} onFreeSample={() => {}} />,
    );
    expect(screen.getByText("75").className).toContain("text-orange-600");
    expect(screen.getByText("75").className).toContain("dark:text-orange-400");

    rerender(
      <PurchaseStickyBox item={item} aiReview={{ current_score: 55 } as never} onFreeSample={() => {}} />,
    );
    expect(screen.getByText("55").className).toContain("text-amber-700");
    expect(screen.getByText("55").className).toContain("dark:text-amber-400");

    rerender(
      <PurchaseStickyBox item={item} aiReview={{ current_score: 30 } as never} onFreeSample={() => {}} />,
    );
    expect(screen.getByText("30").className).toContain("text-site-muted");
  });

  it("uses light-readable sample CTA colors with dark variants", () => {
    render(
      <PurchaseStickyBox
        item={item}
        aiReview={{ current_score: 88 } as never}
        onFreeSample={() => {}}
      />,
    );
    const sample = screen.getByRole("button", { name: "無料サンプルを見る" });
    expect(sample.className).toContain("text-sky-800");
    expect(sample.className).toContain("dark:text-sky-200");
  });
});
