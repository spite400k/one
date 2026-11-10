"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import Seo from "@/components/common/Seo";

describe("Seo", () => {
  it("renders meta and json-ld with optional fields", () => {
    render(
      <Seo
        title="t"
        url="/u"
        description="d"
        images={["/img.png"]}
        price={1000}
        affiliateUrl="https://www.dmm.co.jp/test"
        inStock={false}
        reviewCount={3}
        reviewAverage={4.5}
        campaign={[{ title: "sale", date_begin: "2025-01-01", date_end: "2025-01-31" }]}
      />,
    );
    expect(document.querySelector('meta[property="og:image"]')).toHaveAttribute("content", "/img.png");
    const jsonLd = document.querySelector('script[type="application/ld+json"]');
    expect(jsonLd?.innerHTML).toContain("OutOfStock");
    expect(jsonLd?.innerHTML).toContain("AggregateRating");
    expect(jsonLd?.innerHTML).toContain("SaleEvent");
  });
});
