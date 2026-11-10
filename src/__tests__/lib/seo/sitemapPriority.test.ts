import { describe, expect, it } from "vitest";
import {
  SITEMAP_TIERS,
  sitemapMetaForPath,
  sitemapMetaForProduct,
} from "@/lib/seo/sitemapPriority";

describe("sitemapMetaForPath", () => {
  it("ranks home and floor hubs highest", () => {
    expect(sitemapMetaForPath("/")).toEqual(SITEMAP_TIERS.home);
    expect(sitemapMetaForPath("/videoa")).toEqual(SITEMAP_TIERS.floorHub);
    expect(sitemapMetaForPath("/actress")).toEqual(SITEMAP_TIERS.floorHub);
  });

  it("prioritizes genre weekly hubs over dated archives", () => {
    expect(sitemapMetaForPath("/videoa/genre/weekly")).toEqual(
      SITEMAP_TIERS.genreHub
    );
    expect(sitemapMetaForPath("/videoa/genre/weekly/2026-w32")).toEqual(
      SITEMAP_TIERS.datedArchive
    );
  });

  it("prioritizes indexable actress and genre detail", () => {
    expect(sitemapMetaForPath("/actress/1103660")).toEqual(
      SITEMAP_TIERS.actressDetail
    );
    expect(sitemapMetaForPath("/videoa/genre/123")).toEqual(
      SITEMAP_TIERS.genreDetail
    );
  });

  it("prioritizes ranking hub paths", () => {
    expect(sitemapMetaForPath("/ranking")).toEqual(SITEMAP_TIERS.rankingHub);
    expect(sitemapMetaForPath("/ranking/videoa/weekly")).toEqual(
      SITEMAP_TIERS.rankingHub,
    );
  });

  it("keeps marketing static pages low", () => {
    expect(sitemapMetaForPath("/about")).toEqual(SITEMAP_TIERS.staticLow);
    expect(sitemapMetaForPath("/dmm-premium")).toEqual(SITEMAP_TIERS.staticLow);
  });
});

describe("sitemapMetaForProduct", () => {
  it("raises weekly/strong products above other indexable products", () => {
    expect(sitemapMetaForProduct(true)).toEqual(SITEMAP_TIERS.productStrong);
    expect(sitemapMetaForProduct(false)).toEqual(SITEMAP_TIERS.productOther);
  });
});
