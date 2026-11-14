import { describe, expect, it } from "vitest";
import { buildHomePageMeta } from "@/lib/seo/homePageMeta";
import { getSiteConfig } from "@/lib/siteConfig";

describe("buildHomePageMeta", () => {
  it("uses fixed genre listing title when homeIsListing", () => {
    const site = getSiteConfig();
    expect(site.dmm.homeIsListing).toBe(true);

    const { metadata, h1Text } = buildHomePageMeta();
    const title = String(metadata.title);

    expect(h1Text).toBe("巨乳動画(AV)作品一覧");
    expect(title.startsWith("巨乳動画(AV)作品一覧")).toBe(true);
    expect(title.endsWith("｜巨乳AVナビ")).toBe(true);
    expect(h1Text.startsWith("FANZA")).toBe(false);
  });

  it("uses site brand description", () => {
    const site = getSiteConfig();
    const { metadata } = buildHomePageMeta();
    const description = String(metadata.description);

    expect(description).toBe(site.brand.description);
    expect(description.startsWith("FANZA")).toBe(false);
    expect(description).toContain("巨乳");
  });

  it("uses the top page canonical", () => {
    const { metadata } = buildHomePageMeta();
    expect(metadata.alternates?.canonical).toBe(
      `${process.env.NEXT_PUBLIC_SITE_URL || "https://www.fanzaportal.com"}`,
    );
  });
});
