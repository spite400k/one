"use client";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@/test/render";
import CTASection from "@/components/item-detail/CTASection";
import { sendAccessLog } from "@/lib/sendAccessLog";
import { trackAffiliateClick } from "@/lib/gtag";

describe("CTASection", () => {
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
  };

  it("fires sample and purchase handlers for middle variant", () => {
    const onFreeSample = vi.fn();
    const logSpy = vi.mocked(sendAccessLog);
    const trackSpy = vi.mocked(trackAffiliateClick);
    render(<CTASection item={item} variant="middle" onFreeSample={onFreeSample} />);
    fireEvent.click(screen.getByRole("button", { name: "無料サンプルを見る" }));
    fireEvent.click(screen.getByRole("link", { name: "今すぐ購入する" }));
    expect(onFreeSample).toHaveBeenCalled();
    expect(logSpy).toHaveBeenCalledWith(
      expect.objectContaining({ screenId: "ItemDetailSampleMiddle" }),
    );
    expect(trackSpy).toHaveBeenCalledWith("T", "cid");
  });

  it("renders bottom copy and handles no affiliate url", () => {
    const noAffiliate = { ...item, affiliate_url: "" };
    render(<CTASection item={noAffiliate} variant="bottom" onFreeSample={() => {}} />);
    expect(screen.getByText("気になったら、公式で完了までスムーズに")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "今すぐ購入する" })).not.toBeInTheDocument();
  });

  it("links to DMM premium page as secondary CTA", () => {
    render(<CTASection item={item} variant="middle" onFreeSample={() => {}} />);
    const link = screen.getByRole("link", { name: "DMMプレミアムの特典を見る" });
    expect(link).toHaveAttribute("href", "/dmm-premium");
  });

  it("uses light-readable sample CTA colors with dark variants", () => {
    render(<CTASection item={item} variant="middle" onFreeSample={() => {}} />);
    const sample = screen.getByRole("button", { name: "無料サンプルを見る" });
    expect(sample.className).toContain("text-sky-800");
    expect(sample.className).toContain("dark:text-sky-200");
  });
});
