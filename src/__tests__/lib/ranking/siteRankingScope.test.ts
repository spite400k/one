import { describe, expect, it } from "vitest";
import type { SiteConfig } from "@/types/siteConfig";
import {
  filterItemsByGenreNames,
  getRankingAxis,
  getRankingChartLabel,
  getRankingGenreNames,
  getSiteAccessRankingHref,
  getSiteLikesRankingHref,
  getSitePrimaryRankingFloor,
  getSitePrimaryWeeklyHref,
  getSiteRankingDisplayFloors,
  getSiteRankingWeeklyUiFloors,
  getWeeklyRankingBasePath,
  isRankingFloorAllowed,
  isSingleFloorRankingSite,
  itemMatchesGenreIds,
  itemMatchesGenreNames,
  shouldFilterRankingByGenre,
  shouldShowWeeklyRankingSummary,
} from "@/lib/ranking/siteRankingScope";

const baseSite: SiteConfig = {
  id: "test-av",
  brand: {
    name: "Test",
    shortName: "Test",
    logoPath: "/img/x.webp",
    ogImagePath: "/img/x.webp",
    faviconPath: "/favicon.ico",
    iconPath: "/icon.png",
    placeholderPath: "/img/x.webp",
    placeholderSmallPath: "/img/x-sm.webp",
    titleSuffix: "｜Test",
    description: "desc",
  },
  theme: {
    primary: "#ec4899",
    primaryHover: "#db2777",
    accent: "#f9a8d4",
    background: "#3b1530",
    surface: "#521f42",
  },
  dmm: {
    gridType: "digital_videoa",
    service: "digital",
    floor: "videoa",
    homeIsListing: true,
  },
  filters: {
    defaultGenreNames: ["巨乳"],
    lockGenreFilter: true,
    sidebar: ["makers"],
  },
  features: {
    floors: ["digital_videoa"],
    showActressHub: true,
    showMultiFloorHome: false,
    showGenreIndex: true,
  },
};

describe("siteRankingScope", () => {
  it("resolves enabled ranking floors from features.floors", () => {
    expect(getSiteRankingDisplayFloors(baseSite).map((f) => f.floor)).toEqual([
      "videoa",
    ]);
    expect(getSiteRankingWeeklyUiFloors(baseSite).map((f) => f.floor)).toEqual([
      "videoa",
    ]);
    expect(isRankingFloorAllowed("videoa", baseSite)).toBe(true);
    expect(isRankingFloorAllowed("comic", baseSite)).toBe(false);
    expect(isSingleFloorRankingSite(baseSite)).toBe(true);
    expect(getSitePrimaryRankingFloor(baseSite)).toBe("videoa");
  });

  it("exposes genre names, axis contract, and chart label", () => {
    expect(getRankingGenreNames(baseSite)).toEqual(["巨乳"]);
    expect(shouldFilterRankingByGenre(baseSite)).toBe(true);
    expect(getRankingAxis(baseSite)).toBe("genre");
    expect(getRankingChartLabel("動画(AV)", baseSite)).toBe("巨乳");

    const floorSite = {
      ...baseSite,
      filters: { ...baseSite.filters, defaultGenreNames: [] },
    };
    expect(getRankingAxis(floorSite)).toBe("floor");
    expect(shouldFilterRankingByGenre(floorSite)).toBe(false);
    expect(getRankingChartLabel("動画(AV)", floorSite)).toBe("動画(AV)");
    expect(shouldShowWeeklyRankingSummary(baseSite)).toBe(false);
    expect(shouldShowWeeklyRankingSummary(floorSite)).toBe(true);
  });

  it("matches and filters items by genre names", () => {
    expect(itemMatchesGenreNames(["巨乳", "人妻"], ["巨乳"])).toBe(true);
    expect(itemMatchesGenreNames(["人妻"], ["巨乳"])).toBe(false);
    expect(itemMatchesGenreNames(null, ["巨乳"])).toBe(false);
    expect(itemMatchesGenreNames(["巨乳"], [])).toBe(true);

    const items = [
      { id: "1", genres: ["巨乳"] },
      { id: "2", genres: ["人妻"] },
      { id: "3", genres: null },
    ];
    expect(filterItemsByGenreNames(items, ["巨乳"]).map((i) => i.id)).toEqual([
      "1",
    ]);
  });

  it("matches genre_ids and exposes genre-axis canonical hrefs", () => {
    expect(itemMatchesGenreIds([1, 2], [2])).toBe(true);
    expect(itemMatchesGenreIds([1], [9])).toBe(false);
    expect(getSitePrimaryWeeklyHref(baseSite)).toBe("/ranking/genre/weekly");
    expect(getSiteAccessRankingHref(baseSite)).toBe("/ranking/genre/access");
    expect(getSiteLikesRankingHref(baseSite)).toBe("/ranking/genre/likes");
    expect(getWeeklyRankingBasePath("videoa", baseSite)).toBe("/ranking/genre");

    const floorSite = {
      ...baseSite,
      filters: { ...baseSite.filters, defaultGenreNames: [] },
    };
    expect(getSitePrimaryWeeklyHref(floorSite)).toBe("/ranking/videoa/weekly");
    expect(getSiteAccessRankingHref(floorSite)).toBe("/ranking/access");
  });
});
