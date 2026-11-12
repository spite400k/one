import { describe, expect, it } from "vitest";
import {
  getNewListFloors,
  getNewListGenreNames,
} from "@/lib/newListScope";
import { getSiteConfig } from "@/lib/siteConfig";

describe("newListScope", () => {
  it("exposes site fixed genres and enabled floors", () => {
    const site = getSiteConfig("kyonyu-av");
    expect(getNewListGenreNames(site)).toEqual(["巨乳"]);
    expect(getNewListFloors(site)).toEqual(["videoa"]);
  });

  it("returns empty genres when site has none", () => {
    const site = getSiteConfig("kyonyu-av");
    expect(
      getNewListGenreNames({
        ...site,
        filters: { ...site.filters, defaultGenreNames: [] },
      }),
    ).toEqual([]);
  });
});
