import { describe, expect, it } from "vitest";
import {
  findDiscoveredCandidates,
  isStoppedSisterSiteUrl,
} from "../../../scripts/seo/lib/rankHistory.mjs";

describe("isStoppedSisterSiteUrl", () => {
  it("treats bltl and av hosts as a stopped sister site", () => {
    expect(isStoppedSisterSiteUrl("https://bltl.fanzaportal.com/tl/abc")).toBe(true);
    expect(isStoppedSisterSiteUrl("https://www.bltl.fanzaportal.com/")).toBe(true);
    expect(isStoppedSisterSiteUrl("https://av.fanzaportal.com/videoa")).toBe(true);
    expect(isStoppedSisterSiteUrl("https://www.fanzaportal.com/actress/1")).toBe(false);
  });

  it("treats leftover /tl and /bl paths as the sister site", () => {
    expect(isStoppedSisterSiteUrl("/tl/s540awujz01745")).toBe(true);
    expect(isStoppedSisterSiteUrl("/bl/k972abrhs01140")).toBe(true);
    expect(isStoppedSisterSiteUrl("/comic")).toBe(false);
  });
});

describe("findDiscoveredCandidates", () => {
  it("drops bltl rows even when the domain property mixes them in", () => {
    const rows = findDiscoveredCandidates(
      [
        {
          keys: [
            "作品タイトル",
            "https://bltl.fanzaportal.com/tl/s540awujz01745",
          ],
          clicks: 1,
          impressions: 5,
          ctr: 0.2,
          position: 17.8,
        },
        {
          keys: ["らぶカル ファンザ", "https://www.fanzaportal.com/new"],
          clicks: 0,
          impressions: 3,
          ctr: 0,
          position: 45,
        },
      ],
      new Set(),
    );

    expect(rows.map((row) => row.page)).toEqual(["/new"]);
  });
});
