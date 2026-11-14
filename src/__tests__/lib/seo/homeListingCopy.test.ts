import { describe, expect, it } from "vitest";
import {
  buildHomeListingDetailHint,
  buildHomeListingFacetLabel,
} from "@/lib/seo/homeListingCopy";
import { getSiteConfig } from "@/lib/siteConfig";

describe("homeListingCopy", () => {
  it("builds facet label from videoa sidebar including actresses", () => {
    const site = getSiteConfig("kyonyu-av");
    expect(buildHomeListingFacetLabel(site)).toBe(
      "メーカー・シリーズ・女優・監督",
    );
  });

  it("omits actresses when sidebar excludes them", () => {
    const site = getSiteConfig("gyaru-videoc");
    expect(buildHomeListingFacetLabel(site)).toBe("メーカー・シリーズ");
  });

  it("uses sample/synopsis hint for comic floor", () => {
    const site = {
      ...getSiteConfig("gyaru-videoc"),
      dmm: {
        ...getSiteConfig("gyaru-videoc").dmm,
        gridType: "ebook_comic" as const,
        floor: "comic",
      },
    };
    expect(buildHomeListingDetailHint(site)).toContain("あらすじ");
    expect(buildHomeListingDetailHint(site)).not.toContain("視聴");
  });

  it("uses free sample hint for video floors", () => {
    const site = getSiteConfig("kyonyu-av");
    expect(buildHomeListingDetailHint(site)).toContain("無料サンプル");
    expect(buildHomeListingDetailHint(site)).toContain("視聴");
  });
});
