import { describe, expect, it } from "vitest";
import { buildProductDetailJsonLd } from "@/lib/seo/buildProductDetailJsonLd";
import { makeDMMItem } from "@/__tests__/helpers/lib";

const siteUrl = "https://www.fanzaportal.com";

describe("buildProductDetailJsonLd", () => {
  it("builds basic product json-ld", () => {
    const jsonLd = buildProductDetailJsonLd(
      makeDMMItem({
        sample_images: ["https://example.com/1.jpg"],
        price: 1000,
        maker: "MK",
        review_count: 10,
        review_average: 4.5,
      }),
      siteUrl,
      "videoa",
      "説明文",
    );
    expect(jsonLd["@type"]).toBe("Product");
    expect(jsonLd.image).toEqual(["https://example.com/1.jpg"]);
    expect(jsonLd.aggregateRating).toBeDefined();
    expect(jsonLd.brand).toEqual({ "@type": "Brand", name: "MK" });
  });

  it("uses large image or default when no sample images", () => {
    const withLarge = buildProductDetailJsonLd(
      makeDMMItem({ sample_images: undefined, image_large_url: "https://example.com/l.jpg" }),
      siteUrl,
      "comic",
      "",
    );
    expect(withLarge.image).toEqual(["https://example.com/l.jpg"]);

    const withDefault = buildProductDetailJsonLd(
      makeDMMItem({ sample_images: [], image_large_url: "" }),
      siteUrl,
      "comic",
      "",
    );
    expect(withDefault.image).toEqual(["https://www.fanzaportal.com/img/FANZAPortal.webp"]);
  });

  it("includes auto_point and portal rank in additionalProperty", () => {
    const jsonLd = buildProductDetailJsonLd(
      makeDMMItem({ auto_point: "ポイント".repeat(200) }),
      siteUrl,
      "videoa",
      "",
      { portalRankLabel: "週間 1位" },
    );
    const props = jsonLd.additionalProperty as Array<{ name: string }>;
    expect(props.some((p) => p.name.includes("おすすめポイント"))).toBe(true);
    expect(props.some((p) => p.name.includes("ランキング"))).toBe(true);
  });

  it("includes sale events from campaigns", () => {
    const jsonLd = buildProductDetailJsonLd(
      makeDMMItem({
        campaign: [
          {
            title: "セール",
            date_begin: "2024-01-01",
            date_end: "2024-12-31",
          },
        ],
      }),
      siteUrl,
      "videoa",
      "desc",
    );
    const events = jsonLd.event as unknown[];
    expect(events).toHaveLength(1);
    expect((events[0] as { "@type": string })["@type"]).toBe("SaleEvent");
  });

  it("uses campaign end date for priceValidUntil", () => {
    const jsonLd = buildProductDetailJsonLd(
      makeDMMItem({
        campaign: [{ title: "C", date_end: "2025-06-01" }],
      }),
      siteUrl,
      "videoa",
      "",
    );
    const offers = jsonLd.offers as { priceValidUntil: string };
    expect(offers.priceValidUntil).toBe("2025-06-01");
  });

  it("falls back description fields", () => {
    const jsonLd = buildProductDetailJsonLd(
      makeDMMItem({
        auto_summary: "summary",
        auto_comment: "comment",
        title: "title",
      }),
      siteUrl,
      "videoa",
      "  ",
    );
    expect(jsonLd.description).toBe("summary");
  });

  it("handles invalid campaign dates in sale events", () => {
    const jsonLd = buildProductDetailJsonLd(
      makeDMMItem({
        campaign: [{ title: "C", date_begin: "invalid", date_end: "also-invalid" }],
      }),
      siteUrl,
      "videoa",
      "desc",
    );
    expect(jsonLd.event).toHaveLength(1);
  });

  it("omits brand and rating when not available", () => {
    const jsonLd = buildProductDetailJsonLd(
      makeDMMItem({ maker: undefined, review_count: undefined }),
      siteUrl,
      "videoc",
      "desc",
    );
    expect(jsonLd.brand).toBeUndefined();
    expect(jsonLd.aggregateRating).toBeUndefined();
  });
});
